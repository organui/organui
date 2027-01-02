import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  DirectionalLight,
  FloatType,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  RGBADepthPacking,
  RGBAFormat,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
  type WebGLProgramParametersWithUniforms,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import { layOut } from "@/components/lay-out"

export type PieceKind = "muscle" | "bone" | "organ"

export type BodyPiece = {
  label: string
  kind: PieceKind
  side: "left" | "right" | null
}

/** Where a piece is on the canvas, in CSS pixels. */
export type PieceMark = BodyPiece & { x: number; y: number }

export type BodyPieces = {
  /** How far through the story to be: 0 whole, 1 muscles off, 2 bones off, 3
   * organs apart, 4 laid out, 5 whole again. */
  setStage: (stage: number) => void
  /** Turns the body by hand, in radians. */
  turnBy: (angle: number) => void
  /** Picks up the piece nearest a point of the canvas, or puts it back. */
  pickAt: (x: number, y: number) => BodyPiece | null
  /** Picks up any piece. */
  pickAny: () => BodyPiece | null
  putBack: () => void
  dispose: () => void
}

type Piece = BodyPiece & {
  /** Its middle in the body, in metres. */
  home: Vector3
  /** Half its width, height and depth when it lies flat. */
  flat: Vector3
  /** Lays it flat: longest side up, thinnest towards the viewer. */
  lie: Quaternion
  /** The way its fibres run, before it is turned. */
  grain: Vector3
  radius: number
  /** From 0 at the top of the body to 1 at the feet. */
  order: number
  /** A number that is always the same for this piece. */
  chance: number
}

type Pose = { at: Vector3; turn: Quaternion; size: number }

export const LAST_STAGE = 5
/** The green of an operating theatre's drapes, which red stands out against. */
export const DRAPE = "#0f5c50"

const TEXELS = 4

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

/** Places each vertex with its piece, which one texture row describes. */
const pieceHead = /* glsl */ `
  attribute float piece;
  uniform highp sampler2D poses;
  vec4 poseTexel(int column) {
    return texelFetch(poses, ivec2(column, int(piece + 0.5)), 0);
  }
  vec3 turned(vec4 q, vec3 v) {
    return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
  }
`

function placePieces(
  shader: WebGLProgramParametersWithUniforms,
  poses: DataTexture
) {
  shader.uniforms.poses = { value: poses }
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\n${pieceHead}`)
    .replace(
      "#include <begin_vertex>",
      /* glsl */ `
        vec4 posed = poseTexel(0);
        vec3 transformed = posed.xyz + turned(poseTexel(1), position) * posed.w;
      `
    )
}

function pieceMaterials(poses: DataTexture) {
  const material = new MeshStandardMaterial({ roughness: 0.46, metalness: 0 })
  material.envMapIntensity = 0.42
  material.onBeforeCompile = (shader) => {
    placePieces(shader, poses)
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `
          #include <common>
          attribute vec4 paint;
          attribute float shelter;
          varying vec3 vPaint;
          varying float vOpen;
          varying float vDim;
          varying float vGrain;
          varying vec3 vLocal;
          varying vec3 vFibre;
        `
      )
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
          vec3 objectNormal = turned(poseTexel(1), normal);
          vec4 look = poseTexel(2);
          vec4 fibre = poseTexel(3);
          vPaint = paint.rgb;
          // Shade from the neighbours goes as the piece leaves them.
          vOpen = mix(shelter, paint.a, look.x);
          vDim = look.y;
          vGrain = fibre.w;
          vFibre = fibre.xyz;
          vLocal = position;
        `
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `
          #include <common>
          uniform vec3 drape;
          varying vec3 vPaint;
          varying float vOpen;
          varying float vDim;
          varying float vGrain;
          varying vec3 vLocal;
          varying vec3 vFibre;
          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          float noise(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
                  mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
              mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
                  mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
              f.z);
          }
        `
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
          vec3 paintColor = pow(vPaint, vec3(2.2));
          if (vGrain > 0.0) {
            // Muscle is bundles of fibres, so it is streaked along its length.
            vec3 across = vLocal - vFibre * dot(vLocal, vFibre) * 0.96;
            float fine = clamp(0.0016 / max(length(fwidth(vLocal)), 1e-6), 0.0, 1.0);
            float streak = noise(across * 420.0) * 0.6 * fine + noise(across * 170.0) * 0.4;
            paintColor *= 1.0 + (streak - 0.2 - 0.3 * fine) * 0.85 * vGrain;
            paintColor *= 0.84;
          }
          diffuseColor.rgb = paintColor;
        `
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
          float open = pow(vOpen, 1.15);
          // Light that bounces between red things in a fold stays red.
          outgoingLight *= mix(vec3(open), pow(vec3(open), 1.0 - 0.45 * vPaint), 0.8);
          outgoingLight = mix(outgoingLight, drape * 0.8, vDim);
          #include <opaque_fragment>
        `
      )
    shader.uniforms.drape = { value: new Color(DRAPE) }
  }
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  depth.onBeforeCompile = (shader) => placePieces(shader, poses)
  return { material, depth }
}

/** The three main directions of a cloud of points, longest first. */
function mainAxes(points: Float32Array, from: number, to: number) {
  const m = [0, 0, 0, 0, 0, 0]
  const step = Math.max(1, Math.floor((to - from) / 400))
  for (let i = from; i < to; i += step) {
    const [x, y, z] = [points[i * 3]!, points[i * 3 + 1]!, points[i * 3 + 2]!]
    m[0]! += x * x
    m[1]! += x * y
    m[2]! += x * z
    m[3]! += y * y
    m[4]! += y * z
    m[5]! += z * z
  }
  const grow = (v: Vector3, without?: Vector3) => {
    for (let i = 0; i < 40; i++) {
      v.set(
        m[0]! * v.x + m[1]! * v.y + m[2]! * v.z,
        m[1]! * v.x + m[3]! * v.y + m[4]! * v.z,
        m[2]! * v.x + m[4]! * v.y + m[5]! * v.z
      )
      if (without) v.addScaledVector(without, -v.dot(without))
      v.normalize()
    }
    return v
  }
  const long = grow(new Vector3(0.11, 1, 0.07))
  const wide = grow(
    new Vector3(1, 0.13, 0.05).addScaledVector(
      long,
      -new Vector3(1, 0.13, 0.05).dot(long)
    ),
    long
  )
  return { long, wide }
}

async function load(src: string, signal: AbortSignal) {
  const [{ MeshoptDecoder }, response] = await Promise.all([
    import("three/addons/libs/meshopt_decoder.module.js"),
    fetch(src, { signal }),
  ])
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), "")
  return scene
}

/** Joins every piece into one geometry, each around its own middle. */
function gather(scene: Group) {
  scene.updateMatrixWorld(true)
  const meshes: Mesh[] = []
  scene.traverse((object) => {
    if (object instanceof Mesh) meshes.push(object)
  })
  const count = (mesh: Mesh) => mesh.geometry.getAttribute("position").count
  const vertices = meshes.reduce((sum, mesh) => sum + count(mesh), 0)
  const corners = meshes.reduce((sum, { geometry }) => {
    return sum + geometry.index!.count
  }, 0)
  const position = new Float32Array(vertices * 3)
  const normal = new Int8Array(vertices * 4)
  const paint = new Uint8Array(vertices * 4)
  const shelter = new Uint8Array(vertices * 4)
  const piece = new Uint16Array(vertices * 2)
  const index = new Uint32Array(corners)
  const pieces: Piece[] = []
  const box = new Box3()
  const v = new Vector3()
  let from = 0
  let corner = 0
  for (const mesh of meshes) {
    const { geometry } = mesh
    const source = {
      position: geometry.getAttribute("position"),
      normal: geometry.getAttribute("normal"),
      color: geometry.getAttribute("color"),
      shelter: geometry.getAttribute("_shelter"),
    }
    const to = from + source.position.count
    box.makeEmpty()
    for (let i = from; i < to; i++) {
      v.fromBufferAttribute(source.position, i - from).applyMatrix4(
        mesh.matrixWorld
      )
      v.toArray(position, i * 3)
      box.expandByPoint(v)
    }
    const home = box.getCenter(new Vector3())
    const at = pieces.length
    let radius = 0
    for (let i = from; i < to; i++) {
      for (let k = 0; k < 3; k++) position[i * 3 + k]! -= home.getComponent(k)
      radius = Math.max(radius, v.fromArray(position, i * 3).length())
      const j = i - from
      normal[i * 4] = source.normal.getX(j) * 127
      normal[i * 4 + 1] = source.normal.getY(j) * 127
      normal[i * 4 + 2] = source.normal.getZ(j) * 127
      paint[i * 4] = source.color.getX(j) * 255
      paint[i * 4 + 1] = source.color.getY(j) * 255
      paint[i * 4 + 2] = source.color.getZ(j) * 255
      paint[i * 4 + 3] = source.color.getW(j) * 255
      shelter[i * 4] = source.shelter.getX(j) * 255
      piece[i * 2] = at
    }
    for (let i = 0; i < geometry.index!.count; i++)
      index[corner++] = from + geometry.index!.getX(i)

    const { long, wide } = mainAxes(position, from, to)
    const { label, kind, side } = mesh.userData as BodyPiece
    // Keeps the head end up and the front facing out. Organs are known by how
    // they sit in the body, so they stay as they are.
    const lie = new Quaternion()
    if (kind !== "organ") {
      if (long.y < 0) long.negate()
      const face = new Vector3().crossVectors(wide, long)
      if (face.z < 0) {
        wide.negate()
        face.negate()
      }
      lie
        .setFromRotationMatrix(new Matrix4().makeBasis(wide, long, face))
        .invert()
    }
    box.makeEmpty()
    for (let i = from; i < to; i += 2)
      box.expandByPoint(v.fromArray(position, i * 3).applyQuaternion(lie))
    const flat = new Vector3(
      Math.max(-box.min.x, box.max.x),
      Math.max(-box.min.y, box.max.y),
      Math.max(-box.min.z, box.max.z)
    )
    pieces.push({
      label,
      kind,
      side,
      home,
      flat,
      lie,
      grain: long,
      radius,
      order: 0,
      chance: (Math.sin((at + 1) * 127.1) * 43758.5453) % 1,
    })
    from = to
    geometry.dispose()
  }
  for (const one of pieces) {
    one.order = clamp(0.5 - one.home.y / 1.7)
    one.chance = Math.abs(one.chance)
  }
  const joined = new BufferGeometry()
    .setAttribute("position", new BufferAttribute(position, 3))
    .setAttribute("normal", new BufferAttribute(normal, 4, true))
    .setAttribute("paint", new BufferAttribute(paint, 4, true))
    .setAttribute("shelter", new BufferAttribute(shelter, 4, true))
    .setAttribute("piece", new BufferAttribute(piece, 2))
    .setIndex(new BufferAttribute(index, 1))
  return { geometry: joined, pieces }
}

/**
 * Spreads the organs over a frame of the given half width and height: up, down
 * and out from where they sit, then nudged until none covers another.
 */
function spreadOrgans(
  organs: readonly Piece[],
  halfWidth: number,
  halfHeight: number,
  /** Metres to a pixel, to leave room for the names. */
  pixel: number
) {
  const middle = new Vector3()
  for (const { home } of organs) middle.add(home)
  middle.divideScalar(organs.length)
  const area = organs.reduce((sum, { flat }) => sum + flat.x * flat.y * 4, 0)
  const small = halfWidth / pixel < 300
  const size = Math.min(
    1.25,
    Math.sqrt((halfWidth * halfHeight * 4 * (small ? 0.27 : 0.4)) / area)
  )
  const spots = organs.map(({ home, flat, side, label }, i) => {
    const lines = small && label.length > 12 ? 2 : 1
    const name = ((label.length / lines) * (small ? 5.6 : 7.2) * pixel) / 2
    const gap = (small ? 11 : 16) * lines * pixel
    return {
      x:
        (home.x - middle.x) * 3 +
        // Parts on the middle line step aside for each other.
        (side ? (side === "left" ? 1 : -1) * 0.04 : i % 2 ? 0.05 : -0.05),
      y: (home.y - middle.y) * 1.25,
      w: Math.max(flat.x * size, name) + 4 * pixel,
      h: flat.y * size + gap * 0.65,
      gap,
    }
  })
  for (let pass = 0; pass < 900; pass++) {
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) {
        const [a, b] = [spots[i]!, spots[j]!]
        const overX = a.w + b.w - Math.abs(a.x - b.x)
        const overY = a.h + b.h - Math.abs(a.y - b.y)
        if (overX <= 0 || overY <= 0) continue
        if (overX < overY * (halfWidth / halfHeight) * 1.4) {
          const push = (Math.sign(a.x - b.x) || 1) * overX * 0.26
          a.x += push
          b.x -= push
        } else {
          const push = (Math.sign(a.y - b.y) || 1) * overY * 0.26
          a.y += push
          b.y -= push
        }
      }
    for (const spot of spots) {
      const roomX = Math.max(0, halfWidth - spot.w)
      const roomY = Math.max(0, halfHeight - spot.h)
      spot.x = Math.max(-roomX, Math.min(roomX, spot.x))
      spot.y = Math.max(-roomY, Math.min(roomY, spot.y))
    }
  }
  // Each name hangs below its organ, so the organ sits high in its spot.
  for (const spot of spots) spot.y += spot.gap * 0.5
  return { spots, size }
}

export function createBodyPieces(
  canvas: HTMLCanvasElement,
  {
    src,
    onReady,
    onError,
    onCount,
    onMarks,
  }: {
    src: string
    onReady: (pieces: BodyPiece[]) => void
    onError: () => void
    /** How many pieces have left their place. */
    onCount: (off: number) => void
    /** Where each organ is while they are apart, and how clearly to name them. */
    onMarks: (marks: PieceMark[], strength: number) => void
  }
): BodyPieces {
  const abort = new AbortController()
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setClearColor(DRAPE)
  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 1, 0.1, 30)
  const room = new PMREMGenerator(renderer)
  const environment = room.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = environment.texture
  room.dispose()

  // The lights turn with the camera, so the side you see is always lit.
  const rig = new Group()
  const key = new DirectionalLight("#fff1e2", 2.5)
  key.position.set(-1.5, 2.3, 3.2)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.002
  key.shadow.radius = 2.5
  const reach = key.shadow.camera
  const rim = new DirectionalLight("#bff5e6", 1.5)
  rim.position.set(2.5, 1.2, -2.6)
  rig.add(key, key.target, rim, rim.target)
  scene.add(rig, new HemisphereLight("#e9fff8", "#123f37", 0.35))

  // What the pieces are laid on, seen only by the shadows they drop.
  const cloth = new Mesh(
    new PlaneGeometry(12, 12),
    new ShadowMaterial({ color: "#001a15", opacity: 0, transparent: true })
  )
  cloth.receiveShadow = true
  cloth.position.z = -0.012
  scene.add(cloth)

  // A soft dark patch under the feet.
  const blot = document.createElement("canvas")
  blot.width = blot.height = 128
  const ink = blot.getContext("2d")!
  const fade = ink.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, "rgba(0,20,16,0.75)")
  fade.addColorStop(0.45, "rgba(0,20,16,0.3)")
  fade.addColorStop(1, "rgba(0,20,16,0)")
  ink.fillStyle = fade
  ink.fillRect(0, 0, 128, 128)
  const ground = new Mesh(
    new PlaneGeometry(1.15, 0.8),
    new MeshBasicMaterial({
      map: new CanvasTexture(blot),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.824
  scene.add(ground)

  let pieces: Piece[] = []
  let organs: number[] = []
  let poses: DataTexture | undefined
  let data = new Float32Array(0)
  let halo: Pose[] = []
  let apart: Pose[] = []
  let laid: Pose[] = []
  let mesh: Mesh | undefined

  let width = 0
  let height = 0
  let ratio = 0
  // The part of the picture the words leave free, as shares of its height.
  let free = { top: 0, bottom: 0 }
  /** How tall the picture is at the body, in metres, while laid out. */
  const LAID_HEIGHT = 1.9

  /** Works out every resting place for this shape of screen. */
  function arrange() {
    if (!pieces.length || !width) return
    const aspect = width / height
    const tall = aspect < 0.8
    free = tall ? { top: 0.12, bottom: 0.1 } : { top: 0.15, bottom: 0.1 }

    const usable = LAID_HEIGHT * (1 - free.top - free.bottom)
    const spots = layOut(
      pieces.map(({ flat, kind, side }) => ({
        width: flat.x * 2,
        height: flat.y * 2,
        side,
        kind,
      })),
      LAID_HEIGHT * aspect * (tall ? 0.94 : 0.95),
      usable
    )
    const drop = ((free.bottom - free.top) / 2) * LAID_HEIGHT
    laid = pieces.map(({ flat, lie }, i) => {
      const { x, y, size } = spots[i]!
      return { at: new Vector3(x, y + drop, flat.z * size), turn: lie, size }
    })

    // Pieces that have come off hang around the body, clear of its front.
    // On a wide screen the words have the left, so that side stays close in.
    const room = tall ? 0.3 : Math.min(0.9, aspect * 0.5)
    halo = pieces.map(({ home, chance, side, kind, radius }, i) => {
      const sign = side ? (side === "left" ? 1 : -1) : i % 2 ? 1 : -1
      const spread =
        0.3 +
        radius * 0.25 +
        Math.sqrt(chance) * (sign < 0 && !tall ? 0.24 : room)
      const roll = new Quaternion().setFromAxisAngle(
        new Vector3(chance - 0.5, 1, ((chance * 7) % 1) - 0.5).normalize(),
        sign * (0.5 + chance * 1.6)
      )
      return {
        at: new Vector3(
          sign * spread,
          home.y * 1.12 + (((chance * 13) % 1) - 0.5) * 0.24,
          (((chance * 31) % 1) - 0.62) * 0.7 - (kind === "bone" ? 0.1 : 0)
        ),
        turn: roll,
        size: 1,
      }
    })

    const view = shots[3]!
    const organHeight = view.height * (tall ? 0.365 : 0.45)
    const { spots: places, size } = spreadOrgans(
      organs.map((i) => pieces[i]!),
      view.height * aspect * (tall ? 0.48 : 0.33),
      organHeight,
      view.height / height
    )
    const shift = tall ? 0 : view.height * aspect * 0.14
    apart = places.map(({ x, y }) => ({
      at: new Vector3(x + shift, y + view.at.y + (tall ? -0.15 : 0.02), 0.1),
      turn: new Quaternion(),
      size,
    }))

    // The shadow map covers what the screen can show, and no more.
    const across = Math.max(LAID_HEIGHT * aspect, LAID_HEIGHT) / 2 + 0.25
    reach.left = reach.bottom = -across
    reach.right = reach.top = across
    reach.near = 0.5
    reach.far = 9
    reach.updateProjectionMatrix()
  }

  type Shot = { at: Vector3; height: number; turn: number; tilt: number }
  // Where the camera is at each stage. Heights are metres, angles degrees.
  const shots: Shot[] = [
    { at: new Vector3(0, 0, 0), height: 1.88, turn: 24, tilt: 3 },
    { at: new Vector3(0, 0, 0), height: 2, turn: -10, tilt: 2 },
    { at: new Vector3(0, 0.34, 0), height: 1.16, turn: 12, tilt: 3 },
    { at: new Vector3(0, 0.34, 0), height: 1.5, turn: 0, tilt: 0 },
    { at: new Vector3(0, 0, 0), height: LAID_HEIGHT, turn: 0, tilt: 0 },
    { at: new Vector3(0, 0, 0), height: 1.88, turn: 384, tilt: 3 },
  ]

  let aim = 0
  let stage = 0
  let clock = 0
  let spin = 0
  let spinAim = 0
  let picked = -1
  let lift = 0
  let held = -1
  let lastOff = -1
  let marked = false
  const lifted = { at: new Vector3(), turn: new Quaternion(), size: 1 }

  const p = new Vector3()
  const q = new Quaternion()
  const tumble = new Quaternion()
  const from: Pose = { at: new Vector3(), turn: new Quaternion(), size: 1 }
  const to: Pose = { at: new Vector3(), turn: new Quaternion(), size: 1 }
  const axis = new Vector3()

  /** Where a piece rests at a whole stage. */
  function rest(i: number, at: number, organ: number, out: Pose) {
    const { kind, home } = pieces[i]!
    out.size = 1
    out.turn.identity()
    if (at === 4) {
      const pose = laid[i]!
      out.at.copy(pose.at)
      out.turn.copy(pose.turn)
      out.size = pose.size
      return
    }
    const leaves = kind === "muscle" ? 1 : kind === "bone" ? 2 : 3
    if (at < leaves || at === 5) {
      out.at.copy(home)
      return
    }
    if (kind === "organ") {
      const pose = apart[organ]!
      out.at.copy(pose.at)
      out.size = pose.size
      return
    }
    // Once the next layer leaves, this one drifts out of the picture.
    const away = at - leaves
    const pose = halo[i]!
    out.at.copy(pose.at)
    out.at.x *= 1 + away * (out.at.x < 0 ? 4 : 2)
    out.turn.copy(pose.turn)
  }

  function pose(dt: number) {
    const base = Math.min(LAST_STAGE - 1, Math.floor(stage))
    const t = stage - base
    let off = 0
    let organ = -1
    lift += ((picked >= 0 ? 1 : 0) - lift) * (1 - Math.exp(-dt * 7))
    if (picked < 0 && lift < 0.002) {
      lift = 0
      held = -1
    }
    const quiet = still.matches ? 0 : 1
    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i]!
      if (piece.kind === "organ") organ++
      rest(i, base, organ, from)
      rest(i, base + 1, organ, to)
      // The change runs down the body, so the head goes first.
      const wait =
        base === 3 || base === 4
          ? piece.chance * 0.3 + piece.order * 0.22
          : piece.order * 0.46 + piece.chance * 0.08
      const own = smooth(clamp((t - wait) / (1 - 0.56)))
      p.lerpVectors(from.at, to.at, own)
      const size = from.size + (to.size - from.size) * own
      q.copy(from.turn).slerp(to.turn, own)
      const moving = Math.sin(Math.PI * own)
      if (moving > 0.001 && !from.at.equals(to.at)) {
        // Leaves straight out from the body before it drifts to its place.
        const out = Math.hypot(piece.home.x, piece.home.z) || 1
        const push = moving * (base < 2 ? 0.16 : 0.3)
        p.x += (piece.home.x / out) * push * 0.6
        p.z += moving * (base >= 3 ? 0.15 + piece.chance * 0.55 : 0.2)
        axis
          .set(piece.chance - 0.5, 0.6, ((piece.chance * 5) % 1) - 0.5)
          .normalize()
        tumble.setFromAxisAngle(
          axis,
          moving * (base >= 3 ? 1.7 : 0.7) * (piece.chance > 0.5 ? 1 : -1)
        )
        q.premultiply(tumble)
      }
      const gone = clamp(p.distanceTo(piece.home) / 0.12)
      // What lies deeper is lit as the layers over it leave.
      const bared =
        piece.kind === "muscle"
          ? 0
          : piece.kind === "bone"
            ? clamp(stage * 1.3 - 0.3) * 0.8
            : clamp(stage - 0.4) * 0.3 + clamp(stage - 1.2) * 0.45
      if (gone > 0.25) off++
      // Loose pieces never hang quite still.
      const loose = gone * quiet * (1 - clamp(1 - Math.abs(stage - 4) * 2.5))
      if (loose > 0) {
        const phase = clock * 0.5 + piece.chance * 40
        p.y += Math.sin(phase) * 0.006 * loose
        tumble.setFromAxisAngle(
          axis.set(0.2, 1, 0.1).normalize(),
          Math.sin(phase * 0.7) * 0.12 * loose
        )
        q.premultiply(tumble)
      }

      let dim = lift * 0.82
      let scale = size
      if (i === held) {
        dim = 0
        p.lerp(lifted.at, lift)
        scale += (lifted.size - scale) * lift
        tumble.setFromAxisAngle(
          axis.set(0, 1, 0),
          quiet * lift * Math.sin(clock * 0.7) * 0.9
        )
        q.premultiply(tumble)
      }
      const row = i * TEXELS * 4
      p.toArray(data, row)
      data[row + 3] = scale
      q.toArray(data, row + 4)
      data[row + 8] = Math.max(gone, bared * clamp((4.8 - stage) * 2))
      data[row + 9] = dim
    }
    poses!.needsUpdate = true
    if (off !== lastOff) onCount((lastOff = off))
  }

  function look() {
    const base = Math.min(LAST_STAGE - 1, Math.floor(stage))
    const t = smooth(stage - base)
    const [a, b] = [shots[base]!, shots[base + 1]!]
    const mix = (x: number, y: number) => x + (y - x) * t
    const aspect = width / height
    const tall = aspect < 0.8
    const wholeness = 1 - clamp(stage > 2.5 && stage < 4.6 ? 1 : 0)
    let size = Math.exp(mix(Math.log(a.height), Math.log(b.height)))
    // A tall screen leaves room above the head for the words.
    if (tall)
      size *=
        1 +
        0.24 * clamp(2.6 - stage) +
        0.1 * clamp(Math.min(stage, 2.6 - stage)) +
        0.46 * clamp(stage - 4)
    const sway = still.matches ? 0 : Math.sin(clock * 0.35) * 7
    const facing = clamp(1 - Math.abs(stage - 3.5) + 0.5)
    const turn =
      ((mix(a.turn, b.turn) + sway * (1 - facing)) * Math.PI) / 180 +
      spin * (1 - clamp(1.6 - Math.abs(stage - 3.6)))
    const tilt = (mix(a.tilt, b.tilt) * Math.PI) / 180
    const distance = size / 2 / Math.tan((camera.fov * Math.PI) / 360)
    p.lerpVectors(a.at, b.at, t)
    camera.position
      .set(
        Math.sin(turn) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(turn) * Math.cos(tilt)
      )
      .multiplyScalar(distance)
      .add(p)
    camera.lookAt(p)
    // Beside the words on a wide screen, below them on a tall one.
    const beside = tall
      ? 0
      : 0.14 * clamp(wholeness) * clamp(4.4 - stage) +
        0.14 * clamp((stage - 4.4) / 0.6)
    const under = tall
      ? 0.065 * clamp(2.6 - stage) +
        0.02 * clamp(Math.min(stage, 2.6 - stage)) +
        0.02 * clamp(stage - 4)
      : 0
    camera.setViewOffset(
      width,
      height,
      -beside * width,
      -under * height,
      width,
      height
    )
    rig.rotation.y = turn
    rig.position.copy(p)

    const flat = clamp(1 - Math.abs(stage - 4) * 2.2)
    cloth.visible = flat > 0
    cloth.material.opacity = flat * 0.5
    ground.material.opacity =
      clamp(1 - stage * 0.8) + clamp((stage - 4.7) / 0.3)
    ground.visible = ground.material.opacity > 0
  }

  function mark() {
    const strength = clamp(1 - Math.abs(stage - 3) * 5)
    if (!strength && !marked) return
    marked = strength > 0
    const scale = 1 / shots[3]!.height
    onMarks(
      organs.map((i) => {
        const { label, kind, side, flat } = pieces[i]!
        const row = i * TEXELS * 4
        p.fromArray(data, row)
        p.y -= flat.y * data[row + 3]!
        p.project(camera)
        return {
          label,
          kind,
          side,
          x: ((p.x + 1) / 2) * width,
          y: ((1 - p.y) / 2) * height + 0.008 * height * scale,
        }
      }),
      strength
    )
  }

  // Draws fewer pixels, then no shadows, where the page can't keep up.
  let slowFrames = 0
  function keepUp(dt: number) {
    slowFrames = dt > 0.028 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames < 45) return
    slowFrames = 0
    if (ratio > 1) {
      ratio = Math.max(1, ratio - 0.4)
      resize()
    } else if (key.shadow.mapSize.x > 1024) {
      key.shadow.mapSize.set(1024, 1024)
      key.shadow.map?.dispose()
      key.shadow.map = null
    }
  }

  function resize() {
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
  }

  let frame = 0
  let last = performance.now()
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!width || !mesh) return
    keepUp(dt)
    clock += dt
    if (still.matches) stage = Math.round(aim)
    else {
      stage += (aim - stage) * (1 - Math.exp(-dt * 5.5))
      if (Math.abs(aim - stage) < 1e-4) stage = aim
    }
    spin += (spinAim - spin) * (1 - Math.exp(-dt * 9))
    pose(dt)
    look()
    camera.updateMatrixWorld()
    mark()
    renderer.render(scene, camera)
  }

  load(src, abort.signal)
    .then((body) => {
      if (abort.signal.aborted) return
      const gathered = gather(body)
      pieces = gathered.pieces
      organs = pieces.flatMap(({ kind }, i) => (kind === "organ" ? [i] : []))
      data = new Float32Array(pieces.length * TEXELS * 4)
      pieces.forEach(({ grain, kind }, i) => {
        grain.toArray(data, i * TEXELS * 4 + 12)
        data[i * TEXELS * 4 + 15] = kind === "muscle" ? 1 : 0
      })
      poses = new DataTexture(
        data,
        TEXELS,
        pieces.length,
        RGBAFormat,
        FloatType
      )
      const { material, depth } = pieceMaterials(poses)
      mesh = new Mesh(gathered.geometry, material)
      mesh.customDepthMaterial = depth
      mesh.castShadow = mesh.receiveShadow = true
      // The pieces move in the shader, where three.js can't see them.
      mesh.frustumCulled = false
      scene.add(mesh)
      arrange()
      onReady(pieces.map(({ label, kind, side }) => ({ label, kind, side })))
    })
    .catch(() => {
      if (!abort.signal.aborted) onError()
    })

  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    ratio ||= Math.min(devicePixelRatio, 2)
    resize()
    arrange()
  })
  observer.observe(canvas)
  const onLost = (event: Event) => {
    event.preventDefault()
    onError()
  }
  canvas.addEventListener("webglcontextlost", onLost)
  frame = requestAnimationFrame(tick)

  function pick(i: number) {
    const { flat, label, kind, side } = pieces[i]!
    picked = held = i
    lift = 0
    const aspect = width / height
    const size =
      LAID_HEIGHT *
      Math.min((aspect * 0.34) / flat.x, 0.2 / flat.y, 0.2 / flat.z)
    lifted.size = Math.max(laid[i]!.size, Math.min(size, 14))
    lifted.at.set(0, 0.02 * LAID_HEIGHT, 0.45)
    return { label, kind, side }
  }

  return {
    setStage: (next) => (aim = Math.max(0, Math.min(LAST_STAGE, next))),
    turnBy: (angle) => (spinAim += angle),
    pickAt(x, y) {
      if (Math.abs(stage - 4) > 0.15 || !laid.length) return null
      if (picked >= 0) {
        picked = -1
        return null
      }
      const scale = LAID_HEIGHT / height
      const px = (x - width / 2) * scale
      const py = (height / 2 - y) * scale
      let best = -1
      let nearest = 0.05
      laid.forEach(({ at, size }, i) => {
        const { flat } = pieces[i]!
        const d = Math.hypot(
          Math.max(0, Math.abs(px - at.x) - flat.x * size),
          Math.max(0, Math.abs(py - at.y) - flat.y * size)
        )
        if (d < nearest) {
          nearest = d
          best = i
        }
      })
      return best < 0 ? null : pick(best)
    },
    pickAny: () =>
      laid.length ? pick(Math.floor(Math.random() * pieces.length)) : null,
    putBack: () => (picked = -1),
    dispose() {
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      if (mesh) {
        mesh.geometry.dispose()
        ;(mesh.material as MeshStandardMaterial).dispose()
        mesh.customDepthMaterial?.dispose()
      }
      for (const { geometry, material } of [cloth, ground]) {
        geometry.dispose()
        material.dispose()
      }
      ground.material.map?.dispose()
      poses?.dispose()
      environment.dispose()
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}
