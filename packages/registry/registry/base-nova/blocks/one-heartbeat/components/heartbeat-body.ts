import {
  AdditiveBlending,
  Box3,
  BufferAttribute,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HalfFloatType,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Object3D,
} from "three"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import { brainModel } from "@/components/brain"
import { heartModel } from "@/components/heart"
import { skeletonModel } from "@/components/skeleton"
import { vesselsModel } from "@/components/vessels"

/** Where the camera stands. Lengths are metres, angles are degrees. */
export type Shot = {
  /** What to look at. */
  at: "body" | "chest" | "heart" | "brain" | "wrist" | "foot"
  /** How much of the body's height fills the screen. */
  height: number
  /** Around the body: 0 faces it, 90 stands at its left. */
  turn: number
  /** Above or below the target. */
  tilt: number
  /** Moves the target across a wide screen, in widths, to leave room for text. */
  shift: number
}

export type HeartbeatBody = {
  /** Beats now, and keeps time from here. */
  beat: (bpm: number) => void
  /** How fast time runs, where 1 is real time. */
  setSpeed: (speed: number) => void
  /** Which shot to show. 1.5 is halfway from the second to the third. */
  setShot: (position: number) => void
  dispose: () => void
}

// The models were cut from one body, then each was centred and scaled by
// itself. These are the centres and scales their sources record, in
// millimetres, and they put every part back where it came from.
const parts = {
  vessels: { model: vesselsModel, scale: 0.004, at: [0, -95.363, 739.682] },
  heart: { model: heartModel, scale: 0.02, at: [21.544, -113.225, 1245.64] },
  skeleton: {
    model: skeletonModel,
    scale: 0.0025,
    at: [-0.668, -109.747, 817.024],
  },
  brain: { model: brainModel, scale: 0.02, at: [-0.523, -79.674, 1547.48] },
} as const

// The heart model draws these itself, in more detail.
const inHeart = /ascending-aorta|pulmonary-|superior-vena-cava/

const isVein = (id: string) => /vein|cava|azygos/.test(id)

// How fast the wave runs down the arteries, in metres a second. It is the
// push that travels this fast, not the blood.
const WAVE_SPEED = 5.5
// The valve opens a moment after the ventricles begin to squeeze.
const VALVE_DELAY = 0.06
const BEATS = 4

const wave = /* glsl */ `
  uniform float ages[${BEATS}];
  float waveAt(float delay) {
    float sum = 0.0;
    for (int i = 0; i < ${BEATS}; i++) {
      float age = ages[i] - delay;
      sum += smoothstep(0.0, 0.035, age) * exp(-max(age, 0.0) * 6.5);
    }
    return min(sum, 1.2);
  }
`

const vesselShader = {
  vertexShader: /* glsl */ `
    attribute float delay;
    uniform float pulsing;
    varying float vWave;
    varying vec3 vNormal;
    varying vec3 vView;
    ${wave}
    void main() {
      vWave = waveAt(delay) * pulsing;
      vec3 n = normalize(mat3(modelMatrix) * normal);
      vec4 world = modelMatrix * vec4(position, 1.0);
      world.xyz += n * vWave * 0.0022;
      vec4 view = viewMatrix * world;
      vNormal = mat3(viewMatrix) * n;
      vView = -view.xyz;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 rest;
    uniform vec3 hot;
    uniform float opacity;
    varying float vWave;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float facing = abs(dot(normalize(vNormal), normalize(vView)));
      vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      vec3 light = normalize(vec3(-0.45, 0.6, 0.65));
      float lit = max(dot(n, light), 0.0);
      float shine = pow(max(dot(reflect(-light, n), normalize(vView)), 0.0), 24.0);
      vec3 color = rest * (0.12 + 0.88 * lit) + rest * shine * 1.4;
      color += rest * pow(1.0 - facing, 3.0) * 0.8;
      color += hot * vWave * (0.6 + 2.4 * facing);
      gl_FragColor = vec4(color * opacity, 1.0);
      #include <colorspace_fragment>
    }
  `,
}

// Bones and brain are drawn the way an X-ray shows them: edges only.
const xrayShader = {
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalMatrix * normal;
      vView = -view.xyz;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 rest;
    uniform vec3 hot;
    uniform float delay;
    uniform float pulsing;
    uniform float opacity;
    varying vec3 vNormal;
    varying vec3 vView;
    ${wave}
    void main() {
      float facing = abs(dot(normalize(vNormal), normalize(vView)));
      float edge = pow(1.0 - facing, 2.4);
      vec3 color = mix(rest, hot, min(1.0, waveAt(delay) * pulsing));
      gl_FragColor = vec4(color * edge * opacity, 1.0);
      #include <colorspace_fragment>
    }
  `,
}

async function load(src: string, signal: AbortSignal) {
  const [{ MeshoptDecoder }, response] = await Promise.all([
    import("three/addons/libs/meshopt_decoder.module.js"),
    fetch(src, { signal }),
  ])
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  return (await loader.parseAsync(await response.arrayBuffer(), "")).scene
}

/** Moves a part to its place in the body, in metres from its middle. */
function place(scene: Group, part: keyof typeof parts) {
  const { scale, at } = parts[part]
  const origin = parts.vessels.at
  scene.scale.setScalar(0.001 / scale)
  scene.position.set(
    (at[0] - origin[0]) / 1000,
    (at[2] - origin[2]) / 1000,
    -(at[1] - origin[1]) / 1000
  )
  scene.updateMatrixWorld(true)
}

/**
 * The bones come from an older release of the body, with shorter shins and
 * flat feet. Below the knee the vessels are shortened and turned to meet them.
 */
function fitToFeet(meshes: readonly Mesh[]) {
  const knee = -0.35
  const ankle = new Vector3(0, -0.68, -0.01)
  const axis = new Vector3(1, 0, 0)
  for (const mesh of meshes) {
    const points = worldPoints(mesh)
    if (!points.some(({ y }) => y < knee)) continue
    const back = mesh.matrixWorld.clone().invert()
    const moved = new Float32Array(points.length * 3)
    points.forEach((point, i) => {
      if (point.y < knee) point.y = knee + (point.y - knee) * 0.857
      const depth = Math.min(1, Math.max(0, (ankle.y + 0.02 - point.y) / 0.04))
      if (depth)
        point
          .sub(ankle)
          .applyAxisAngle(axis, -0.27 * depth)
          .add(ankle)
      point.applyMatrix4(back).toArray(moved, i * 3)
    })
    mesh.geometry.setAttribute("position", new BufferAttribute(moved, 3))
  }
}

function structures(scene: Object3D) {
  const found: { id: string; mesh: Mesh }[] = []
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return
    let node: Object3D | null = object
    while (node && !node.userData.structureId) node = node.parent
    found.push({ id: node?.userData.structureId ?? object.name, mesh: object })
  })
  return found
}

function worldPoints(mesh: Mesh) {
  const position = mesh.geometry.getAttribute("position")
  return Array.from({ length: position.count }, (_, i) =>
    new Vector3()
      .fromBufferAttribute(position, i)
      .applyMatrix4(mesh.matrixWorld)
  )
}

/**
 * Gives every point of the arteries the time the wave takes to reach it: the
 * shortest way there from the heart, measured through the arteries.
 */
function measureDelays(arteries: { id: string; mesh: Mesh }[]) {
  const CELL = 0.007
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`
  const cells = new Map<string, { at: Vector3; distance: number }>()
  const points = arteries.map(({ mesh }) => worldPoints(mesh))
  const grid = (point: Vector3) =>
    [point.x, point.y, point.z].map((v) => Math.round(v / CELL)) as [
      number,
      number,
      number,
    ]
  for (const point of points.flat()) {
    const [x, y, z] = grid(point)
    const id = key(x, y, z)
    if (!cells.has(id))
      cells.set(id, {
        at: new Vector3(x, y, z).multiplyScalar(CELL),
        distance: Infinity,
      })
  }
  const around: [number, number, number][] = []
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) if (x || y || z) around.push([x, y, z])

  // Starts where the aorta leaves the heart.
  const first = arteries.findIndex(({ id }) => id === "ascending-aorta")
  const start = (points[first] ?? points[0]!).reduce((low, point) =>
    point.y < low.y ? point : low
  )
  let wavefront = [cells.get(key(...grid(start)))!]
  wavefront[0]!.distance = 0
  const waiting = new Set(cells.values())
  for (;;) {
    while (wavefront.length) {
      const next = new Set<{ at: Vector3; distance: number }>()
      for (const cell of wavefront) {
        waiting.delete(cell)
        const [x, y, z] = grid(cell.at)
        for (const [dx, dy, dz] of around) {
          const neighbour = cells.get(key(x + dx, y + dy, z + dz))
          const distance = cell.distance + CELL * Math.hypot(dx, dy, dz)
          if (neighbour && distance < neighbour.distance - 1e-9) {
            neighbour.distance = distance
            next.add(neighbour)
          }
        }
      }
      wavefront = [...next]
    }
    if (!waiting.size) break
    // A gap in the model. Jump it where it is narrowest.
    const reached = [...cells.values()].filter((cell) => !waiting.has(cell))
    let gap = Infinity
    let landing: { at: Vector3; distance: number } | undefined
    let from = 0
    for (const cell of waiting)
      for (const other of reached) {
        const d = cell.at.distanceToSquared(other.at)
        if (d < gap) {
          gap = d
          landing = cell
          from = other.distance
        }
      }
    landing!.distance = from + Math.sqrt(gap)
    wavefront = [landing!]
  }

  arteries.forEach(({ mesh }, index) => {
    const delays = new Float32Array(points[index]!.length)
    points[index]!.forEach((point, i) => {
      // Blends the cells nearby, so the front is smooth and not stepped.
      const [x, y, z] = grid(point)
      let sum = 0
      let weight = 0
      for (const [dx, dy, dz] of [[0, 0, 0] as const, ...around]) {
        const cell = cells.get(key(x + dx, y + dy, z + dz))
        if (!cell) continue
        const w = Math.max(0, 1.8 * CELL - cell.at.distanceTo(point)) + 1e-6
        sum += cell.distance * w
        weight += w
      }
      delays[i] = VALVE_DELAY + sum / weight / WAVE_SPEED
    })
    mesh.geometry.setAttribute("delay", new BufferAttribute(delays, 1))
  })
}

// How far a chamber is squeezed, a given time after the beat began.
function squeeze(age: number, start: number, length: number) {
  const t = (age - start) / length
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * Math.pow(t, 0.7)) ** 1.5
}

export function createHeartbeatBody(
  canvas: HTMLCanvasElement,
  {
    shots,
    onBeat,
    onReady,
    onError,
  }: {
    shots: readonly Shot[]
    onBeat: () => void
    onReady: () => void
    onError: () => void
  }
): HeartbeatBody {
  const renderer = new WebGLRenderer({
    canvas,
    powerPreference: "high-performance",
  })
  renderer.setClearColor("#000000")
  const scene = new Scene()
  const camera = new PerspectiveCamera(26, 1, 0.01, 20)
  const body = new Group()
  scene.add(body)
  const key = new DirectionalLight("#ffe2d0", 2.3)
  key.position.set(-2, 3, 3)
  const rim = new DirectionalLight("#9db8ff", 1.5)
  rim.position.set(3, 1, -3)
  scene.add(key, rim, new HemisphereLight("#ffd9cc", "#3a1420", 0.7))

  const composer = new EffectComposer(
    renderer,
    new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  )
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.75, 0.55, 0.3)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  const abort = new AbortController()
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const ages = new Array<number>(BEATS).fill(100)
  const shared = { ages: { value: ages }, pulsing: { value: 1 } }
  const fades: { material: ShaderMaterial; to: number }[] = []
  const chambers: { mesh: Mesh; upper: boolean }[] = []
  const heart = new Group()
  const targets: Record<Shot["at"], Vector3> = {
    body: new Vector3(0, 0.03, 0),
    chest: new Vector3(0, 0.34, 0),
    heart: new Vector3(0.022, 0.5, 0.018),
    brain: new Vector3(0, 0.79, -0.01),
    wrist: new Vector3(0.24, 0.05, 0),
    foot: new Vector3(0.1, -0.72, 0.05),
  }

  function xray(
    group: Group,
    rest: string,
    hot: string,
    delay: number,
    to: number
  ) {
    const material = new ShaderMaterial({
      ...xrayShader,
      uniforms: {
        ...shared,
        rest: { value: new Color(rest) },
        hot: { value: new Color(hot) },
        delay: { value: delay },
        opacity: { value: 0 },
      },
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    })
    for (const { id, mesh } of structures(group)) {
      mesh.material = material
      // Hollows inside the brain only add haze.
      if (id.includes("ventricle")) mesh.visible = false
    }
    fades.push({ material, to })
  }

  const add = async (part: keyof typeof parts) => {
    const group = await load(parts[part].model.src, abort.signal)
    if (abort.signal.aborted) return
    place(group, part)
    const found = structures(group)
    if (part === "vessels") {
      const arteries = found.filter(({ id }) => !isVein(id))
      fitToFeet(found.map(({ mesh }) => mesh))
      measureDelays(arteries)
      const paint = (rest: string, hot: string) => {
        const material = new ShaderMaterial({
          ...vesselShader,
          uniforms: {
            ...shared,
            rest: { value: new Color(rest) },
            hot: { value: new Color(hot) },
            opacity: { value: 0 },
          },
          side: DoubleSide,
        })
        fades.push({ material, to: 1 })
        return material
      }
      const artery = paint("#b3161a", "#ff3a12")
      const vein = paint("#2b2f5c", "#000000")
      for (const { id, mesh } of found) {
        mesh.material = isVein(id) ? vein : artery
        mesh.visible = !inHeart.test(id)
        if (isVein(id))
          mesh.geometry.setAttribute(
            "delay",
            new BufferAttribute(
              new Float32Array(mesh.geometry.getAttribute("position").count),
              1
            )
          )
      }
      // The patient's left wrist and foot, from the vessels there.
      const end = (ids: string[], left: boolean, up: number) => {
        const side = found
          .filter(({ id }) => ids.includes(id))
          .flatMap(({ mesh }) => worldPoints(mesh))
          .filter(({ x }) => x > 0 === left)
        if (!side.length) return
        const box = new Box3().setFromPoints(side)
        const level = box.min.y + (box.max.y - box.min.y) * up
        const near = side.filter(({ y }) => Math.abs(y - level) < 0.02)
        return new Box3()
          .setFromPoints(near.length ? near : side)
          .getCenter(new Vector3())
      }
      targets.wrist = end(["radial-arteries"], true, 0.12) ?? targets.wrist
      targets.foot = end(["foot-arteries"], true, 0.5) ?? targets.foot
    } else if (part === "heart") {
      const colors = new Map<string, string>(
        heartModel.structures.map(({ id, color }) => [id, color])
      )
      for (const { id, mesh } of found) {
        mesh.material = new MeshStandardMaterial({
          color: colors.get(id),
          roughness: 0.5,
          emissive: "#ff2a10",
          emissiveIntensity: 0,
        })
        chambers.push({ mesh, upper: id.includes("atrium") })
      }
      targets.heart = new Box3().setFromObject(group).getCenter(new Vector3())
      // Squeezes about its own middle, not the body's.
      heart.position.copy(targets.heart)
      group.position.sub(targets.heart)
      heart.add(group)
      body.add(heart)
      return
    } else if (part === "skeleton") xray(group, "#7f98b8", "#7f98b8", 0, 0.5)
    else {
      xray(group, "#8c9cc4", "#ff5a2a", VALVE_DELAY + 0.4 / WAVE_SPEED, 0.3)
      targets.brain = new Box3().setFromObject(group).getCenter(new Vector3())
    }
    body.add(group)
  }

  // The vessels and heart carry the page, so they come first. Nothing is drawn
  // before then, which leaves a slow device free to load them.
  let ready = false
  Promise.all([add("vessels"), add("heart")])
    .then(() => {
      if (abort.signal.aborted) return
      ready = true
      onReady()
      return Promise.all([add("skeleton"), add("brain")])
    })
    .catch(() => {
      if (!abort.signal.aborted) onError()
    })

  let interval = 60 / 64
  let wait = 0.6
  let speed = 1
  let aim = 0
  let position = 0
  let clock = 0
  let width = 0
  let height = 0

  function start() {
    ages.pop()
    ages.unshift(0)
    onBeat()
  }

  const ease = (t: number) => t * t * (3 - 2 * t)
  const at = new Vector3()
  function frameShot() {
    const from = shots[Math.floor(position)] ?? shots[0]!
    const to = shots[Math.min(shots.length - 1, Math.floor(position) + 1)]!
    const t = ease(position % 1)
    const mix = (a: number, b: number) => a + (b - a) * t
    const tall = width < height
    // Zooms by ratio, so a long flight feels even.
    let size = Math.exp(mix(Math.log(from.height), Math.log(to.height)))
    // Pulls back in the middle of a flight, to show where it is going.
    const travel = targets[from.at].distanceTo(targets[to.at])
    size += Math.sin(Math.PI * t) * travel * 0.45
    at.lerpVectors(targets[from.at], targets[to.at], t)
    // A near artery already fills the screen with light.
    bloom.strength = Math.min(0.75, 0.2 + size * 0.45)
    const drift = still.matches ? 0 : Math.sin(clock * 0.22) * 9
    const turn = ((mix(from.turn, to.turn) + drift) * Math.PI) / 180
    const tilt = (mix(from.tilt, to.tilt) * Math.PI) / 180
    const narrow = tall ? Math.max(1, 0.62 / (width / height)) : 1
    const distance =
      (size * narrow) / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.position
      .set(
        Math.sin(turn) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(turn) * Math.cos(tilt)
      )
      .multiplyScalar(distance)
      .add(at)
    camera.near = distance / 50
    camera.far = distance + 4
    camera.lookAt(at)
    const shift = tall ? 0 : mix(from.shift, to.shift)
    // On a phone the text is below, so close shots sit higher.
    const raise = ({ at, shift, height: size }: Shot) => {
      if (shift) return 0.14
      if (at === "body") return 0.02
      // Keeps the top of the head clear of the headline on a short phone.
      return Math.min(0, 0.5 - 0.56 / (size * narrow) - 104 / height)
    }
    const lift = tall ? mix(raise(from), raise(to)) : 0
    camera.setViewOffset(
      width,
      height,
      -shift * width,
      lift * height,
      width,
      height
    )
  }

  function squeezeHeart() {
    const age = ages[0]!
    // The atria fill the ventricles just before the next beat.
    const upper = still.matches ? 0 : squeeze(age, interval * 0.84, 0.14)
    const lower = still.matches ? 0 : squeeze(age, 0, 0.34)
    heart.scale.set(1 - lower * 0.075, 1 - lower * 0.05, 1 - lower * 0.075)
    heart.rotation.y = lower * 0.07
    for (const { mesh, upper: isUpper } of chambers) {
      const material = mesh.material as MeshStandardMaterial
      material.emissiveIntensity = (isUpper ? upper : lower) * 0.35
    }
  }

  // Draws fewer pixels on a device that can't keep up.
  let ratio = 0
  let slowFrames = 0
  // What the last still picture showed, so it is only drawn when it changes.
  let drawn = ""
  function resize() {
    drawn = ""
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    composer.setPixelRatio(ratio)
    composer.setSize(width, height)
    camera.aspect = width / height
  }

  let last = performance.now()
  let frame = 0
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const passed = (now - last) / 1000
    const dt = Math.min(0.1, passed)
    last = now
    if (!width || !ready) return
    clock += dt
    // A very slow frame counts for several, so a struggling device recovers in
    // seconds. A long gap is only the tab coming back.
    if (passed < 0.03) slowFrames = Math.max(0, slowFrames - 1)
    else if (passed < 2) slowFrames += Math.min(10, passed / 0.03)
    // Below one pixel for each point only when it is close to unusable.
    const least = passed > 0.1 ? 0.5 : 1
    if (slowFrames > 40 && ratio > least) {
      ratio = Math.max(least, ratio - 0.375)
      slowFrames = 0
      resize()
    }
    if (still.matches) {
      // One moment held still, with the wave on its way.
      ages.fill(100)
      ages[0] = 0.22
      position = Math.round(aim)
      for (const { material, to } of fades)
        material.uniforms.opacity!.value = to
      const picture = `${position} ${body.children.length}`
      if (picture === drawn) return
      drawn = picture
    } else {
      drawn = ""
      const step = dt * speed
      for (let i = 0; i < BEATS; i++) ages[i]! += step
      wait -= step
      if (wait <= 0) {
        wait += interval
        start()
      }
      position += (aim - position) * (1 - Math.exp(-dt * 5))
      if (Math.abs(aim - position) < 1e-4) position = aim
    }
    for (const { material, to } of fades) {
      const opacity = material.uniforms.opacity!
      opacity.value += (to - opacity.value) * (1 - Math.exp(-dt * 1.8))
    }
    squeezeHeart()
    frameShot()
    composer.render(dt)
  }

  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    ratio ||= Math.min(devicePixelRatio, 1.75)
    resize()
  })
  observer.observe(canvas)
  const onLost = (event: Event) => {
    event.preventDefault()
    onError()
  }
  canvas.addEventListener("webglcontextlost", onLost)
  frame = requestAnimationFrame(tick)

  return {
    beat(bpm) {
      interval = 60 / bpm
      // Leaves room for the next tap to arrive a little late.
      wait = interval * 1.25
      if (!still.matches) start()
    },
    setSpeed: (next) => (speed = next),
    setShot: (next) => (aim = Math.max(0, Math.min(shots.length - 1, next))),
    dispose() {
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        object.material.dispose()
      })
      bloom.dispose()
      composer.dispose()
      renderer.dispose()
    },
  }
}
