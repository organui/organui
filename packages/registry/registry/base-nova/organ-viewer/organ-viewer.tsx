"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Box3,
  Color,
  DirectionalLight,
  DoubleSide,
  Frustum,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Spherical,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Intersection,
  type Material,
  type Object3D,
} from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { IconPlaceholder } from "@/icons/icon-placeholder"

export type OrganStructure = {
  /** Mesh name, or `userData.structureId`, of the structure in the GLB. */
  id: string
  label: string
  /** Interface grouping, as shown in the explorer's anatomy panel. */
  group: string
  color: string
  description?: string
}

export type OrganView = {
  name: string
  /**
   * Camera direction from the framing centre in model space: +x is the
   * patient's left, +y superior and +z anterior.
   */
  direction: readonly [number, number, number]
  /** Frame only these structures. Defaults to the whole model. */
  structureIds?: readonly string[]
  /**
   * Fade everything outside `structureIds` while this view is shown, for a
   * region such as the hand that sits right beside other anatomy. The fade
   * stays as the reader rotates, until another view is chosen.
   */
  focus?: boolean
}

export type OrganModel = {
  name: string
  /** GLB URL: a commit-pinned file in the organ's explorer repository, or one served by organui.com. */
  src: string
  /** Expected size in bytes, for progress when the server sends no length. */
  bytes?: number
  structures: readonly OrganStructure[]
  views: readonly OrganView[]
  defaultView: string
  /** Structures the explorer hides on first load. */
  hiddenIds?: readonly string[]
  /** Structures drawn see-through, so the ones inside them show, such as fat over a gland. */
  translucentIds?: readonly string[]
  attribution: {
    credit: string
    license: string
    licenseUrl: string
    source: string
  }
}

export type OrganViewerHandle = {
  setView: (name: string) => void
  zoom: (factor: number) => void
  rotate: (azimuth: number, polar?: number) => void
  reset: () => void
}

export type OrganViewerProps = Omit<React.ComponentProps<"div">, "ref"> & {
  /** The model: its GLB, structures, named views and credit. */
  model: OrganModel
  /** Overrides `model.src`, for example to serve the GLB yourself. */
  src?: string
  /** The selected structure id, or null. */
  selectedId?: string | null
  /** Called with the structure a reader selects, or null when the view is reset. */
  onSelectionChange?: (id: string | null) => void
  /** Missing IDs are visible, matching the anatomy tree's contract. */
  visibility?: Readonly<Record<string, boolean>>
  /** The named view shown first. */
  defaultView?: string
  /** Called with the view name, or null once the camera is rotated freely. */
  onViewChange?: (view: string | null) => void
  /** Shows the view menu, zoom and reset buttons. Defaults to true. */
  controls?: boolean
  /** Shows a button that opens the model credit and licence link. Keep it unless you credit the model elsewhere. */
  attribution?: boolean
  /** The accessible name of the viewer. */
  label?: string
  /** Sets views, zooms, rotates and resets from your own controls. */
  ref?: React.Ref<OrganViewerHandle>
}

/** Rows for the OrganUI anatomy tree: non-selectable groups of coloured leaves. */
export function organAnatomyNodes(model: OrganModel) {
  const groups = [...new Set(model.structures.map(({ group }) => group))]
  return groups.map((group) => ({
    id: `group-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    label: group,
    selectable: false,
    children: model.structures
      .filter((structure) => structure.group === group)
      .map(({ id, label, color }) => ({ id, label, color })),
  }))
}

/** The explorer's initial visibility, as an anatomy tree visibility map. */
export function organDefaultVisibility(
  model: OrganModel
): Record<string, boolean> {
  return Object.fromEntries((model.hiddenIds ?? []).map((id) => [id, false]))
}

// Shared with every OrganUI explorer so named views fill the stage by the same
// rule whatever the organ's shape.
const FRAME_FILL = 0.86
// How long a recolour fades, in milliseconds.
const FADE_MS = 450
// How long the camera takes to fly to a named view, in milliseconds.
const FLIGHT_MS = 650
// Opacity of a faded structure, and of a see-through one at rest.
const GHOST_OPACITY = 0.27
const TRANSLUCENT_OPACITY = 0.35
// A model without the item's structures is the wrong file, not a network
// problem, so its message does not suggest checking the connection.
const MISMATCH = "The model does not contain the expected structures."

// Faded parts blend towards the stage, so its tone follows the theme: the
// theme's --muted, resolved through a canvas because three.js cannot parse
// oklch(), and read again when the theme changes.
function useStageTone(host: React.RefObject<HTMLElement | null>) {
  const [tone, setTone] = React.useState(() => new Color("#e4e3dc"))
  React.useEffect(() => {
    const read = () => {
      const muted = host.current
        ? getComputedStyle(host.current).getPropertyValue("--muted").trim()
        : ""
      const context = muted
        ? document
            .createElement("canvas")
            .getContext("2d", { willReadFrequently: true })
        : null
      if (!context) return
      context.fillStyle = muted
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      setTone(new Color(`rgb(${r}, ${g}, ${b})`))
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })
    const scheme = matchMedia("(prefers-color-scheme: dark)")
    scheme.addEventListener("change", read)
    return () => {
      observer.disconnect()
      scheme.removeEventListener("change", read)
    }
  }, [host])
  return tone
}

function surfacePoints(meshes: Mesh[]) {
  const points: Vector3[] = []
  for (const mesh of meshes) {
    mesh.updateWorldMatrix(true, false)
    const position = mesh.geometry.getAttribute("position")
    // Keep small structures such as nerves in frame even on sparse meshes.
    const stride = Math.min(8, Math.ceil(position.count / 512))
    for (let i = 0; i < position.count; i += stride)
      points.push(
        new Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(mesh.matrixWorld)
      )
  }
  return points
}

// Fit the silhouette in camera space. A box centred in model space can
// leave an oblique view lopsided because the near side projects larger.
function fitView(
  points: Vector3[],
  center: Vector3,
  direction: Vector3,
  camera: PerspectiveCamera,
  verticalFill: number
) {
  const horizontal = new Vector3(0, 1, 0).cross(direction)
  if (horizontal.lengthSq() < 1e-8) horizontal.set(1, 0, 0)
  horizontal.normalize()
  const vertical = direction.clone().cross(horizontal)
  const slope = Math.tan((camera.fov * Math.PI) / 360)
  const tanX = slope * camera.aspect * FRAME_FILL
  const tanY = slope * verticalFill
  const offset = new Vector3()
  let left = -Infinity
  let right = -Infinity
  let top = -Infinity
  let bottom = -Infinity
  for (const point of points) {
    offset.subVectors(point, center)
    const x = offset.dot(horizontal) / tanX
    const y = offset.dot(vertical) / tanY
    const z = offset.dot(direction)
    // Camera distance each edge of the frustum needs to clear this point.
    left = Math.max(left, z - x)
    right = Math.max(right, z + x)
    bottom = Math.max(bottom, z - y)
    top = Math.max(top, z + y)
  }
  // The tighter pair of edges determines the distance and centres the
  // silhouette along that axis without changing the anatomical direction.
  const distance = Math.max(left + right, top + bottom) / 2
  const target = center
    .clone()
    .addScaledVector(horizontal, ((right - left) * tanX) / 2)
    .addScaledVector(vertical, ((top - bottom) * tanY) / 2)

  // Centre the other axis at the final distance. Moving the camera shifts
  // the two projected extremes by different amounts if their depths differ.
  const axis = left + right < top + bottom ? horizontal : vertical
  let min = Infinity
  let max = -Infinity
  let minScale = 0
  let maxScale = 0
  for (const point of points) {
    offset.subVectors(point, target)
    const scale = 1 / Math.max(camera.near, distance - offset.dot(direction))
    const projected = offset.dot(axis) * scale
    if (projected < min) {
      min = projected
      minScale = scale
    }
    if (projected > max) {
      max = projected
      maxScale = scale
    }
  }
  target.addScaledVector(axis, (min + max) / (minScale + maxScale))
  return { target, distance }
}

// Ghosts stay pickable when nothing solid is behind them, but solid anatomy
// seen through a translucent shell wins the click.
function pickVisibleMesh(hits: Intersection<Object3D>[]) {
  const meshes = hits
    .map(({ object }) => object)
    .filter((object): object is Mesh => {
      if (!(object instanceof Mesh)) return false
      for (let parent: Object3D | null = object; parent; parent = parent.parent)
        if (!parent.visible) return false
      return true
    })
  return (
    meshes.find((mesh) => {
      const material = mesh.material as Material
      return !material.transparent || material.opacity >= 1
    }) ?? meshes[0]
  )
}

// A structure may be a mesh, or a node whose meshes are its children.
function structureId(object: Object3D, known: ReadonlySet<string>) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    const id: string = node.userData.structureId || node.name
    if (known.has(id)) return id
  }
}

function dispose(model: Group) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    materials.forEach((material: Material) => material.dispose())
  })
}

// A translucent structure first writes its depth with no colour, so only its
// nearest surface is tinted. Without it, the folds of a shell such as fat over
// a gland stack into dark bands wherever the surface overlaps itself.
const DEPTH_ONLY = new MeshBasicMaterial({
  colorWrite: false,
  forceSinglePass: true,
  side: DoubleSide,
  transparent: true,
})
function depthPrepass(mesh: Mesh, enabled: boolean, outer: boolean) {
  let prepass = mesh.userData.depthPrepass as Mesh | undefined
  if (enabled && !prepass) {
    prepass = new Mesh(mesh.geometry, DEPTH_ONLY)
    prepass.raycast = () => {}
    prepass.userData.prepass = true
    mesh.userData.depthPrepass = prepass
    mesh.add(prepass)
  }
  // Finish the depth and colour of the contents before writing the depth
  // of a covering layer, so faded ducts still show through a faded liver.
  const order = outer ? 3 : 1
  if (prepass) {
    prepass.visible = enabled
    prepass.renderOrder = order
  }
  mesh.renderOrder = enabled ? order + 1 : 0
}

async function loadModel(
  src: string,
  expected: number | undefined,
  signal: AbortSignal,
  onProgress: (percent: number) => void
) {
  // Models may be meshopt-compressed (EXT_meshopt_compression). The decoder
  // ships with three (about 8 KB gzipped, WebAssembly inline, no file to host)
  // and is fetched alongside the model, so pages without a viewer never load it.
  const decoder = import("three/addons/libs/meshopt_decoder.module.js").then(
    (module) => module.MeshoptDecoder
  )
  const response = await fetch(src, { signal })
  if (!response.ok)
    throw new Error(`The model request returned HTTP ${response.status}.`)
  const total = Number(response.headers.get("content-length")) || expected || 0
  const reader = response.body?.getReader()
  let data: ArrayBuffer
  if (reader) {
    const chunks: Uint8Array[] = []
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      received += value.length
      if (total) onProgress(Math.min(95, Math.round((received / total) * 95)))
    }
    const bytes = new Uint8Array(received)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.length
    }
    data = bytes.buffer
  } else data = await response.arrayBuffer()
  if (
    data.byteLength < 12 ||
    new DataView(data).getUint32(0, true) !== 0x46546c67
  )
    throw new Error("The model file is missing or is not a valid GLB.")
  const loader = new GLTFLoader().setMeshoptDecoder(await decoder)
  return (await loader.parseAsync(data, "")).scene
}

type Engine = OrganViewerHandle & {
  resize: () => void
  paint: (
    selectedId: string | null,
    visibility: Readonly<Record<string, boolean>>,
    tone: Color
  ) => void
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="@max-3xs:w-7"
            aria-label={label}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export function OrganViewer({
  model,
  src = model.src,
  selectedId = null,
  onSelectionChange,
  visibility,
  defaultView = model.defaultView,
  onViewChange,
  controls = true,
  attribution = true,
  label = `Interactive ${model.name.toLowerCase()} model`,
  className,
  ref,
  ...props
}: OrganViewerProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const tone = useStageTone(host)
  const [attempt, setAttempt] = React.useState(0)
  // Load results are keyed by request so a new src or retry starts clean
  // without resetting state inside the effect.
  const request = `${attempt}:${src}`
  const [result, setResult] = React.useState<{
    request: string
    scene?: Group
    error?: string
  } | null>(null)
  const [loading, setLoading] = React.useState({ request, progress: 0 })
  const scene = result?.request === request ? (result.scene ?? null) : null
  const error = result?.request === request ? (result.error ?? null) : null
  const progress = loading.request === request ? loading.progress : 0
  const [graphicsFailed, setGraphicsFailed] = React.useState(false)
  const [engine, setEngine] = React.useState<Engine | null>(null)
  const [view, setView] = React.useState<string | null>(defaultView)
  const [interacted, setInteracted] = React.useState(false)
  const [hover, setHover] = React.useState<{
    id: string
    position: React.CSSProperties
  } | null>(null)
  const latest = React.useRef({
    model,
    controls,
    defaultView,
    selectedId,
    onSelectionChange,
    onViewChange,
  })
  React.useLayoutEffect(() => {
    latest.current = {
      model,
      controls,
      defaultView,
      selectedId,
      onSelectionChange,
      onViewChange,
    }
  })
  const instructions = React.useId()

  const shown = React.useMemo(
    () => visibility ?? organDefaultVisibility(model),
    [visibility, model]
  )
  const hoveredStructure =
    hover && shown[hover.id] !== false
      ? model.structures.find(({ id }) => id === hover.id)
      : null
  const viewRef = React.useRef(view)
  const changeView = React.useCallback((next: string | null) => {
    if (viewRef.current === next) return
    viewRef.current = next
    setView(next)
    latest.current.onViewChange?.(next)
  }, [])

  React.useEffect(() => {
    const abort = new AbortController()
    let loaded: Group | null = null
    const timeout = setTimeout(() => abort.abort("timeout"), 60_000)
    loadModel(src, latest.current.model.bytes, abort.signal, (percent) =>
      setLoading({ request, progress: percent })
    )
      .then((group) => {
        loaded = group
        if (abort.signal.aborted) return dispose(group)
        const known = new Set(
          latest.current.model.structures.map(({ id }) => id)
        )
        const found = new Set<string>()
        group.traverse((object) => {
          const id = object instanceof Mesh && structureId(object, known)
          if (id) found.add(id)
        })
        const missing = [...known].filter((id) => !found.has(id))
        if (missing.length) throw new Error(MISMATCH)
        setResult({ request, scene: group })
      })
      .catch((reason: unknown) => {
        if (abort.signal.aborted && abort.signal.reason !== "timeout") return
        setResult({
          request,
          error:
            abort.signal.reason === "timeout"
              ? "The download timed out."
              : reason instanceof Error
                ? reason.message
                : "The model could not be decoded.",
        })
      })
      .finally(() => clearTimeout(timeout))
    return () => {
      abort.abort("unmount")
      clearTimeout(timeout)
      if (loaded) dispose(loaded)
    }
  }, [src, request])

  React.useEffect(() => {
    const container = host.current
    if (!scene || !container || graphicsFailed) return
    const structures = new Map(
      latest.current.model.structures.map((structure) => [
        structure.id,
        structure,
      ])
    )
    const meshes = new Map<string, Mesh[]>()
    const known = new Set(structures.keys())
    scene.traverse((object) => {
      if (object.userData.prepass) return
      const id = object instanceof Mesh && structureId(object, known)
      if (!id) return
      // Materials may be shared in the GLB, but emphasis is per structure.
      const source = object.material as MeshStandardMaterial
      object.material =
        source instanceof MeshStandardMaterial
          ? source.clone()
          : new MeshStandardMaterial()
      meshes.set(id, [...(meshes.get(id) ?? []), object])
    })

    const canvas = document.createElement("canvas")
    canvas.className =
      "block size-full cursor-grab touch-none outline-none active:cursor-grabbing"
    canvas.setAttribute("aria-hidden", "true")
    container.prepend(canvas)
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      })
    } catch {
      canvas.remove()
      // WebGL is an external system; its failure is reported once per attempt.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGraphicsFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const stage = new Scene()
    // Keep the key above the reader's left shoulder and a cool rim behind
    // the model, even when looking at the back or underside of an organ.
    const lights = new Group()
    const keyLight = new DirectionalLight("#fff4eb", 2.85)
    keyLight.position.set(-4, 6, 5)
    const fill = new DirectionalLight("#ffede6", 0.62)
    fill.position.set(4, -3, 4)
    const rim = new DirectionalLight("#d3e6ff", 2)
    rim.position.set(4, 3, -4)
    lights.add(
      new HemisphereLight("#fffaff", "#e2d1dc", 0.9),
      keyLight,
      fill,
      rim
    )
    stage.add(lights, scene)
    const camera = new PerspectiveCamera(34, 1, 0.05, 100)
    const orbit = new OrbitControls(camera, canvas)
    orbit.enablePan = false
    orbit.rotateSpeed = 0.65
    orbit.zoomSpeed = 0.8
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const applyMotion = () => (orbit.enableDamping = !motion.matches)
    applyMotion()
    motion.addEventListener("change", applyMotion)

    const allMeshes = [...meshes.values()].flat()
    // A structure can appear in several views. Sample its surface just once.
    const samples = new Map(
      [...meshes].map(([id, list]) => [id, surfacePoints(list)])
    )
    const points = [...samples.values()].flat()
    const bounds = new Box3().setFromPoints(points)
    const radius =
      new Box3().setFromObject(scene).getSize(new Vector3()).length() / 2
    // Views of a few structures, such as the head of a whole-body model, may
    // come closer than the whole model allows.
    let closest = radius
    const framing = new Map(
      latest.current.model.views.map((entry) => {
        const subset = entry.structureIds?.flatMap(
          (id) => samples.get(id) ?? []
        )
        const framed = subset?.length ? subset : points
        const box = subset?.length ? new Box3().setFromPoints(framed) : bounds
        const center = box.getCenter(new Vector3())
        closest = Math.min(closest, box.getSize(new Vector3()).length() / 2)
        return [entry.name, { entry, framed, center }]
      })
    )
    camera.near = closest / 100
    orbit.minDistance = closest * 1.25
    let verticalFill = 0

    // Colours fading from one paint to the next, such as a condition moving to
    // its next stage.
    const fades = new Map<
      MeshStandardMaterial,
      { from: Color; to: Color; start: number }
    >()
    let dirty = true
    const render = () => (dirty = true)
    const cameraFrustum = () => {
      camera.updateMatrixWorld()
      return new Frustum().setFromProjectionMatrix(
        camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)
      )
    }
    // The camera's path to a named view: the target moves straight, and the
    // camera swings around it so it never cuts through the model.
    let flight: {
      from: { target: Vector3; offset: Spherical }
      to: { target: Vector3; offset: Spherical }
      frustum: Frustum
      start: number
    } | null = null
    const fly = (now: number) => {
      if (!flight) return
      const t = Math.min(1, (now - flight.start) / FLIGHT_MS)
      const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
      const { from, to } = flight
      // Turn the short way round.
      const turn =
        ((((to.offset.theta - from.offset.theta) % (2 * Math.PI)) +
          3 * Math.PI) %
          (2 * Math.PI)) -
        Math.PI
      const offset = new Spherical(
        from.offset.radius + (to.offset.radius - from.offset.radius) * k,
        from.offset.phi + (to.offset.phi - from.offset.phi) * k,
        from.offset.theta + turn * k
      )
      orbit.target.lerpVectors(from.target, to.target, k)
      camera.position.setFromSpherical(offset).add(orbit.target)
      camera.lookAt(orbit.target)
      if (t === 1) flight = null
      dirty = true
    }
    let frame = 0
    const tick = (now: number) => {
      fly(now)
      for (const [material, fade] of fades) {
        const t = Math.min(1, (now - fade.start) / FADE_MS)
        material.color.lerpColors(fade.from, fade.to, t * (2 - t))
        if (t === 1) fades.delete(material)
        dirty = true
      }
      if (orbit.update() || dirty) {
        lights.quaternion.copy(camera.quaternion)
        renderer.render(stage, camera)
        dirty = false
      }
      frame = requestAnimationFrame(tick)
    }

    // The selection and visibility last painted, so the viewer can repaint
    // itself when the focus or the hovered structure changes.
    let painted:
      [string | null, Readonly<Record<string, boolean>>, Color] | null = null
    let hovered: string | null = null
    function paint() {
      if (!painted) return
      const [selected, shown, tone] = painted
      // Colours come from the current model, so a model that recolours the
      // same structures, such as a condition stage, repaints without a reload.
      const colors = new Map(
        latest.current.model.structures.map(({ id, color }) => [id, color])
      )
      const translucent = new Set(latest.current.model.translucentIds)
      for (const [id, list] of meshes) {
        const color = colors.get(id) ?? structures.get(id)!.color
        const state = selected
          ? id === selected
            ? "selected"
            : "ghosted"
          : focus && !focus.has(id)
            ? "ghosted"
            : "normal"
        const target = new Color(color)
        if (state === "ghosted") target.lerp(tone, 0.36)
        const hover = id === hovered && state !== "selected"
        const seeThrough = translucent.has(id)
        // A bladder in focus is part of the subject, even when translucent.
        const outer = seeThrough && !focus?.has(id)
        // A translucent structure stays see-through until it is selected.
        const opacity =
          state === "ghosted"
            ? hover
              ? GHOST_OPACITY * 2
              : GHOST_OPACITY
            : state === "normal" && seeThrough
              ? TRANSLUCENT_OPACITY
              : 1
        for (const mesh of list) {
          const material = mesh.material as MeshStandardMaterial
          mesh.visible = shown[id] !== false
          // A structure recoloured in the same state, such as at a condition's
          // next stage, fades to its new colour. A first paint, a selection
          // change and reduced motion apply at once.
          const fade =
            !motion.matches &&
            material.userData.state === state &&
            !material.color.equals(target)
          if (!fade) {
            fades.delete(material)
            material.color.copy(target)
          } else if (!fades.get(material)?.to.equals(target)) {
            fades.set(material, {
              from: material.color.clone(),
              to: target.clone(),
              start: performance.now(),
            })
          }
          material.userData.state = state
          material.emissive.set(
            state === "selected" || hover ? color : "#000000"
          )
          material.emissiveIntensity =
            state === "selected" ? 0.35 : hover ? 0.2 : 0
          const transparent = opacity < 1
          // Switching transparency recompiles the shader, so only then.
          if (material.transparent !== transparent) material.needsUpdate = true
          material.transparent = transparent
          material.opacity = opacity
          material.depthWrite = !transparent
          material.roughness = 0.52
          // glTF defaults to fully metallic when a file omits the factor.
          material.metalness = 0
          depthPrepass(mesh, transparent, outer)
        }
      }
      render()
    }
    let current: string | null = latest.current.defaultView
    // The focused view whose surroundings are faded, kept while the reader
    // rotates away from it.
    let focus: Set<string> | null = null
    const firstView = framing.values().next().value
    const preset = (name: string | null, animate = false) => {
      // Some models have only close-ups. When no preset covers the
      // selection, fit the whole model from the reader's current angle.
      const view = name === null ? null : (framing.get(name) ?? firstView)
      if (view === undefined) return
      // In a hidden tab, remember the last request. resize() fits the
      // camera once the container has a size.
      if (!verticalFill) {
        current = view?.entry.name ?? null
        changeView(current)
        return
      }
      const direction = view
        ? new Vector3(...view.entry.direction).normalize()
        : camera.position.clone().sub(orbit.target).normalize()
      const start = {
        target: orbit.target.clone(),
        offset: new Spherical().setFromVector3(
          camera.position.clone().sub(orbit.target)
        ),
      }
      flight = null
      // reset() clears any damping left over from a drag.
      orbit.reset()
      const fit = fitView(
        view?.framed ?? points,
        view?.center ?? bounds.getCenter(new Vector3()),
        direction,
        camera,
        verticalFill
      )
      // A wide model on a phone may need more room than six radii. Keep
      // the start of the flight in range when flying back to a close-up.
      orbit.maxDistance = Math.max(
        radius * 6,
        fit.distance * 1.5,
        start.offset.radius
      )
      camera.far = orbit.maxDistance + 2 * radius
      camera.updateProjectionMatrix()
      orbit.target.copy(fit.target)
      camera.position
        .copy(direction)
        .multiplyScalar(Math.max(orbit.minDistance, fit.distance))
        .add(fit.target)
      camera.lookAt(fit.target)
      orbit.update()
      if (animate && !motion.matches && start.offset.radius > 0)
        flight = {
          from: start,
          frustum: cameraFrustum(),
          to: {
            target: orbit.target.clone(),
            offset: new Spherical().setFromVector3(
              camera.position.clone().sub(orbit.target)
            ),
          },
          start: performance.now(),
        }
      if (flight) fly(flight.start)
      current = view?.entry.name ?? null
      const nextFocus = view?.entry.focus
        ? new Set(view.entry.structureIds)
        : null
      if (String([...(focus ?? [])]) !== String([...(nextFocus ?? [])])) {
        focus = nextFocus
        paint()
      }
      changeView(current)
      render()
    }

    // A panel can select a structure far outside a close-up. Keep the
    // reader's camera if any part is in frame, including at the end of a
    // transition. Otherwise prefer a named view of the selected region.
    const revealSelection = (id: string) => {
      const list = meshes.get(id)
      if (!list || !verticalFill) return
      const frustum = flight?.frustum ?? cameraFrustum()
      const box = new Box3()
      if (list.some((mesh) => frustum.intersectsBox(box.setFromObject(mesh))))
        return
      const views = latest.current.model.views
      const view =
        views.find((item) => item.structureIds?.includes(id)) ??
        views.find((item) => !item.structureIds?.length)
      preset(view?.name ?? null, true)
    }

    let pointer: PointerEvent | null = null
    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (width !== camera.view?.width || height !== camera.view?.height)
        clearHover()
      if (!width || !height) return
      // Leave room for the toolbar and the hint. Shift the optical centre
      // too, so rotation and picking stay centred on the model.
      const margin = (height * (1 - FRAME_FILL)) / 2
      const top = latest.current.controls
        ? Math.max(margin, Math.min(60, height * 0.25))
        : margin
      const bottom = Math.max(margin, Math.min(42, height * 0.2))
      const fill = (height - top - bottom) / height
      const changed =
        Math.abs(width / height - camera.aspect) > 1e-6 || fill !== verticalFill
      verticalFill = fill
      renderer.setSize(width, height, false)
      camera.setViewOffset(width, height, 0, (bottom - top) / 2, width, height)
      // A named view is refitted; a free camera keeps its target and distance.
      if (changed && current) preset(current, Boolean(flight))
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()

    let interacting = false
    const lastRotation = camera.quaternion.clone()
    const onStart = () => {
      interacting = true
      flight = null
    }
    const onEnd = () => (interacting = false)
    const onChange = () => {
      clearHover()
      if (interacting) {
        setInteracted(true)
        if (1 - Math.abs(lastRotation.dot(camera.quaternion)) > 1e-10) {
          current = null
          changeView(null)
        }
      }
      lastRotation.copy(camera.quaternion)
      render()
    }
    orbit.addEventListener("start", onStart)
    orbit.addEventListener("end", onEnd)
    orbit.addEventListener("change", onChange)

    const raycaster = new Raycaster()
    const pick = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      raycaster.setFromCamera(
        new Vector2(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -((event.clientY - bounds.top) / bounds.height) * 2 + 1
        ),
        camera
      )
      const mesh = pickVisibleMesh(raycaster.intersectObjects(allMeshes, false))
      return (mesh && structureId(mesh, known)) || null
    }
    // The structure under a mouse pointer lights up and is named beside it,
    // so readers can tell what a click will select. Touch has no hover.
    function hover(id: string | null, event?: PointerEvent) {
      if (id !== hovered) {
        hovered = id
        canvas.style.cursor = id ? "pointer" : ""
        paint()
      }
      if (!id || !event) return setHover(null)
      // Anchor the label on the roomier side of each axis. Long names can
      // wrap without being cut off by the edge of a narrow viewer.
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      setHover({
        id,
        position: {
          ...(x < bounds.width / 2 ? { left: x } : { right: bounds.width - x }),
          ...(y < bounds.height / 2
            ? { top: y + 14 }
            : { bottom: bounds.height - y + 14 }),
        },
      })
    }
    let pending = 0
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      if (event.buttons) return clearHover()
      pointer = event
      // One pick per frame however fast the pointer moves.
      pending ||= requestAnimationFrame(() => {
        pending = 0
        if (pointer) hover(pick(pointer), pointer)
      })
    }
    // Camera motion and resizing can move a different structure under a
    // stationary mouse. Discard the queued pick as well as the old label.
    function clearHover() {
      if (!pointer) return
      pointer = null
      hover(null)
    }
    const down = new Vector2()
    const onPointerDown = (event: PointerEvent) => {
      down.set(event.clientX, event.clientY)
      clearHover()
    }
    const onPointerUp = (event: PointerEvent) => {
      if (down.distanceTo(new Vector2(event.clientX, event.clientY)) > 4) return
      const id = pick(event)
      if (id) latest.current.onSelectionChange?.(id)
    }
    canvas.addEventListener("pointermove", onPointerMove)
    canvas.addEventListener("pointerleave", clearHover)
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointerup", onPointerUp)
    const onContextLost = (event: Event) => {
      event.preventDefault()
      setGraphicsFailed(true)
    }
    canvas.addEventListener("webglcontextlost", onContextLost)

    setEngine({
      resize,
      paint(selected, shown, tone) {
        const changed = painted && selected !== painted[0]
        painted = [selected, shown, tone]
        if (changed && selected && shown[selected] !== false)
          revealSelection(selected)
        paint()
      },
      setView: (name) => preset(name, true),
      reset: () => preset(latest.current.defaultView, true),
      zoom(factor) {
        const offset = camera.position.clone().sub(orbit.target)
        offset.setLength(
          Math.min(
            orbit.maxDistance,
            Math.max(orbit.minDistance, offset.length() * factor)
          )
        )
        camera.position.copy(orbit.target).add(offset)
        orbit.update()
        setInteracted(true)
        render()
      },
      rotate(azimuth, polar = 0) {
        const spherical = new Spherical().setFromVector3(
          camera.position.clone().sub(orbit.target)
        )
        spherical.theta += azimuth
        spherical.phi += polar
        spherical.makeSafe()
        camera.position
          .copy(orbit.target)
          .add(new Vector3().setFromSpherical(spherical))
        orbit.update()
        current = null
        changeView(null)
        setInteracted(true)
        render()
      },
    })
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(pending)
      setEngine(null)
      setHover(null)
      observer.disconnect()
      motion.removeEventListener("change", applyMotion)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerleave", clearHover)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      orbit.dispose()
      stage.remove(scene)
      renderer.dispose()
      canvas.remove()
    }
  }, [scene, graphicsFailed, changeView])

  React.useEffect(() => {
    engine?.resize()
  }, [engine, controls])

  React.useEffect(() => {
    engine?.paint(selectedId, shown, tone)
  }, [engine, selectedId, shown, tone, model])

  // Resetting the view also clears the selection, so a controlled viewer
  // returns to the state it opened in.
  const reset = React.useCallback(() => {
    engine?.reset()
    if (latest.current.selectedId !== null)
      latest.current.onSelectionChange?.(null)
  }, [engine])

  React.useImperativeHandle(
    ref,
    () => ({
      setView: (name) => engine?.setView(name),
      zoom: (factor) => engine?.zoom(factor),
      rotate: (azimuth, polar) => engine?.rotate(azimuth, polar),
      reset,
    }),
    [engine, reset]
  )

  const retry = () => {
    setGraphicsFailed(false)
    setAttempt((n) => n + 1)
  }
  const message = error
    ? {
        title: `The ${model.name.toLowerCase()} model couldn’t load`,
        text:
          error === MISMATCH
            ? `${error} Check that src points to this model's file.`
            : `${error} Check your connection and try again.`,
      }
    : graphicsFailed
      ? {
          title: "3D view unavailable",
          text: "WebGL could not start or its connection was interrupted. Try again, or use a browser with hardware acceleration enabled.",
        }
      : null

  return (
    <div
      data-slot="organ-viewer"
      {...props}
      ref={host}
      role="region"
      aria-label={label}
      aria-describedby={instructions}
      tabIndex={0}
      className={cn(
        "@container relative h-[28rem] w-full overflow-hidden rounded-xl border bg-muted/50 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring",
        className
      )}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || !engine) return
        const actions: Record<string, () => void> = {
          ArrowLeft: () => engine.rotate(-0.2),
          ArrowRight: () => engine.rotate(0.2),
          ArrowUp: () => engine.rotate(0, -0.2),
          ArrowDown: () => engine.rotate(0, 0.2),
          "+": () => engine.zoom(0.85),
          "=": () => engine.zoom(0.85),
          "-": () => engine.zoom(1.18),
        }
        const action = actions[event.key]
        if (!action) return
        event.preventDefault()
        action()
      }}
    >
      <p id={instructions} className="sr-only">
        Drag or use the arrow keys to rotate, and scroll, pinch or press plus
        and minus to zoom. Click a structure to select it.
      </p>
      {message ? (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <Alert className="max-w-sm">
            <IconPlaceholder
              lucide="CircleAlertIcon"
              tabler="IconExclamationCircle"
              hugeicons="AlertCircleIcon"
              phosphor="WarningCircleIcon"
              remixicon="RiErrorWarningLine"
              aria-hidden="true"
            />
            <AlertTitle>{message.title}</AlertTitle>
            <AlertDescription>
              <p>{message.text}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={retry}
                className="mt-3 text-foreground"
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      ) : !scene ? (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6"
        >
          <Progress
            value={progress}
            aria-label={`Loading ${model.name.toLowerCase()} model`}
            className="h-1.5 w-full max-w-48"
          />
          <p className="flex w-full max-w-48 justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">Loading {model.name.toLowerCase()}</span>
            <span className="tabular-nums">{progress}%</span>
          </p>
        </div>
      ) : null}
      {engine && controls && (
        <TooltipProvider>
          <div
            role="toolbar"
            aria-label="View controls"
            className="absolute top-2 right-2 flex max-w-[calc(100%-1rem)] items-center gap-0.5 rounded-xl border bg-background/95 p-1 shadow-xs backdrop-blur-sm @max-3xs:gap-0"
          >
            <Select
              items={[
                { label: "Custom view", value: null },
                ...model.views.map(({ name }) => ({
                  label: name,
                  value: name,
                })),
              ]}
              value={view}
              onValueChange={(next) => {
                if (next) engine.setView(next)
              }}
            >
              <SelectTrigger
                aria-label="View"
                title={view ?? "Custom view"}
                className="min-w-0 border-transparent font-medium hover:bg-muted *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate @max-3xs:gap-1 @max-3xs:px-1 dark:bg-transparent"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-max">
                <SelectGroup>
                  {model.views.map(({ name }) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <span
              aria-hidden="true"
              className="mx-1 h-4 w-px shrink-0 bg-border"
            />
            <ToolbarButton label="Zoom in" onClick={() => engine.zoom(0.85)}>
              <IconPlaceholder
                lucide="PlusIcon"
                tabler="IconPlus"
                hugeicons="Add01Icon"
                phosphor="PlusIcon"
                remixicon="RiAddLine"
                aria-hidden="true"
              />
            </ToolbarButton>
            <ToolbarButton label="Zoom out" onClick={() => engine.zoom(1.18)}>
              <IconPlaceholder
                lucide="MinusIcon"
                tabler="IconMinus"
                hugeicons="MinusSignIcon"
                phosphor="MinusIcon"
                remixicon="RiSubtractLine"
                aria-hidden="true"
              />
            </ToolbarButton>
            <ToolbarButton label="Reset view" onClick={reset}>
              <IconPlaceholder
                lucide="RotateCcwIcon"
                tabler="IconRotate"
                hugeicons="RotateLeft01Icon"
                phosphor="ArrowCounterClockwiseIcon"
                remixicon="RiResetLeftLine"
                aria-hidden="true"
              />
            </ToolbarButton>
          </div>
        </TooltipProvider>
      )}
      {hover && hoveredStructure && (
        <span
          aria-hidden="true"
          data-slot="organ-viewer-hover-label"
          className="pointer-events-none absolute z-10 flex max-w-[min(14rem,48%)] items-start gap-1.5 rounded-lg border bg-popover px-2 py-1.5 text-xs font-medium text-popover-foreground shadow-sm"
          style={hover.position}
        >
          <span
            className="mt-1 size-2 shrink-0 rounded-full ring-1 ring-foreground/10"
            style={{ backgroundColor: hoveredStructure.color }}
          />
          <span className="wrap-anywhere">{hoveredStructure.label}</span>
        </span>
      )}
      {engine && !interacted && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-background/80 px-2 py-1 text-xs whitespace-nowrap text-muted-foreground"
        >
          Drag to rotate
          <span className="hidden @xs:inline">
            {" · "}
            <span className="pointer-coarse:hidden">Scroll</span>
            <span className="hidden pointer-coarse:inline">Pinch</span> to zoom
          </span>
        </p>
      )}
      {attribution && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Model credit"
                className="absolute right-2 bottom-2 bg-background/80 text-muted-foreground hover:text-foreground"
              />
            }
          >
            <IconPlaceholder
              lucide="InfoIcon"
              tabler="IconInfoCircle"
              hugeicons="InformationCircleIcon"
              phosphor="InfoIcon"
              remixicon="RiInformationLine"
              aria-hidden="true"
            />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            aria-label="Model credit"
            className="w-64 text-xs"
          >
            <a
              href={model.attribution.source}
              className="underline-offset-2 hover:underline"
            >
              {model.attribution.credit}
            </a>
            <a
              href={model.attribution.licenseUrl}
              className="text-muted-foreground underline-offset-2 hover:underline"
            >
              {model.attribution.license}
            </a>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
