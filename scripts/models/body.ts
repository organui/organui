// Builds the whole body the take-apart template opens, from the organ models
// this registry already points at:
//   cd scripts/models && bun install && bun body.ts
// Every model was cut from the same BodyParts3D body, so the centres and scales
// recorded below put each one back where it came from. Structures are merged or
// split into the pieces that come apart, simplified for phones, and given the
// shading they need in their vertices, so the page loads one small file.
//
// Each node is one piece. Its extras hold `label`, `kind` (muscle, bone or
// organ) and `side` (left, right or none). COLOR_0 holds the sRGB colour and,
// in alpha, how open the surface is with the piece on its own. _SHELTER holds
// how open it is with the whole body around it.
import { createHash } from "node:crypto"
import { Document, NodeIO } from "@gltf-transform/core"
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions"
import { meshopt } from "@gltf-transform/functions"
import {
  MeshoptDecoder,
  MeshoptEncoder,
  MeshoptSimplifier,
} from "meshoptimizer"
import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three"
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js"
import type { Surface } from "./body.shade"
import type { OrganModel } from "../../packages/registry/registry/base-nova/organ-viewer/organ-viewer"

// Millimetres in the source body, and display units per millimetre, from each
// explorer's public/models/manifest.json.
const sources = {
  muscles: { at: [-0.657, -97.0113, 816.8722], scale: 0.004 },
  skeleton: { at: [-0.668, -109.7467, 817.0245], scale: 0.0025 },
  brain: { at: [-0.5235, -79.6739, 1547.48], scale: 0.02 },
  eye: { at: [-25.8058, -137.0365, 1520.86], scale: 0.1 },
  thyroid: { at: [-2.6752, -103.183, 1362.975], scale: 0.025 },
  heart: { at: [21.5438, -113.2249, 1245.64], scale: 0.02 },
  lungs: { at: [-0.137, -106.1343, 1255.975], scale: 0.018 },
  liver: { at: [-10.3486, -122.8709, 1101.36], scale: 0.02 },
  stomach: { at: [26.1783, -121.8745, 1126.71], scale: 0.02 },
  intestines: { at: [-4.6505, -104.1059, 917.2185], scale: 0.012 },
  kidneys: { at: [1.4038, -89.9492, 950.8215], scale: 0.025 },
  bladder: { at: [-0.665, -81.7394, 822.937], scale: 0.02 },
} as const
type Source = keyof typeof sources

const sums: Record<Source, string> = await Bun.file(
  new URL("body.inputs.json", import.meta.url)
).json()

// The middle of the body, which becomes the origin.
const middle = [-0.668, -109.7467, 817.0245] as const

type Kind = "muscle" | "bone" | "organ"
type Side = "left" | "right" | null
type Shape = { positions: number[]; indices: number[]; colors: number[] }
type Piece = Shape & { label: string; kind: Kind; side: Side }

const root = new URL("../../", import.meta.url)
const cache = new URL("node_modules/.cache/organ-models/", root)
const models = new URL("apps/web/public/models/", root)
await Promise.all([
  MeshoptDecoder.ready,
  MeshoptEncoder.ready,
  MeshoptSimplifier.ready,
])
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  })
const sha = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex")

const rgb = (hex: string) => {
  const color = new Color(hex).convertLinearToSRGB()
  return [color.r, color.g, color.b] as const
}

type Loaded = {
  model: OrganModel
  shapes: Map<string, { positions: number[]; indices: number[] }>
}

/** Every structure of an organ model, in metres from the middle of the body. */
async function read(name: Source): Promise<Loaded> {
  const item = await import(
    new URL(`packages/registry/registry/base-nova/${name}/${name}.tsx`, root)
      .href
  )
  const model = Object.values(item).find(
    (value) => typeof value === "object"
  ) as OrganModel
  const file = Bun.file(new URL(`body-${sums[name]}.glb`, cache))
  let bytes: Uint8Array
  if (await file.exists()) bytes = new Uint8Array(await file.arrayBuffer())
  else {
    const response = await fetch(model.src)
    if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`)
    bytes = new Uint8Array(await response.arrayBuffer())
  }
  if (sha(bytes) !== sums[name])
    throw new Error(
      `${name} changed (${sha(bytes)}); check it, then update body.inputs.json`
    )
  await Bun.write(file, bytes)
  const { at, scale } = sources[name]
  const shapes: Loaded["shapes"] = new Map()
  for (const node of (await io.readBinary(bytes)).getRoot().listNodes()) {
    const mesh = node.getMesh()
    if (!mesh) continue
    const matrix = node.getWorldMatrix()
    const positions: number[] = []
    const indices: number[] = []
    for (const primitive of mesh.listPrimitives()) {
      const base = positions.length / 3
      const position = primitive.getAttribute("POSITION")!
      const p = [0, 0, 0]
      for (let i = 0; i < position.getCount(); i++) {
        position.getElement(i, p)
        const [x, y, z] = [0, 1, 2].map(
          (row) =>
            (matrix[row]! * p[0]! +
              matrix[row + 4]! * p[1]! +
              matrix[row + 8]! * p[2]! +
              matrix[row + 12]!) /
            scale
        ) as [number, number, number]
        positions.push(
          (x + at[0] - middle[0]) / 1000,
          (y + at[2] - middle[2]) / 1000,
          (z - at[1] + middle[1]) / 1000
        )
      }
      for (const index of primitive.getIndices()!.getArray()!)
        indices.push(base + index)
    }
    const id = String(node.getExtras().structureId ?? node.getName())
    shapes.set(id, weld(positions, indices))
  }
  return { model, shapes }
}

function weld(positions: number[], indices: number[]) {
  const geometry = mergeVertices(
    new BufferGeometry()
      .setAttribute(
        "position",
        new BufferAttribute(new Float32Array(positions), 3)
      )
      .setIndex(indices),
    1e-5
  )
  const index = geometry.index!.array
  const kept: number[] = []
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i]!, index[i + 1]!, index[i + 2]!]
    if (a !== b && b !== c && a !== c) kept.push(a, b, c)
  }
  return {
    positions: Array.from(geometry.getAttribute("position").array),
    indices: kept,
  }
}

/** Keeps only the listed triangles and the vertices they use. */
function compact(positions: ArrayLike<number>, indices: ArrayLike<number>) {
  const remap = new Map<number, number>()
  const used: number[] = []
  const next = Array.from(indices, (vertex) => {
    let id = remap.get(vertex)
    if (id === undefined) {
      remap.set(vertex, (id = remap.size))
      for (let k = 0; k < 3; k++) used.push(positions[vertex * 3 + k]!)
    }
    return id
  })
  return { positions: used, indices: next }
}

/**
 * Simplifies as far as an error in millimetres allows, and no further than a
 * share of the triangles.
 */
function simplify(
  shape: { positions: number[]; indices: number[] },
  error: number,
  share: number
) {
  const [kept] = MeshoptSimplifier.simplify(
    new Uint32Array(shape.indices),
    new Float32Array(shape.positions),
    3,
    Math.ceil((shape.indices.length * share) / 3) * 3,
    error / 1000,
    ["ErrorAbsolute"]
  )
  return compact(shape.positions, kept)
}

/** Splits a structure drawn on both sides of the body into its two sides. */
function sides(shape: { positions: number[]; indices: number[] }) {
  const { positions, indices } = shape
  const parent = Array.from({ length: positions.length / 3 }, (_, i) => i)
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]!]!
    return i
  }
  for (let i = 0; i < indices.length; i += 3) {
    parent[find(indices[i]!)] = find(indices[i + 1]!)
    parent[find(indices[i + 2]!)] = find(indices[i + 1]!)
  }
  const islands = new Map<number, { min: number; max: number }>()
  parent.forEach((_, i) => {
    const island = find(i)
    const x = positions[i * 3]!
    const range = islands.get(island) ?? { min: Infinity, max: -Infinity }
    islands.set(island, {
      min: Math.min(range.min, x),
      max: Math.max(range.max, x),
    })
  })
  // A piece that reaches well past the middle on both sides is one piece.
  const crosses = [...islands.values()].some(
    ({ min, max }) => Math.min(-min, max) > 0.25 * Math.max(-min, max)
  )
  const left: number[] = []
  const right: number[] = []
  for (let i = 0; i < indices.length; i += 3) {
    const { min, max } = islands.get(find(indices[i]!))!
    ;(min + max > 0 ? left : right).push(...indices.slice(i, i + 3))
  }
  if (crosses || !left.length || !right.length)
    return [{ side: null, ...shape }] as const
  return [
    { side: "left" as const, ...compact(positions, left) },
    { side: "right" as const, ...compact(positions, right) },
  ] as const
}

/** The longest direction of a cloud of points, by power iteration. */
function longAxis(positions: number[]) {
  const count = positions.length / 3
  const mean = new Vector3()
  for (let i = 0; i < count; i++)
    mean.add(new Vector3().fromArray(positions, i * 3))
  mean.divideScalar(count)
  const axis = new Vector3(0.1, 1, 0.1).normalize()
  for (let step = 0; step < 24; step++) {
    const next = new Vector3()
    for (let i = 0; i < count; i++) {
      const p = new Vector3().fromArray(positions, i * 3).sub(mean)
      next.addScaledVector(p, p.dot(axis))
    }
    axis.copy(next.normalize())
  }
  return { mean, axis }
}

const meat = rgb("#a8352f")
const tendon = rgb("#e6d3b4")

/**
 * Reddish flesh that pales into tendon where a long muscle narrows at its
 * ends, which is where tendon is.
 */
function paintMuscle(positions: number[], label: string) {
  const count = positions.length / 3
  const colors: number[] = []
  // A little variety, so neighbours read apart.
  const hash = createHash("md5").update(label).digest()
  const shade = 0.9 + (hash[0]! / 255) * 0.2
  const warm = (hash[1]! / 255 - 0.5) * 0.05
  if (/linea alba|aponeurosis/i.test(label)) {
    for (let i = 0; i < count; i++) colors.push(...tendon)
    return colors
  }
  const { mean, axis } = longAxis(positions)
  const u = axis
    .clone()
    .cross(new Vector3(0.3, 0.2, 1))
    .normalize()
  const v = axis.clone().cross(u)
  const BINS = 24
  let low = Infinity
  let high = -Infinity
  const local = Array.from({ length: count }, (_, i) => {
    const p = new Vector3().fromArray(positions, i * 3).sub(mean)
    const along = p.dot(axis)
    low = Math.min(low, along)
    high = Math.max(high, along)
    return [along, p.dot(u), p.dot(v)] as const
  })
  const boxes = Array.from({ length: BINS }, () => [
    Infinity,
    -Infinity,
    Infinity,
    -Infinity,
  ])
  const place = (along: number) => ((along - low) / (high - low)) * BINS - 0.5
  for (const [along, a, b] of local) {
    const box =
      boxes[Math.max(0, Math.min(BINS - 1, Math.round(place(along))))]!
    box[0] = Math.min(box[0]!, a)
    box[1] = Math.max(box[1]!, a)
    box[2] = Math.min(box[2]!, b)
    box[3] = Math.max(box[3]!, b)
  }
  const girth = boxes.map(([a, b, c, d]) =>
    Number.isFinite(a!) ? Math.hypot(b! - a!, d! - c!) : 0
  )
  const widest = Math.max(...girth)
  const slender = Math.min(1, Math.max(0, (high - low) / widest - 2.2))
  for (const [along] of local) {
    const t = Math.max(0, Math.min(BINS - 1.001, place(along)))
    const bin = Math.floor(t)
    const near = girth[bin]! + (girth[bin + 1]! - girth[bin]!) * (t - bin)
    const end = Math.abs((along - low) / (high - low) - 0.5) * 2
    let pale = Math.min(1, Math.max(0, (0.5 - near / widest) / 0.28))
    pale = pale * pale * (3 - 2 * pale)
    pale *= slender * Math.min(1, Math.max(0, (end - 0.25) / 0.3))
    for (let k = 0; k < 3; k++) {
      const flesh = meat[k]! * shade + (k === 1 ? warm : 0)
      colors.push(flesh + (tendon[k]! - flesh) * pale)
    }
  }
  return colors
}

const flat = (positions: number[], hex: string) =>
  Array.from({ length: positions.length / 3 }, () => rgb(hex)).flat()

const loaded = Object.fromEntries(
  await Promise.all(
    (Object.keys(sources) as Source[]).map(
      async (name) => [name, await read(name)] as const
    )
  )
) as Record<Source, Loaded>

const pieces: Piece[] = []
const sentence = (text: string) => text[0]!.toUpperCase() + text.slice(1)

for (const { id, label } of loaded.muscles.model.structures) {
  for (const { side, ...shape } of sides(loaded.muscles.shapes.get(id)!)) {
    const small = simplify(shape, 0.45, 0.4)
    pieces.push({
      ...small,
      colors: paintMuscle(small.positions, label),
      label: side ? `${sentence(side)} ${label.toLowerCase()}` : label,
      kind: "muscle",
      side,
    })
  }
}

for (const { id, label, group } of loaded.skeleton.model.structures) {
  const small = simplify(loaded.skeleton.shapes.get(id)!, 0.35, 0.4)
  const side = /^(left|right)-/.exec(id)?.[1] as Side | undefined
  const disc = id.includes("disc")
  const tooth = /teeth|tooth|incisor|canine|molar/i.test(`${id} ${group}`)
  const shade = tooth ? "#f6f1e4" : disc ? "#a9b3ab" : "#e8dabb"
  pieces.push({
    ...small,
    colors: flat(small.positions, shade),
    label,
    kind: "bone",
    side: side ?? null,
  })
}

type Organ = {
  label: string
  side?: Side
  from: [source: Source, ids: string[], color: string][]
  /** Draws the left one from the right one. */
  mirror?: boolean
  error?: number
}
const organs: Organ[] = [
  {
    label: "Brain, right half",
    side: "right",
    from: [
      ["brain", ["right-frontal", "right-temporal"], "#dba399"],
      ["brain", ["right-parietal", "right-occipital"], "#d99d94"],
    ],
    error: 0.5,
  },
  {
    label: "Brain, left half",
    side: "left",
    from: [
      ["brain", ["left-frontal", "left-temporal"], "#dba399"],
      ["brain", ["left-parietal", "left-occipital"], "#d99d94"],
    ],
    error: 0.5,
  },
  {
    label: "Cerebellum",
    from: [["brain", ["cerebellum"], "#c98a80"]],
    error: 0.4,
  },
  {
    label: "Brainstem",
    from: [["brain", ["midbrain", "pons", "medulla"], "#e3bda4"]],
  },
  {
    label: "Right eye",
    side: "right",
    from: [
      ["eye", ["sclera"], "#f3efe8"],
      ["eye", ["iris"], "#3d6670"],
      ["eye", ["lens"], "#0c0b0d"],
    ],
    error: 0.1,
  },
  {
    label: "Left eye",
    side: "left",
    mirror: true,
    from: [
      ["eye", ["sclera"], "#f3efe8"],
      ["eye", ["iris"], "#3d6670"],
      ["eye", ["lens"], "#0c0b0d"],
    ],
    error: 0.1,
  },
  {
    label: "Voice box",
    from: [["thyroid", ["thyroid-cartilage", "cricoid-cartilage"], "#c3cfcb"]],
  },
  {
    label: "Thyroid",
    from: [["thyroid", ["right-lobe", "left-lobe", "isthmus"], "#a33c34"]],
  },
  {
    label: "Windpipe and airways",
    from: [["lungs", ["FMA7394", "FMA26661", "FMA26662"], "#d8cdb8"]],
    error: 0.3,
  },
  ...(
    [
      ["Right lung, upper lobe", ["FMA7338", "FMA7339", "FMA7359"]],
      ["Right lung, middle lobe", ["FMA7361", "FMA7360"]],
      ["Right lung, lower lobe", ["FMA7366", "FMA7364", "FMA7363", "FMA7362"]],
      ["Left lung, upper lobe", ["FMA7372", "FMA7373", "FMA7374", "FMA7375"]],
      ["Left lung, lower lobe", ["FMA7376", "FMA7378", "FMA7379", "FMA7380"]],
    ] as const
  ).map(([label, ids], i): Organ => ({
    label,
    side: label.startsWith("Left") ? "left" : "right",
    from: [["lungs", [...ids], i % 2 ? "#dd8f8a" : "#e39b94"]],
    error: 0.5,
  })),
  {
    label: "Heart",
    from: [
      ["heart", ["ventricular-wall"], "#a5262a"],
      ["heart", ["right-atrium", "left-atrium"], "#8c2a3a"],
      ["heart", ["ascending-aorta", "aortic-arch"], "#cf3a30"],
      ["heart", ["pulmonary-trunk", "superior-vena-cava"], "#4a5f97"],
      ["heart", ["left-coronary", "right-coronary"], "#e8b15a"],
    ],
    error: 0.25,
  },
  { label: "Liver", from: [["liver", ["liver"], "#74291f"]], error: 0.3 },
  {
    label: "Gallbladder",
    from: [["liver", ["gallbladder", "cystic"], "#4f7f3c"]],
  },
  { label: "Gullet", from: [["stomach", ["esophagus"], "#c9786b"]] },
  { label: "Stomach", from: [["stomach", ["stomach"], "#d98672"]] },
  { label: "Spleen", from: [["stomach", ["spleen"], "#6a2443"]] },
  { label: "Pancreas", from: [["stomach", ["pancreas"], "#e0ad62"]] },
  {
    label: "Small intestine",
    from: [["intestines", ["duodenum", "jejunum", "ileum"], "#e6a48c"]],
    error: 0.3,
  },
  {
    label: "Large intestine",
    from: [
      [
        "intestines",
        [
          "appendix",
          "ascending-colon",
          "transverse-colon",
          "descending-colon",
          "rectum",
        ],
        "#bf6a58",
      ],
      [
        "intestines",
        ["mesocolic-taenia", "omental-taenia", "free-taenia"],
        "#e3b39c",
      ],
    ],
    error: 0.3,
  },
  ...(["right", "left"] as const).map((side): Organ => ({
    label: `${sentence(side)} kidney`,
    side,
    from: [
      ["kidneys", [`${side}-kidney`], "#8a2f2b"],
      ["kidneys", [`${side}-ureter`], "#e2b987"],
    ],
  })),
  { label: "Bladder", from: [["bladder", ["urinary-bladder"], "#e0ac86"]] },
]

for (const { label, side = null, from, mirror, error = 0.25 } of organs) {
  const piece: Piece = {
    label,
    kind: "organ",
    side,
    positions: [],
    indices: [],
    colors: [],
  }
  for (const [source, ids, color] of from)
    for (const id of ids) {
      const shape = loaded[source].shapes.get(id)
      if (!shape) throw new Error(`${source} has no ${id}`)
      const small = simplify(shape, error, 0.12)
      const base = piece.positions.length / 3
      if (mirror) {
        small.positions = small.positions.map((v, i) => (i % 3 ? v : -v))
        small.indices.reverse()
      }
      piece.positions.push(...small.positions)
      piece.colors.push(...flat(small.positions, color))
      for (const index of small.indices) piece.indices.push(base + index)
    }
  pieces.push(piece)
}

const geometries = pieces.map(({ positions, indices }) => {
  const geometry = new BufferGeometry()
    .setAttribute(
      "position",
      new BufferAttribute(new Float32Array(positions), 3)
    )
    .setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
})

const surfaces = geometries.map((geometry): Surface => ({
  position: geometry.getAttribute("position").array as Float32Array,
  normal: geometry.getAttribute("normal").array as Float32Array,
  index: new Uint32Array(geometry.index!.array),
}))
const whole: Surface = {
  position: new Float32Array(surfaces.flatMap(({ position }) => [...position])),
  normal: new Float32Array(),
  index: new Uint32Array(pieces.flatMap(({ indices }) => indices)),
}
let base = 0
let corner = 0
for (const { position, index } of surfaces) {
  for (let i = 0; i < index.length; i++) whole.index[corner++]! += base
  base += position.length / 3
}

/** The ray casting takes minutes on one core, so every core takes a share. */
async function shade() {
  const shades: { alone: Uint8Array; sheltered: Uint8Array }[] = []
  let next = 0
  await Promise.all(
    Array.from(
      { length: navigator.hardwareConcurrency },
      () =>
        new Promise<void>((resolve, reject) => {
          const worker = new Worker(new URL("body.shade.ts", import.meta.url))
          const give = () => {
            if (next < surfaces.length)
              worker.postMessage({ id: next, piece: surfaces[next++] })
            else {
              worker.terminate()
              resolve()
            }
          }
          worker.onerror = (event) => reject(new Error(event.message))
          worker.onmessage = ({ data }) => {
            shades[data.id] = data
            give()
          }
          worker.postMessage({ body: whole })
          give()
        })
    )
  )
  return shades
}
// Kept between runs, since most changes don't move a vertex.
const shadeKey = new Bun.CryptoHasher("sha256")
  .update(whole.position)
  .update(whole.index)
  .update(await Bun.file(new URL("body.shade.ts", import.meta.url)).text())
  .digest("hex")
const shadeFile = Bun.file(new URL(`body-shade-${shadeKey}.json`, cache))
const shades: { alone: ArrayLike<number>; sheltered: ArrayLike<number> }[] =
  (await shadeFile.exists())
    ? await shadeFile.json()
    : (await shade()).map(({ alone, sheltered }) => ({
        alone: [...alone],
        sheltered: [...sheltered],
      }))
await Bun.write(shadeFile, JSON.stringify(shades))

const doc = new Document()
const credit =
  "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan. Adapted by OrganUI."
doc.getRoot().getAsset().copyright = credit
doc.getRoot().getAsset().generator = "OrganUI scripts/models/body.ts"
const buffer = doc.createBuffer()
const scene = doc.createScene("Body")
let triangles = 0
pieces.forEach((piece, at) => {
  const geometry = geometries[at]!
  const { alone, sheltered } = shades[at]!
  triangles += piece.indices.length / 3
  const accessor = (
    type: "VEC3" | "VEC4" | "SCALAR",
    array: Float32Array | Uint8Array | Uint32Array
  ) =>
    doc
      .createAccessor()
      .setType(type)
      .setArray(array as never)
      .setBuffer(buffer)
  const primitive = doc
    .createPrimitive()
    .setAttribute(
      "POSITION",
      accessor("VEC3", new Float32Array(piece.positions))
    )
    .setAttribute(
      "NORMAL",
      accessor("VEC3", new Float32Array(geometry.getAttribute("normal").array))
    )
    .setAttribute(
      "COLOR_0",
      accessor(
        "VEC4",
        new Uint8Array(
          Array.from(alone).flatMap((open, i) => [
            ...[0, 1, 2].map((k) =>
              Math.round(
                Math.min(1, Math.max(0, piece.colors[i * 3 + k]!)) * 255
              )
            ),
            open,
          ])
        )
      ).setNormalized(true)
    )
    .setAttribute(
      "_SHELTER",
      accessor(
        "VEC4",
        new Uint8Array(Array.from(sheltered).flatMap((open) => [open, 0, 0, 0]))
      ).setNormalized(true)
    )
    .setIndices(accessor("SCALAR", new Uint32Array(piece.indices)))
  const { label, kind, side } = piece
  scene.addChild(
    doc
      .createNode(label)
      .setExtras({ label, kind, side })
      .setMesh(doc.createMesh(label).addPrimitive(primitive))
  )
})
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }))
const glb = await io.writeBinary(doc)
await Bun.write(new URL("body.glb", models), glb)

const tally = (kind: Kind) => pieces.filter((p) => p.kind === kind).length
const counts = `${pieces.length} pieces (${tally("muscle")} muscle, ${tally("bone")} bone, ${tally("organ")} organ), ${triangles} triangles`
await Bun.write(
  new URL("body.ATTRIBUTION.md", models),
  `# Body model attribution

\`body.glb\` is adapted from BodyParts3D, and shared under [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: ${credit}

- Built by [\`scripts/models/body.ts\`](../../../../scripts/models/body.ts) from the OrganUI models below, each pinned by SHA-256. Each one's own attribution lists the BodyParts3D files it came from.
- Changes by OrganUI: put the models back in one body; merged and split structures into pieces, and drew the left eye from the right one; simplified them; recomputed smooth normals; coloured them and stored ambient shading per vertex; quantized and compressed the result (EXT_meshopt_compression).
- Left out: skin, nerves, blood vessels, lymph nodes, reproductive organs and several glands.
- Output: ${counts}, ${glb.length} bytes, sha256 \`${sha(glb)}\`

| Model | Licence | File | sha256 |
| ----- | ------- | ---- | ------ |
${(Object.keys(sources) as Source[]).map((name) => `| ${name} | ${loaded[name].model.attribution.license} | ${loaded[name].model.src} | \`${sums[name]}\` |`).join("\n")}

The sources can contain missing or simplified anatomy.
`
)
console.log(`${counts}, ${(glb.length / 1e6).toFixed(2)} MB`)
