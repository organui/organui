import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js"

import { cellModel } from "@/components/cell"
import { liverModel } from "@/components/liver"
import { musclesModel } from "@/components/muscles"

/** Where the camera stands at one stop. Lengths are metres, angles degrees. */
export type ZoomShot = {
  /** What to look at. */
  at: "body" | "liver" | "lobule" | "cell" | "nucleus" | "spools" | "dna"
  /** How much height fills the screen. */
  height: number
  /** How much width must fit on a phone. */
  width: number
  /** Around the target: 0 faces it, 90 stands at the body's left. */
  turn: number
  /** Above or below the target. */
  tilt: number
  /** Leans the camera over. */
  roll?: number
  /** Raises the target on a phone, in heights, to leave room for text. */
  lift?: number
  /** Moves the target across a wide screen, in widths, to leave room for text. */
  shift: number
}

export type ZoomScene = {
  /** Which shot to show. 1.5 is halfway from the second to the third. */
  setShot: (position: number) => void
  /** Travels to a shot at an even speed, whatever setShot says meanwhile. */
  fly: (position: number, seconds: number) => Promise<void>
  dispose: () => void
}

// The background at each scale: daylight outside, darker the further in. Pinks
// and violets are the colours tissue is stained with under a microscope.
const depths = (
  [
    [2, "#f1e9df"],
    [0.3, "#f3d3c8"],
    [0.02, "#c9756f"],
    [1.5e-3, "#6d1f35"],
    [5e-5, "#54205a"],
    [1.2e-5, "#35195f"],
    [2e-7, "#1e1150"],
    [1.3e-8, "#0d0a33"],
  ] as const
).map(([height, color]) => ({
  at: Math.log(height),
  color: new Color(color),
}))

const MICRON = 1e-6
const NANO = 1e-9

// The liver and muscles were cut from one body, then each was centred and
// scaled by itself. These are the centres and scales their sources record, in
// millimetres, and they put the liver back where it came from.
const placed = {
  muscles: { scale: 0.004, at: [-0.657, -97.011, 816.872] },
  liver: { scale: 0.02, at: [-10.349, -122.871, 1101.36] },
} as const

// A lobule is about a millimetre across, a liver cell about 25 microns.
const LOBULE = 1000
const CELL = 26
const VEIN = 52
const TRIAD = 64

/** 0 below `a`, 1 above `b`, and even by ratio between, as the zoom is. */
const fade = (height: number, a: number, b: number) =>
  ease(
    Math.min(
      1,
      Math.max(
        0,
        (Math.log(height) - Math.log(a)) / (Math.log(b) - Math.log(a))
      )
    )
  )
const ease = (t: number) => t * t * (3 - 2 * t)

/** Mulberry32: seeded, so every visit places the cells alike. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const shared = /* glsl */ `
  uniform vec3 light;
  uniform vec3 back;
  uniform vec2 haze;
  vec3 intoHaze(vec3 color, float away) {
    return mix(color, back, smoothstep(haze.x, haze.y, away));
  }
  float hash(vec3 p) {
    p = fract(p * 0.3183 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`

// How a plate of cells winds on its way to the central vein.
const WINDING = /* glsl */ `
  float winding(float r, float seed) {
    return 0.05 * sin(r * 0.016 + seed) + 0.03 * sin(r * 0.037 + seed * 2.0);
  }
`
const winding = (r: number, seed: number) =>
  0.05 * Math.sin(r * 0.016 + seed) + 0.03 * Math.sin(r * 0.037 + seed * 2)
// Plates fork on their way out, so the gaps between them stay narrow.
const platesAt = (r: number) => (r < 120 ? 22 : r < 240 ? 44 : 88)

// A liver cell you can see into. Each pixel looks for the nucleus behind it,
// so thousands of cells have one without drawing it.
const cellShader = {
  vertexShader: /* glsl */ `
    attribute vec3 tint;
    attribute float seed;
    varying vec3 vTint;
    varying float vSeed;
    varying vec3 vAt;
    varying vec3 vEye;
    varying vec3 vNormal;
    varying vec3 vWorld;
    void main() {
      mat4 m = modelMatrix * instanceMatrix;
      mat3 m3 = mat3(m);
      vTint = tint;
      vSeed = seed;
      vAt = position;
      vec4 world = m * vec4(position, 1.0);
      vWorld = world.xyz;
      vEye = inverse(m3) * (cameraPosition - m[3].xyz);
      vNormal = normalize(transpose(inverse(m3)) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float detail;
    uniform float opacity;
    varying vec3 vTint;
    varying float vSeed;
    varying vec3 vAt;
    varying vec3 vEye;
    varying vec3 vNormal;
    varying vec3 vWorld;
    ${shared}
    void main() {
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(cameraPosition - vWorld);
      float facing = max(dot(n, eye), 0.0);
      float lit = 0.5 + 0.5 * dot(n, light);
      float grain = noise(vAt * 6.0 + vSeed * 40.0) * 0.45
        + noise(vAt * 17.0 + vSeed * 9.0) * 0.3
        + noise(vAt * 41.0) * 0.25;
      vec3 color = vTint * mix(1.0, 0.62 + 0.76 * grain, detail);
      // The nucleus, seen through the cell.
      vec3 ray = normalize(vAt - vEye);
      vec3 middle = vec3(fract(vSeed * 7.0) - 0.5, fract(vSeed * 13.0) - 0.5, 0.4) * 0.3;
      vec3 from = vAt - middle;
      float b = dot(from, ray);
      float hit = b * b - dot(from, from) + 0.2;
      if (hit > 0.0) {
        float into = max(-b - sqrt(hit), 0.0);
        vec3 on = from + ray * into;
        float round = 0.45 + 0.55 * max(dot(normalize(on), normalize(vEye)), 0.0);
        float spot = smoothstep(0.22, 0.12, length(on.xy - vec2(0.08, -0.05)));
        vec3 nucleus = mix(vec3(0.30, 0.13, 0.50), vec3(0.16, 0.05, 0.32), spot) * round;
        color = mix(color, nucleus, 0.88 * smoothstep(0.0, 0.05, hit) * exp(-into * 0.35));
      }
      color *= mix(0.34, 1.08, smoothstep(0.0, 1.0, lit));
      // A bright wall where two cells meet, and light caught on the edge.
      color = mix(color, vTint * 1.5 + 0.06, pow(1.0 - facing, 2.5) * 0.55 * lit);
      float shine = pow(max(dot(reflect(-light, n), eye), 0.0), 30.0);
      color += shine * 0.16;
      gl_FragColor = vec4(intoHaze(color, distance(cameraPosition, vWorld)), opacity);
      #include <colorspace_fragment>
    }
  `,
}

// Red blood cells, on their way from the rim of a lobule to its middle.
const bloodShader = {
  vertexShader: /* glsl */ `
    attribute vec4 lane;
    uniform float time;
    uniform vec2 open;
    varying vec3 vNormal;
    varying vec3 vWorld;
    ${WINDING}
    void main() {
      float way = fract(lane.w + time * 0.035 * (0.8 + 0.4 * fract(lane.w * 37.0)));
      float r = mix(525.0, 40.0, way);
      // Three gaps join into one each time the plates do.
      float i = lane.z;
      float outer = (i + 0.5) / 88.0;
      float mid = (floor(i / 2.0) + 0.5) / 44.0;
      float inner = (floor(i / 4.0) + 0.5) / 22.0;
      float turn = mix(inner, mid, smoothstep(105.0, 135.0, r));
      turn = mix(turn, outer, smoothstep(220.0, 260.0, r));
      float angle = turn * 6.28318 + winding(r, lane.x + lane.y * 1.7);
      vec2 middle = lane.xy * ${LOBULE.toFixed(1)};
      vec3 p = position * vec3(3.6, 3.6, 1.7);
      float lean = lane.w * 90.0 + time * 0.8;
      float c = cos(lean), s = sin(lean);
      mat3 roll = mat3(1, 0, 0, 0, c, s, 0, -s, c);
      vec3 at = vec3(middle + r * vec2(cos(angle), sin(angle)), 2.0 * sin(lane.w * 50.0));
      // None drifts through the cell that is cut open.
      p *= smoothstep(20.0, 34.0, distance(at.xy, open));
      vec4 world = modelMatrix * vec4(at + roll * p, 1.0);
      vNormal = normalize(roll * normal);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vWorld;
    ${shared}
    void main() {
      float lit = 0.55 + 0.45 * dot(normalize(vNormal), light);
      vec3 color = vec3(0.86, 0.05, 0.07) * mix(0.35, 1.15, lit);
      gl_FragColor = vec4(intoHaze(color, distance(cameraPosition, vWorld)), 1.0);
      #include <colorspace_fragment>
    }
  `,
}

// One spool of DNA, too far off to draw its thread: two pale bands on a drum.
const beadShader = {
  vertexShader: /* glsl */ `
    uniform float arrived;
    varying vec3 vAt;
    varying vec3 vNormal;
    varying vec3 vWorld;
    void main() {
      mat4 m = modelMatrix * instanceMatrix;
      vAt = position;
      vec4 world = m * vec4(position * arrived, 1.0);
      vWorld = world.xyz;
      vNormal = normalize(mat3(m) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 core;
    uniform vec3 band;
    varying vec3 vAt;
    varying vec3 vNormal;
    varying vec3 vWorld;
    ${shared}
    void main() {
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(cameraPosition - vWorld);
      float lit = 0.5 + 0.5 * dot(n, light);
      float ring = smoothstep(0.24, 0.1, abs(abs(vAt.y) - 0.3))
        * smoothstep(0.7, 0.85, length(vAt.xz));
      vec3 color = mix(core, band, ring) * mix(0.25, 1.1, lit);
      color += band * pow(1.0 - max(dot(n, eye), 0.0), 3.0) * 0.35 * lit;
      color = intoHaze(color, distance(cameraPosition, vWorld));
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
    }
  `,
}

// The body as glass: clear where it faces you, tinted at its edges.
const glassShader = {
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vWorld;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorld = world.xyz;
      vNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float opacity;
    varying vec3 vNormal;
    varying vec3 vWorld;
    ${shared}
    void main() {
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(cameraPosition - vWorld);
      float edge = pow(1.0 - abs(dot(n, eye)), 1.25);
      float lit = 0.5 + 0.5 * dot(n, light);
      vec3 color = mix(vec3(0.86, 0.47, 0.41), vec3(0.45, 0.04, 0.12), edge);
      color *= mix(0.55, 1.12, lit);
      float shine = pow(max(dot(reflect(-light, n), eye), 0.0), 26.0);
      color += shine * 0.35;
      float alpha = clamp(0.46 + 0.6 * edge + shine * 0.5, 0.0, 1.0);
      gl_FragColor = vec4(color, alpha * opacity);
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
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), "")
  scene.updateMatrixWorld(true)
  return scene
}

function meshesIn(scene: Object3D) {
  const found: { id: string; mesh: Mesh }[] = []
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return
    let node: Object3D | null = object
    while (node && !node.userData.structureId) node = node.parent
    found.push({ id: node?.userData.structureId ?? object.name, mesh: object })
  })
  return found
}

/** Joins meshes into one shape, so a whole body is a single draw. */
function join(meshes: readonly Mesh[]) {
  let points = 0
  let corners = 0
  for (const { geometry } of meshes) {
    if (!geometry.hasAttribute("normal")) geometry.computeVertexNormals()
    points += geometry.getAttribute("position").count
    corners += geometry.index?.count ?? geometry.getAttribute("position").count
  }
  const position = new Float32Array(points * 3)
  const normal = new Float32Array(points * 3)
  const index = new Uint32Array(corners)
  const v = new Vector3()
  let point = 0
  let corner = 0
  for (const { geometry, matrixWorld } of meshes) {
    const from = geometry.getAttribute("position")
    const facing = geometry.getAttribute("normal")
    const count = geometry.index?.count ?? from.count
    for (let i = 0; i < count; i++)
      index[corner++] = point + (geometry.index ? geometry.index.getX(i) : i)
    for (let i = 0; i < from.count; i++, point++) {
      v.fromBufferAttribute(from, i)
        .applyMatrix4(matrixWorld)
        .toArray(position, point * 3)
      v.fromBufferAttribute(facing, i)
        .transformDirection(matrixWorld)
        .toArray(normal, point * 3)
    }
  }
  return new BufferGeometry()
    .setAttribute("position", new BufferAttribute(position, 3))
    .setAttribute("normal", new BufferAttribute(normal, 3))
    .setIndex(new BufferAttribute(index, 1))
}

/** A ball pressed towards a box, as cells packed side by side are. */
function packedBall(detail: number) {
  const ball = new IcosahedronGeometry(1, detail)
  ball.deleteAttribute("normal")
  ball.deleteAttribute("uv")
  const geometry = mergeVertices(ball, 1e-3)
  const position = geometry.getAttribute("position")
  const press = (x: number) => Math.sign(x) * Math.abs(x) ** 0.72
  const v = new Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    v.set(press(v.x), press(v.y), press(v.z))
    position.setXYZ(i, v.x * 0.98, v.y * 0.98, v.z * 0.98)
  }
  geometry.computeVertexNormals()
  return geometry
}

type Place = { matrix: Matrix4; tint: Color; seed: number; at: Vector3 }

/** Lays out a lobule's cells in plates that run from its rim to its vein. */
function lobuleCells(column: number, row: number, rand: () => number) {
  const cells: Place[] = []
  const middle = new Vector3(column, row, 0).multiplyScalar(LOBULE)
  const seed = column + row * 1.7
  const near = new Color("#f2a9ad")
  const far = new Color("#c9608a")
  const z = new Vector3(0, 0, 1)
  for (let r = VEIN + 22; r < 590; r += CELL * 0.94) {
    const plates = platesAt(r)
    const room = (2 * Math.PI * r) / plates
    for (let plate = 0; plate < plates; plate++) {
      const at = r + (((plate * 0.618) % 1) - 0.5) * CELL * 0.9
      const angle = (plate / plates) * 2 * Math.PI + winding(at, seed)
      const x = at * Math.cos(angle)
      const y = at * Math.sin(angle)
      // Stays inside the hexagon, and clear of the vessels at its corners.
      const reach = Math.max(
        Math.abs(x),
        Math.abs(x / 2 + y * 0.866),
        Math.abs(x / 2 - y * 0.866)
      )
      if (reach > LOBULE / 2 - 13) continue
      const sixth = Math.PI / 3
      const corner = Math.floor(angle / sixth) * sixth + sixth / 2
      const rim = LOBULE / Math.sqrt(3)
      if (
        Math.hypot(x - rim * Math.cos(corner), y - rim * Math.sin(corner)) <
        TRIAD + 12
      )
        continue
      const size = 0.94 + rand() * 0.12
      const here = new Vector3(x, y, (rand() - 0.5) * 9).add(middle)
      cells.push({
        at: here,
        matrix: new Matrix4().compose(
          here,
          new Quaternion().setFromAxisAngle(z, angle + (rand() - 0.5) * 0.2),
          new Vector3(
            CELL * 0.5 * size,
            Math.min(15, room * 0.42) * size,
            CELL * 0.5 * size
          )
        ),
        tint: near
          .clone()
          .lerp(far, Math.max(0, 1 - at / 420) * 0.85 + rand() * 0.15)
          .multiplyScalar(0.9 + rand() * 0.2),
        seed: rand(),
      })
    }
  }
  return cells
}

function instances(
  geometry: BufferGeometry,
  material: Material,
  places: readonly Place[]
) {
  const mesh = new InstancedMesh(geometry, material, places.length)
  places.forEach(({ matrix }, i) => mesh.setMatrixAt(i, matrix))
  geometry.setAttribute(
    "tint",
    new InstancedBufferAttribute(
      new Float32Array(places.flatMap(({ tint }) => tint.toArray())),
      3
    )
  )
  geometry.setAttribute(
    "seed",
    new InstancedBufferAttribute(
      new Float32Array(places.map(({ seed }) => seed)),
      1
    )
  )
  mesh.frustumCulled = false
  return mesh
}

/** A tube along points, in the colour of its material. */
function tube(points: readonly Vector3[], radius: number, sides: number) {
  const position: number[] = []
  const normal: number[] = []
  const index: number[] = []
  const ahead = new Vector3()
  const side = new Vector3(0, 0, 1)
  const up = new Vector3()
  const out = new Vector3()
  points.forEach((point, i) => {
    ahead
      .subVectors(
        points[Math.min(i + 1, points.length - 1)]!,
        points[Math.max(i - 1, 0)]!
      )
      .normalize()
    // Carries the last ring's direction along, so the tube never twists.
    side.addScaledVector(ahead, -side.dot(ahead)).normalize()
    up.crossVectors(ahead, side)
    for (let k = 0; k < sides; k++) {
      const angle = (k / sides) * 2 * Math.PI
      out
        .copy(side)
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(up, Math.sin(angle))
      position.push(
        point.x + out.x * radius,
        point.y + out.y * radius,
        point.z + out.z * radius
      )
      normal.push(out.x, out.y, out.z)
      if (i === points.length - 1) continue
      const a = i * sides + k
      const b = i * sides + ((k + 1) % sides)
      index.push(a, b, a + sides, b, b + sides, a + sides)
    }
  })
  return new BufferGeometry()
    .setAttribute(
      "position",
      new BufferAttribute(new Float32Array(position), 3)
    )
    .setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3))
    .setIndex(index)
}

// DNA, in nanometres: a base pair every 0.34 along, 10.5 to a turn, 2 wide. It
// winds 1.65 times round each spool, 4.2 from the middle.
const RISE = 0.34
const TWIST = (2 * Math.PI) / 10.5
const SPOOL = 4.2
const WRAP = 1.65 * 2 * Math.PI

/** The middle of the thread as it goes from spool to spool. */
function threadPath(spools: number) {
  const rough: Vector3[] = []
  const drums: Matrix4[] = []
  for (let k = 0; k < spools; k++) {
    const flip = k % 2 ? -1 : 1
    const middle = new Vector3(
      (k - (spools - 1) / 2) * 12.5,
      flip * 12,
      Math.sin(k * 1.9) * 5
    )
    const lean = new Quaternion().setFromAxisAngle(
      new Vector3(Math.sin(k * 2.3), 1, 0).normalize(),
      0.35 + 0.25 * Math.sin(k * 1.3)
    )
    const turn = new Quaternion().setFromAxisAngle(
      new Vector3(1, 0, 0),
      flip > 0 ? 0 : Math.PI
    )
    const pose = lean.multiply(turn)
    for (let s = 0; s <= 60; s++) {
      const t = s / 60
      const angle = -Math.PI / 2 - WRAP / 2 + t * WRAP
      rough.push(
        new Vector3(
          SPOOL * Math.cos(angle),
          SPOOL * Math.sin(angle),
          (0.5 - t) * 2.6 * 1.65
        )
          .applyQuaternion(pose)
          .add(middle)
      )
    }
    // Drums stand on their side, as the thread runs round them.
    drums.push(
      new Matrix4().compose(
        middle,
        pose
          .clone()
          .multiply(
            new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2)
          ),
        new Vector3(1, 1, 1)
      )
    )
  }
  // Fills the gaps between spools with a smooth curve, then walks along the
  // whole thread in steps of one base pair.
  const path: Vector3[] = []
  rough.forEach((point, i) => {
    path.push(point)
    const next = rough[i + 1]
    if ((i + 1) % 61 || !next) return
    const span = point.distanceTo(next)
    const leave = point
      .clone()
      .sub(rough[i - 1]!)
      .setLength(span)
    const arrive = rough[i + 2]!.clone().sub(next).setLength(span)
    for (let s = 1; s < 60; s++) {
      const t = s / 60
      const t2 = t * t
      const t3 = t2 * t
      path.push(
        new Vector3()
          .addScaledVector(point, 2 * t3 - 3 * t2 + 1)
          .addScaledVector(leave, t3 - 2 * t2 + t)
          .addScaledVector(next, 3 * t2 - 2 * t3)
          .addScaledVector(arrive, t3 - t2)
      )
    }
  })
  const even: Vector3[] = [path[0]!.clone()]
  let left = RISE
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1]!.clone()
    let length = from.distanceTo(path[i]!)
    while (length >= left) {
      from.lerp(path[i]!, left / length)
      even.push(from.clone())
      length = from.distanceTo(path[i]!)
      left = RISE
    }
    left -= length
  }
  return { path: even, drums }
}

export function createZoomScene(
  canvas: HTMLCanvasElement,
  {
    shots,
    onFrame,
    onReady,
    onError,
  }: {
    shots: readonly ZoomShot[]
    /** Called each frame with the height the screen shows, in metres. */
    onFrame: (now: {
      height: number
      position: number
      background: string
    }) => void
    onReady: () => void
    onError: () => void
  }
): ZoomScene {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  })
  const scene = new Scene()
  const background = new Color()
  scene.background = background
  const fog = new Fog(background, 1, 2)
  scene.fog = fog
  const camera = new PerspectiveCamera(28, 1, 0.1, 400)
  const room = new PMREMGenerator(renderer)
  const environment = room.fromScene(new RoomEnvironment(), 0.04)
  room.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.45
  const sun = new DirectionalLight("#fff4ea", 2.4)
  scene.add(sun, sun.target, new HemisphereLight("#fff6f0", "#8a4a6a", 0.7))

  // What every shader above reads. Haze is where the fog starts and ends.
  const uniforms = {
    light: { value: new Vector3() },
    back: { value: background },
    haze: { value: new Vector2(1, 2) },
    time: { value: 0 },
  }

  const abort = new AbortController()
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const rand = random(20270102)

  // Every scale lives where it truly is, in metres from the body's middle.
  // Each frame moves and scales them so the screen is one unit high.
  const levels: { group: Group; origin: Vector3; unit: number }[] = []
  function level(unit: number, origin = new Vector3()) {
    const entry = { group: new Group(), origin, unit }
    entry.group.visible = false
    levels.push(entry)
    scene.add(entry.group)
    return entry
  }
  const targets: Record<ZoomShot["at"], Vector3> = {
    body: new Vector3(0, 0, 0),
    liver: new Vector3(-0.02, 0.28, 0.03),
    lobule: new Vector3(-0.05, 0.28, 0.09),
    cell: new Vector3(-0.05, 0.28, 0.09),
    nucleus: new Vector3(-0.05, 0.28, 0.09),
    spools: new Vector3(-0.05, 0.28, 0.09),
    dna: new Vector3(-0.05, 0.28, 0.09),
  }

  // ---- The body, with the liver inside.

  const body = level(1)
  const glass = new ShaderMaterial({
    ...glassShader,
    uniforms: { ...uniforms, opacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
  })
  // Hides the far side of the glass. Marked see-through only so that it is
  // drawn after the liver it must not hide.
  const shell = new MeshBasicMaterial({ colorWrite: false, transparent: true })
  const skin = new Group()
  body.group.add(skin)

  const liver = level(1)
  const skinOfLiver = {
    pattern: { value: 0 },
    hole: { value: 1 },
    opening: { value: new Vector3() },
    span: { value: 1 },
    settled: { value: 0 },
  }
  const liverMaterial = new MeshStandardMaterial({
    color: "#8e302c",
    roughness: 0.42,
    envMapIntensity: 1.2,
    transparent: true,
    fog: false,
  })
  // Draws the lobules on the liver's surface, in the same places the real
  // ones appear, until they are near enough to build from cells.
  liverMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, skinOfLiver)
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPlace;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;"
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vPlace;
        uniform float pattern;
        uniform float hole;
        uniform float span;
        uniform float settled;
        uniform vec3 opening;
        ${WINDING}`
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        {
          // In lobules from the one the zoom is heading for. Near in, each pixel
          // draws what lies behind it in the tissue, so the two line up.
          vec3 ray = vPlace - cameraPosition;
          vec2 p = (vPlace.xy - opening.xy
            + ray.xy / ray.z * (opening.z - vPlace.z) * settled) * span;
          vec2 s = vec2(1.0, 1.7320508);
          vec2 a = p - s * floor(p / s + 0.5);
          vec2 q = p - s * 0.5;
          vec2 b = q - s * floor(q / s + 0.5);
          vec2 h = dot(a, a) < dot(b, b) ? a : b;
          float reach = max(abs(h.x), max(abs(h.x * 0.5 + h.y * 0.8660254), abs(h.x * 0.5 - h.y * 0.8660254)));
          float blur = length(fwidth(p)) * 0.7;
          float wall = smoothstep(0.5 - 0.05 - blur, 0.5, reach);
          float r = length(h);
          float vein = 1.0 - smoothstep(0.055, 0.055 + blur + 0.02, r);
          float angle = atan(h.y, h.x) - winding(r * 1000.0, 0.0);
          float plates = 0.5 + 0.5 * cos(angle * (r < 0.24 ? 44.0 : 88.0));
          plates = mix(plates, 0.5, smoothstep(0.004, 0.02, blur));
          vec3 flesh = mix(vec3(0.62, 0.16, 0.26), vec3(0.85, 0.34, 0.38), smoothstep(0.0, 0.5, r));
          flesh *= 0.55 + 0.6 * plates;
          flesh = mix(flesh, vec3(0.22, 0.02, 0.05), vein);
          flesh = mix(flesh, vec3(0.40, 0.07, 0.10), wall * 0.8);
          float seen = pattern * (1.0 - smoothstep(0.25, 0.9, blur));
          diffuseColor.rgb = mix(diffuseColor.rgb, flesh, seen);
          diffuseColor.a *= mix(smoothstep(1.3, 1.9, length(p)), 1.0, hole);
          if (diffuseColor.a < 0.004) discard;
        }`
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        outgoingLight = mix(outgoingLight, diffuseColor.rgb * (0.55 + 0.45 * abs(normal.z)), pattern * 0.75);
        #include <opaque_fragment>`
      )
  }

  // ---- Lobules, built from liver cells. In microns.

  const tissue = level(MICRON)
  const cellUniforms = { ...uniforms, detail: { value: 0 } }
  const cellMaterial = new ShaderMaterial({
    ...cellShader,
    uniforms: { ...cellUniforms, opacity: { value: 1 } },
  })
  const hero = new Vector3()
  const cap = new ShaderMaterial({
    ...cellShader,
    uniforms: { ...cellUniforms, opacity: { value: 1 } },
    transparent: true,
  })
  let capMesh: InstancedMesh
  {
    const centre: Place[] = []
    const around: Place[] = []
    for (let row = -2; row <= 2; row++)
      for (let column = -3; column <= 3; column++) {
        const x = column + (row % 2 ? 0.5 : 0)
        const y = row * 0.8660254
        const away = Math.hypot(x, y)
        if (away > 2.1) continue
        ;(away < 1.1 ? centre : around).push(...lobuleCells(x, y, rand))
      }
    // The cell the zoom goes into.
    const spot = new Vector3(215, -150, 0)
    const chosen = centre.reduce((best, cell) =>
      cell.at.distanceTo(spot) < best.at.distanceTo(spot) ? cell : best
    )
    chosen.at.z = 3
    chosen.matrix.setPosition(chosen.at)
    hero.copy(chosen.at)
    const close = centre.filter(({ at }) => at.distanceTo(hero) < 130)
    tissue.group.add(
      instances(
        packedBall(5),
        cellMaterial,
        close.filter((cell) => cell !== chosen)
      ),
      instances(
        packedBall(1),
        cellMaterial,
        centre.filter((cell) => !close.includes(cell))
      ),
      instances(packedBall(0), cellMaterial, around)
    )
    capMesh = instances(packedBall(8), cap, [chosen])
    capMesh.renderOrder = 2
    tissue.group.add(capMesh)

    // The dark between the plates is blood.
    const floor = new Mesh(
      new CircleGeometry(2700, 48),
      new MeshBasicMaterial({ color: "#3a0712" })
    )
    floor.position.z = -16
    tissue.group.add(floor)

    // A portal vein, an artery and a bile duct at each corner.
    const vessel = (
      x: number,
      y: number,
      radius: number,
      color: string,
      inside: string
    ) => {
      const wall = new Mesh(
        new CylinderGeometry(radius, radius, 34, 40, 1, true),
        new MeshStandardMaterial({ color, roughness: 0.5, side: 2 })
      )
      wall.rotation.x = Math.PI / 2
      wall.position.set(x, y, 0)
      const rim = new Mesh(
        new CylinderGeometry(radius, radius * 0.78, 3, 40, 1, true),
        new MeshStandardMaterial({ color, roughness: 0.4, side: 2 })
      )
      rim.rotation.x = Math.PI / 2
      rim.position.set(x, y, 15.5)
      const lumen = new Mesh(
        new CircleGeometry(radius * 0.98, 40),
        new MeshBasicMaterial({ color: inside })
      )
      lumen.position.set(x, y, -13)
      tissue.group.add(wall, rim, lumen)
    }
    const corners = new Map<string, [number, number]>()
    for (let row = -1; row <= 1; row++)
      for (let column = -1; column <= 1; column++) {
        const x = (column + (row % 2 ? 0.5 : 0)) * LOBULE
        const y = row * 0.8660254 * LOBULE
        if (Math.hypot(x, y) > 1100) continue
        vessel(x, y, VEIN, "#d98fa0", "#1d0410")
        for (let k = 0; k < 6; k++) {
          const angle = ((k + 0.5) * Math.PI) / 3
          const cx = x + (LOBULE / Math.sqrt(3)) * Math.cos(angle)
          const cy = y + (LOBULE / Math.sqrt(3)) * Math.sin(angle)
          corners.set(`${Math.round(cx / 9)},${Math.round(cy / 9)}`, [cx, cy])
        }
      }
    for (const [x, y] of corners.values()) {
      const pad = new Mesh(
        new CylinderGeometry(TRIAD, TRIAD, 18, 40),
        new MeshStandardMaterial({ color: "#e9c3c4", roughness: 0.8 })
      )
      pad.rotation.x = Math.PI / 2
      pad.position.set(x, y, -4)
      tissue.group.add(pad)
      vessel(x - 14, y + 12, 34, "#8d8fe0", "#1a1446")
      vessel(x + 34, y - 14, 14, "#ef4a45", "#5e0508")
      vessel(x - 8, y - 38, 14, "#8fbf6a", "#26401a")
    }
  }

  const blood = new ShaderMaterial({
    ...bloodShader,
    uniforms: { ...uniforms, open: { value: new Vector2(hero.x, hero.y) } },
  })
  let bloodMesh: InstancedMesh
  {
    // A disc, dimpled in the middle.
    const disc = new SphereGeometry(1, 16, 12)
    const shape = disc.getAttribute("position")
    for (let i = 0; i < shape.count; i++) {
      const r2 = shape.getX(i) ** 2 + shape.getY(i) ** 2
      shape.setZ(i, shape.getZ(i) * (0.45 + 0.75 * r2))
    }
    disc.computeVertexNormals()
    const lanes: number[] = []
    for (let row = -1; row <= 1; row++)
      for (let column = -1; column <= 1; column++) {
        const x = column + (row % 2 ? 0.5 : 0)
        const y = row * 0.8660254
        if (Math.hypot(x, y) > 1.1) continue
        const count = x || y ? 420 : 900
        for (let i = 0; i < count; i++)
          lanes.push(x, y, Math.floor(rand() * 88), rand())
      }
    disc.setAttribute(
      "lane",
      new InstancedBufferAttribute(new Float32Array(lanes), 4)
    )
    bloodMesh = new InstancedMesh(disc, blood, lanes.length / 4)
    bloodMesh.frustumCulled = false
    tissue.group.add(bloodMesh)
  }

  // ---- One cell, cut open. The model is about six units across.

  const cell = level((CELL / 6.1) * MICRON)
  const cellMaterials: MeshStandardMaterial[] = []
  const shade = new Color()

  // ---- The thread inside its nucleus. In nanometres.

  const thread = level(NANO)
  const dnaSpot = new Vector3()
  const arrived = { value: 0 }
  const crowds: { mesh: InstancedMesh; away: number[] }[] = []
  {
    const { path, drums } = threadPath(12)
    const solid = (color: string, roughness = 0.35) =>
      new MeshStandardMaterial({ color, roughness })
    // Follows the thread, carrying a direction along to wind the helix on.
    const ahead = new Vector3()
    const side = new Vector3(0, 0, 1)
    const up = new Vector3()
    const strands: [Vector3[], Vector3[]] = [[], []]
    const rungs: { matrix: Matrix4; color: Color }[] = []
    const colors = ["#ff8fa3", "#7fd8ff", "#ffd479", "#b79bff"].map(
      (color) => new Color(color)
    )
    const pairs = [
      [0, 1],
      [1, 0],
      [2, 3],
      [3, 2],
    ] as const
    const y = new Vector3(0, 1, 0)
    const out = new Vector3()
    path.forEach((point, i) => {
      ahead
        .subVectors(
          path[Math.min(i + 1, path.length - 1)]!,
          path[Math.max(i - 1, 0)]!
        )
        .normalize()
      side.addScaledVector(ahead, -side.dot(ahead)).normalize()
      up.crossVectors(ahead, side)
      const ends = [0, 1].map((strand) => {
        // The strands sit closer on one side, which leaves the two grooves.
        const angle = i * TWIST + strand * 2.45
        return out
          .copy(side)
          .multiplyScalar(Math.cos(angle))
          .addScaledVector(up, Math.sin(angle))
          .clone()
      }) as [Vector3, Vector3]
      ends.forEach((end, strand) =>
        strands[strand]!.push(point.clone().addScaledVector(end, 0.92))
      )
      const pair = pairs[Math.floor(rand() * 4)]!
      const a = point.clone().addScaledVector(ends[0], 0.86)
      const b = point.clone().addScaledVector(ends[1], 0.86)
      const middle = a.clone().lerp(b, 0.5)
      ;[a, b].forEach((end, half) => {
        const span = middle.clone().sub(end)
        rungs.push({
          matrix: new Matrix4().compose(
            end.clone().lerp(middle, 0.5),
            new Quaternion().setFromUnitVectors(y, span.clone().normalize()),
            new Vector3(0.1, span.length() * 0.97, 0.1)
          ),
          color: colors[pair[half]!]!,
        })
      })
    })
    // Rounds the strands off between base pairs.
    const smooth = (points: Vector3[]) =>
      points.flatMap((point, i) => {
        const a = points[Math.max(0, i - 1)]!
        const c = points[Math.min(points.length - 1, i + 1)]!
        const d = points[Math.min(points.length - 1, i + 2)]!
        return [
          point,
          new Vector3()
            .addScaledVector(a, -0.0625)
            .addScaledVector(point, 0.5625)
            .addScaledVector(c, 0.5625)
            .addScaledVector(d, -0.0625),
        ]
      })
    thread.group.add(
      new Mesh(tube(smooth(strands[0]), 0.17, 8), solid("#fff1e4")),
      new Mesh(tube(smooth(strands[1]), 0.17, 8), solid("#ffb9cf"))
    )
    const rungMesh = new InstancedMesh(
      new CylinderGeometry(1, 1, 1, 8),
      solid("#ffffff", 0.4),
      rungs.length
    )
    rungs.forEach(({ matrix, color }, i) => {
      rungMesh.setMatrixAt(i, matrix)
      rungMesh.setColorAt(i, color)
    })
    rungMesh.frustumCulled = false
    thread.group.add(rungMesh)

    // Each spool is eight proteins, in four kinds.
    const proteins = ["#7a4fd0", "#9a63e0", "#5b46c9", "#b678e6"].map((color) =>
      solid(color, 0.5)
    )
    const lump = new SphereGeometry(1, 24, 16)
    for (const drum of drums)
      for (let i = 0; i < 8; i++) {
        const mesh = new Mesh(lump, proteins[i % 4])
        const angle = ((i % 4) / 4) * 2 * Math.PI + (i > 3 ? 0.6 : 0)
        mesh.position
          .set(
            1.55 * Math.cos(angle),
            i > 3 ? 1.15 : -1.15,
            1.55 * Math.sin(angle)
          )
          .applyMatrix4(drum)
        mesh.scale.setScalar(1.75)
        thread.group.add(mesh)
      }

    // Ends on the straight run between the two middle spools.
    const a = drums[5]!
    const b = drums[6]!
    dnaSpot
      .setFromMatrixPosition(a)
      .lerp(new Vector3().setFromMatrixPosition(b), 0.5)
    dnaSpot.copy(
      path.reduce((best, point) =>
        point.distanceTo(dnaSpot) < best.distanceTo(dnaSpot) ? point : best
      )
    )

    // The rest of the thread, wandering off into the nucleus.
    const beads: Matrix4[] = []
    const links: Matrix4[] = []
    // Fills a length of the strand it is part of, which lies along x here.
    const length = 640
    const girth = 165
    const home = new Vector3()
    // Leaves the near spools in the open, seen from the front.
    const clear = ({ x, y: height, z }: Vector3) =>
      z > -34 && Math.hypot(x / 1.9, height) < 62 + Math.max(0, z) * 0.5
    while (beads.length < 6500) {
      const angle = rand() * 2 * Math.PI
      const out = girth * Math.sqrt(rand())
      let at = new Vector3(
        (rand() * 2 - 1) * length,
        out * Math.cos(angle),
        out * Math.sin(angle)
      )
      const way = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5)
      for (let i = 0; i < 60; i++) {
        // Turns back at the edge of the strand.
        home.set(Math.abs(at.x) > length ? -at.x / length : 0, 0, 0)
        if (Math.hypot(at.y, at.z) > girth)
          home.setY(-at.y / girth).setZ(-at.z / girth)
        way
          .normalize()
          .multiplyScalar(0.9)
          .add(new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5))
          .add(home)
          .normalize()
        const next = at.clone().addScaledVector(way, 15)
        if (!clear(next)) {
          beads.push(
            new Matrix4().compose(
              next,
              new Quaternion().setFromUnitVectors(
                y,
                new Vector3(
                  rand() - 0.5,
                  rand() - 0.5,
                  rand() - 0.5
                ).normalize()
              ),
              new Vector3(5.4, 5.4, 5.4)
            )
          )
          if (!clear(at))
            links.push(
              new Matrix4().compose(
                at.clone().lerp(next, 0.5),
                new Quaternion().setFromUnitVectors(y, way),
                new Vector3(1, 15, 1)
              )
            )
        }
        at = next
      }
    }
    const beadMaterial = (core: string, band: string) =>
      new ShaderMaterial({
        ...beadShader,
        uniforms: {
          ...uniforms,
          core: { value: new Color(core) },
          band: { value: new Color(band) },
          arrived,
        },
      })
    const drum = new IcosahedronGeometry(1, 2)
    drum.scale(1, 0.62, 1)
    for (const [geometry, places, material] of [
      [drum, beads, beadMaterial("#6a3fc0", "#f3b3d4")],
      [
        new CylinderGeometry(1, 1, 1, 6, 1, true),
        links,
        beadMaterial("#e59cc8", "#e59cc8"),
      ],
    ] as const) {
      const mesh = new InstancedMesh(geometry, material, places.length)
      // Nearest the end of the zoom first, so the far ones can be left out.
      const away = (matrix: Matrix4) =>
        new Vector3().setFromMatrixPosition(matrix).distanceTo(dnaSpot)
      places.sort((a, b) => away(a) - away(b))
      places.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
      crowds.push({ mesh, away: places.map(away) })
      mesh.frustumCulled = false
      thread.group.add(mesh)
    }
  }

  // ---- Loading.

  // Whether something has arrived or been resized since the last frame.
  let changed = true

  const metres = (part: keyof typeof placed) => {
    const { scale, at } = placed[part]
    const origin = placed.muscles.at
    return new Matrix4()
      .makeTranslation(
        (at[0] - origin[0]) / 1000,
        (at[2] - origin[2]) / 1000,
        -(at[1] - origin[1]) / 1000
      )
      .scale(new Vector3().setScalar(0.001 / scale))
  }

  async function addBody() {
    const group = await load(musclesModel.src, abort.signal)
    if (abort.signal.aborted) return
    const geometry = join(meshesIn(group).map(({ mesh }) => mesh))
    geometry.applyMatrix4(metres("muscles"))
    const front = new Mesh(geometry, shell)
    front.renderOrder = 3
    const surface = new Mesh(geometry, glass)
    surface.renderOrder = 4
    skin.add(front, surface)
    changed = true
  }

  async function addLiver() {
    const group = await load(liverModel.src, abort.signal)
    if (abort.signal.aborted) return
    const geometry = join(
      meshesIn(group)
        .filter(({ id }) => id === "liver")
        .map(({ mesh }) => mesh)
    )
    geometry.applyMatrix4(metres("liver"))
    geometry.computeBoundingBox()
    geometry.boundingBox!.getCenter(targets.liver)
    const mesh = new Mesh(geometry, liverMaterial)
    mesh.renderOrder = 1
    liver.group.add(mesh)
    changed = true

    // Goes in high on the front, where the liver is smooth and faces ahead.
    const ray = new Raycaster(
      targets.liver.clone().add(new Vector3(-0.01, 0.025, 1)),
      new Vector3(0, 0, -1)
    )
    const entry = ray.intersectObject(new Mesh(geometry), false)[0]?.point
    // Below the surface, which curves away from the flat tissue.
    const under = (entry ?? targets.liver).clone()
    under.z -= 6e-4
    tissue.origin.copy(under)
    targets.lobule.copy(under)
    cell.origin.copy(hero).multiplyScalar(MICRON).add(under)
    targets.cell.copy(cell.origin)
    targets.nucleus.copy(cell.origin)
    targets.nucleus.y += 0.1 * cell.unit
    const inside = new Vector3(0.1, 0.1, 0.55).multiplyScalar(cell.unit)
    placeThread(inside)
  }

  function placeThread(inside: Vector3) {
    thread.origin.copy(cell.origin).add(inside)
    targets.spools.copy(thread.origin)
    targets.dna.copy(dnaSpot).multiplyScalar(NANO).add(thread.origin)
  }

  const turned = new Matrix4().makeRotationY(-Math.PI / 4)
  async function addCell() {
    const group = await load(cellModel.src, abort.signal)
    if (abort.signal.aborted) return
    const colors = new Map<string, string>(
      cellModel.structures.map(({ id, color }) => [id, color])
    )
    // The open quarter of the model turns to face the front.
    group.applyMatrix4(turned)
    group.updateMatrixWorld(true)
    const inNucleus: Mesh[] = []
    // Whole, where the model's own is sliced by the cut.
    const core = new IcosahedronGeometry(0.34, 12)
    const lumps = core.getAttribute("position")
    const v = new Vector3()
    for (let i = 0; i < lumps.count; i++) {
      v.fromBufferAttribute(lumps, i)
      v.multiplyScalar(
        1 +
          0.07 * Math.sin(v.x * 17) * Math.sin(v.y * 15 + 1) +
          0.05 * Math.sin(v.z * 21 + v.y * 9)
      )
      lumps.setXYZ(i, v.x, v.y, v.z)
    }
    core.deleteAttribute("normal")
    core.deleteAttribute("uv")
    const nucleolus = mergeVertices(core, 1e-4)
    nucleolus.computeVertexNormals()
    for (const { id, mesh } of meshesIn(group)) {
      const material = new MeshStandardMaterial({
        color: id === "ribosomes" ? "#a8577c" : colors.get(id),
        roughness: 0.6,
        envMapIntensity: 0.7,
        side: 2,
      })
      material.userData.color = material.color.clone()
      cellMaterials.push(material)
      mesh.material = material
      if (id === "nucleolus") {
        mesh.geometry.dispose()
        mesh.geometry = nucleolus.translate(-0.42, 0.42, 0.18)
      }
      // Liver cells are packed side by side, with none to spare on top.
      if (id === "microvilli") mesh.visible = false
      if (["nuclear-envelope", "nucleolus", "chromatin"].includes(id))
        inNucleus.push(mesh)
      mesh.userData.id = id
    }
    cell.group.add(group)
    changed = true

    // Goes into the strand of chromatin nearest the middle of the view.
    const shot = shots.find(({ at }) => at === "nucleus")
    const from = direction(shot?.turn ?? 0, shot?.tilt ?? 0, new Vector3())
    const ray = new Raycaster()
    const best = { off: Infinity, at: new Vector3(0.1, 0.1, 0.55) }
    cell.group.updateMatrixWorld(true)
    const inverse = cell.group.matrixWorld.clone().invert()
    for (let x = -0.6; x <= 0.6; x += 0.1)
      for (let y = -0.6; y <= 0.6; y += 0.1) {
        const off = Math.hypot(x, y)
        if (off >= best.off) continue
        ray.set(
          new Vector3(x, 0.1 + y, 0)
            .addScaledVector(from, 5)
            .applyMatrix4(cell.group.matrixWorld),
          from.clone().negate()
        )
        const [hit] = ray.intersectObjects(inNucleus, false)
        if (hit?.object.userData.id !== "chromatin") continue
        best.off = off
        best.at.copy(hit.point).applyMatrix4(inverse)
      }
    best.at.multiplyScalar(cell.unit).addScaledVector(from, -4e-8)
    placeThread(best.at)
  }

  Promise.all([addBody(), addLiver()])
    .then(async () => {
      if (abort.signal.aborted) return
      onReady()
      await addCell()
    })
    .catch(() => {
      if (!abort.signal.aborted) onError()
    })

  // ---- The camera.

  let aim = 0
  let position = 0
  let width = 0
  let height = 0
  let flight: {
    from: number
    to: number
    t: number
    seconds: number
    done: () => void
  } | null = null

  function direction(turn: number, tilt: number, into: Vector3) {
    const a = (turn * Math.PI) / 180
    const b = (tilt * Math.PI) / 180
    return into.set(
      Math.sin(a) * Math.cos(b),
      Math.sin(b),
      Math.cos(a) * Math.cos(b)
    )
  }

  const heightOf = (shot: ZoomShot) =>
    width < height
      ? Math.max(shot.height, shot.width / (width / height))
      : shot.height

  const focus = new Vector3()
  const from = new Vector3()
  const right = new Vector3()
  function frameShot() {
    const last = shots.length - 1
    const a = shots[Math.min(last, Math.floor(position))]!
    const b = shots[Math.min(last, Math.floor(position) + 1)]!
    const t = position % 1
    const mix = (x: number, y: number) => x + (y - x) * ease(t)
    const start = heightOf(a)
    const size = Math.exp(mix(Math.log(start), Math.log(heightOf(b))))
    // Keeps the next target gliding to the middle of the screen at an even
    // pace, however fast everything around it grows.
    focus
      .subVectors(targets[a.at], targets[b.at])
      .multiplyScalar((size / start) * (1 - ease(Math.min(1, t * 1.15))))
      .add(targets[b.at])

    const time = uniforms.time.value
    const sway = still.matches ? 0 : Math.sin(time * 0.3) * 5
    direction(mix(a.turn, b.turn) + sway, mix(a.tilt, b.tilt), from)
    const distance = 0.5 / Math.tan((camera.fov * Math.PI) / 360)
    camera.position.copy(from).multiplyScalar(distance)
    camera.up.set(0, 1, 0)
    camera.lookAt(0, 0, 0)
    camera.rotateZ((mix(a.roll ?? 0, b.roll ?? 0) * Math.PI) / 180)
    const tall = width < height
    const shift = tall ? 0 : mix(a.shift, b.shift)
    const lift = tall ? mix(a.lift ?? 0.15, b.lift ?? 0.15) : 0
    camera.setViewOffset(
      width,
      height,
      -shift * width,
      lift * height,
      width,
      height
    )
    camera.updateMatrixWorld()

    // Light comes over the viewer's left shoulder at every scale.
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    uniforms.light.value
      .setFromMatrixColumn(camera.matrixWorld, 1)
      .multiplyScalar(0.62)
      .addScaledVector(right, -0.55)
      .addScaledVector(from, 0.6)
      .normalize()
    sun.position.copy(uniforms.light.value).multiplyScalar(5)

    for (const { group, origin, unit } of levels) {
      group.position.subVectors(origin, focus).divideScalar(size)
      group.scale.setScalar(unit / size)
    }
    dress(size, distance)
    return size
  }

  /** Shows what belongs at this scale, and fades what is being passed. */
  function dress(size: number, distance: number) {
    const log = Math.log(size)
    const next = depths.findIndex(({ at }) => at <= log)
    const upper = depths[Math.max(0, (next < 0 ? depths.length : next) - 1)]!
    const lower = depths[next < 0 ? depths.length - 1 : next]!
    background.lerpColors(
      upper.color,
      lower.color,
      upper === lower ? 0 : (upper.at - log) / (upper.at - lower.at)
    )
    // Deep in, distance dissolves into the colour of the place.
    const deep = 1 - fade(size, 1e-3, 1e-2)
    fog.color.copy(background)
    fog.near = distance * (1.05 - 0.02 * deep)
    const murk = fade(size, 6e-7, 2e-6) * (1 - fade(size, 3e-6, 1e-5))
    fog.far = distance * (30 - 27.9 * deep - 0.65 * murk)
    uniforms.haze.value.set(fog.near, fog.far)

    const glassy = fade(size, 0.56, 1.3)
    body.group.visible = glassy > 0.01
    glass.uniforms.opacity!.value = glassy

    const covered = fade(size, 1.9e-3, 9e-3)
    liver.group.visible = size > 1.4e-3
    skinOfLiver.pattern.value = 1 - fade(size, 0.012, 0.12)
    skinOfLiver.hole.value = covered
    skinOfLiver.settled.value = 1 - fade(size, 0.012, 0.05)
    skinOfLiver.span.value = size / (LOBULE * MICRON)
    const { opening } = skinOfLiver
    opening.value.copy(tissue.origin).sub(focus).divideScalar(size)

    tissue.group.visible = size < 9.5e-3 && size > 9e-6
    cellUniforms.detail.value = 1 - fade(size, 1e-4, 6e-4)
    const lid = fade(size, 5.2e-5, 1.5e-4)
    cap.uniforms.opacity!.value = lid
    capMesh.visible = lid > 0.001
    // Fits under the lid, then fills out as it clears.
    cell.group.scale.multiplyScalar(1 - 0.2 * lid)
    bloodMesh.visible = size > 1.6e-5

    const solid = fade(size, 5e-7, 1.5e-6)
    cell.group.visible = size < 1.6e-4 && solid > 0.001
    for (const material of cellMaterials) {
      material.transparent = solid < 1
      material.opacity = solid
      // Dims on the way into the nucleus, as the place around it does.
      material.color
        .copy(material.userData.color)
        .multiply(shade.setScalar(0.5 + 0.5 * fade(size, 1.1e-6, 9e-6)))
    }
    thread.group.visible = size < 1.4e-6
    // Past this the haze has swallowed them.
    const seen = (size / NANO) * 5 + 12
    for (const { mesh, away } of crowds) {
      const count = away.findIndex((distance) => distance > seen)
      mesh.count = count < 0 ? away.length : count
    }
    arrived.value = 1 - fade(size, 7e-7, 1.4e-6)
  }

  // Draws fewer pixels on a device that can't keep up.
  let ratio = 0
  let slowFrames = 0
  function resize() {
    changed = true
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
  }

  let drawn = -1
  let last = performance.now()
  let frame = 0
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!width) return
    slowFrames = dt > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames > 40 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.375)
      slowFrames = 0
      resize()
    }
    if (!still.matches) uniforms.time.value += dt
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.seconds)
      position =
        flight.from +
        (flight.to - flight.from) * ease(ease(flight.t) * 0.5 + flight.t * 0.5)
      if (flight.t === 1) {
        aim = flight.to
        flight.done()
        flight = null
      }
    } else if (still.matches) position = Math.round(aim)
    else {
      position += (aim - position) * (1 - Math.exp(-dt * 6))
      if (Math.abs(aim - position) < 1e-4) position = aim
    }
    // With reduced motion nothing moves between stops, so there is no need to
    // draw the same picture again.
    if (still.matches && !changed && position === drawn) return
    changed = false
    drawn = position
    const size = frameShot()
    renderer.render(scene, camera)
    onFrame({
      height: size,
      position,
      background: `#${background.getHexString()}`,
    })
  }

  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    ratio ||= Math.min(devicePixelRatio, 2)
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
    setShot: (next) => (aim = Math.max(0, Math.min(shots.length - 1, next))),
    fly: (to, seconds) =>
      new Promise((done) => {
        flight = { from: position, to, t: 0, seconds, done }
      }),
    dispose() {
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        for (const material of [object.material].flat()) material.dispose()
      })
      environment.dispose()
      renderer.dispose()
    },
  }
}
