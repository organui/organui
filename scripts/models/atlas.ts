// Builds the GLBs this site hosts from published anatomy atlases:
//   cd scripts/models && bun install && bun atlas.ts ovaries testes
// Each organ's atlas/<organ>.json names the source meshes of every structure
// as "<file>#<mesh>". Files are pinned by commit and SHA-256 in
// atlas/files.json. Structure IDs, their order and the credit come from the
// organ's registry item, so the GLB and the item cannot drift apart. It writes
// the GLB, its ATTRIBUTION.md and the item's `bytes`.
import { createHash } from "node:crypto"
import { mkdir } from "node:fs/promises"
import { Document, NodeIO } from "@gltf-transform/core"
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions"
import { meshopt } from "@gltf-transform/functions"
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer"
import { BufferAttribute, BufferGeometry, Mesh, type Object3D } from "three"
import { FBXLoader } from "three/addons/loaders/FBXLoader.js"
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js"
import type { OrganModel } from "../../packages/registry/registry/base-nova/organ-viewer/organ-viewer"
import files from "./atlas/files.json"

// FBXLoader only touches these globals for textures, which are not used.
Object.assign(globalThis, { window: globalThis, self: globalThis })

type Structure = {
  /** "<file>#<mesh>", with the file a key of files.json. OBJ files hold one mesh. */
  sources: string[]
  /** The most triangles to keep, for sources far denser than they show. */
  triangles?: number
  /** Loop subdivision steps, for sources so coarse their facets show. */
  subdivide?: number
  /** Drops triangles below this height, in display units, to crop a surface. */
  above?: number
  /** Scales each separate piece about its own centre, so tiny ones show. */
  enlarge?: number
}
type Spec = { notes?: string[]; structures: Record<string, Structure> }
type Shape = { positions: Float32Array; indices: Uint32Array }

const ATLASES = {
  hra: {
    name: "HuBMAP Human Reference Atlas 3D Reference Object Library",
    repository: "hubmapconsortium/ccf-3d-reference-object-library",
    commit: "f1a3a63f110e27ff0736047d52d04dba5d3087f9",
    root: "",
    // Metres, +x left, +y superior, +z anterior.
    scale: 25,
  },
  "z-anatomy": {
    name: "Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science",
    repository: "LluisV/Z-Anatomy",
    commit: "6c7f9016bd5899ac8edafd31b9900c151df42ed6",
    root: "Resources/Models/FBX/",
    // Centimetres, on the same axes.
    scale: 0.25,
  },
  bodyparts3d: {
    name: "BodyParts3D 4.3, © The Database Center for Life Science",
    repository: "olivercase/body_parts_3d_api",
    commit: "fd527e6f4daf732fd814314d9257df5877b844bc",
    root: "meshes/",
    // Millimetres, +y posterior and +z superior.
    scale: 0.025,
  },
} as const

const root = new URL("../../", import.meta.url)
const cache = new URL("node_modules/.cache/organ-models/", root)
const models = new URL("apps/web/public/models/", root)
await mkdir(cache, { recursive: true })
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
const sha = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex")

const opened = new Map<string, Promise<Map<string, Shape>>>()
/** Every mesh of a source file by name, in model space and display units. */
function open(key: string) {
  let meshes = opened.get(key)
  if (!meshes) opened.set(key, (meshes = read(key)))
  return meshes
}

async function read(key: string) {
  const pin = files[key as keyof typeof files]
  if (!pin) throw new Error(`${key} is not in files.json`)
  const atlas = ATLASES[pin.atlas as keyof typeof ATLASES]
  const cached = Bun.file(new URL(`${pin.atlas}-${key}`, cache))
  let bytes: Uint8Array<ArrayBuffer>
  if (await cached.exists()) bytes = new Uint8Array(await cached.arrayBuffer())
  else {
    // The OBJ files are in Git LFS, which this host serves.
    const host = pin.path.endsWith(".obj")
      ? "https://media.githubusercontent.com/media"
      : "https://raw.githubusercontent.com"
    const url = `${host}/${atlas.repository}/${atlas.commit}/${encodeURI(atlas.root + pin.path)}`
    console.log(`Downloading ${url}`)
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${key}: HTTP ${response.status}`)
    bytes = new Uint8Array(await response.arrayBuffer())
  }
  if (sha(bytes) !== pin.sha256)
    throw new Error(`Checksum mismatch for ${key}; review upstream first`)
  await Bun.write(cached, bytes)

  const found = new Map<string, Shape>()
  const add = (
    name: string,
    parts: { position: ArrayLike<number>; index: ArrayLike<number> | null }[],
    matrix: ArrayLike<number>
  ) => {
    const positions: number[] = []
    const indices: number[] = []
    for (const { position, index } of parts) {
      const base = positions.length / 3
      for (let i = 0; i < position.length; i += 3)
        for (let row = 0; row < 3; row++)
          positions.push(
            (matrix[row]! * position[i]! +
              matrix[row + 4]! * position[i + 1]! +
              matrix[row + 8]! * position[i + 2]! +
              matrix[row + 12]!) *
              atlas.scale
          )
      const count = index?.length ?? position.length / 3
      for (let i = 0; i < count; i++) indices.push(base + (index?.[i] ?? i))
    }
    if (indices.length && positions.every(Number.isFinite))
      found.set(name, weld(new Float32Array(positions), indices))
  }
  if (pin.path.endsWith(".glb")) {
    const source = await io.readBinary(bytes)
    for (const node of source.getRoot().listNodes()) {
      const mesh = node.getMesh()
      if (mesh)
        add(
          node.getName(),
          mesh.listPrimitives().map((primitive) => ({
            position: primitive.getAttribute("POSITION")!.getArray()!,
            index: primitive.getIndices()?.getArray() ?? null,
          })),
          node.getWorldMatrix()
        )
    }
  } else if (pin.path.endsWith(".obj")) {
    const position: number[] = []
    const index: number[] = []
    for (const line of new TextDecoder().decode(bytes).split(/\r\n?|\n/)) {
      const [kind, ...tokens] = line.trim().split(/\s+/)
      if (kind === "v") position.push(...tokens.slice(0, 3).map(Number))
      else if (kind === "f") {
        const face = tokens.map((token) => Number(token.split("/")[0]) - 1)
        for (let i = 1; i < face.length - 1; i++)
          index.push(face[0]!, face[i]!, face[i + 1]!)
      }
    }
    add(
      "",
      [{ position, index }],
      [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1]
    )
  } else {
    const scene: Object3D = new FBXLoader().parse(bytes.buffer, "")
    scene.updateMatrixWorld(true)
    scene.traverse((object) => {
      if (object instanceof Mesh)
        add(
          object.name,
          [
            {
              position: object.geometry.getAttribute("position").array,
              index: object.geometry.index?.array ?? null,
            },
          ],
          object.matrixWorld.elements
        )
    })
  }
  return found
}

function weld(positions: Float32Array, indices: ArrayLike<number>): Shape {
  const geometry = mergeVertices(
    new BufferGeometry()
      .setAttribute("position", new BufferAttribute(positions, 3))
      .setIndex(Array.from(indices)),
    1e-5
  )
  const index = geometry.index!.array
  const kept: number[] = []
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i]!, index[i + 1]!, index[i + 2]!]
    if (a !== b && b !== c && a !== c) kept.push(a, b, c)
  }
  return {
    positions: new Float32Array(geometry.getAttribute("position").array),
    indices: new Uint32Array(kept),
  }
}

/** One step of Loop subdivision, which rounds facets off a coarse surface. */
function subdivide({ positions, indices }: Shape): Shape {
  const count = positions.length / 3
  const edges = new Map<
    number,
    { a: number; b: number; opposite: number[]; id: number }
  >()
  const edge = (a: number, b: number, opposite: number) => {
    const key = Math.min(a, b) * count + Math.max(a, b)
    let entry = edges.get(key)
    if (!entry)
      edges.set(key, (entry = { a, b, opposite: [], id: count + edges.size }))
    entry.opposite.push(opposite)
    return entry.id
  }
  const next: number[] = []
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i]!, indices[i + 1]!, indices[i + 2]!]
    const [ab, bc, ca] = [edge(a, b, c), edge(b, c, a), edge(c, a, b)]
    next.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca)
  }
  const neighbours: number[][] = Array.from({ length: count }, () => [])
  const border: number[][] = Array.from({ length: count }, () => [])
  for (const { a, b, opposite } of edges.values()) {
    neighbours[a]!.push(b)
    neighbours[b]!.push(a)
    if (opposite.length !== 2) {
      border[a]!.push(b)
      border[b]!.push(a)
    }
  }
  const out = new Float32Array((count + edges.size) * 3)
  for (let v = 0; v < count; v++) {
    const ring = border[v]!.length ? border[v]! : neighbours[v]!
    const n = ring.length
    // Boundary vertices follow their edge; interior ones use Warren's weights.
    const weight = border[v]!.length
      ? n === 2
        ? 1 / 8
        : 0
      : n === 3
        ? 3 / 16
        : 3 / (8 * n)
    for (let k = 0; k < 3; k++) {
      let sum = 0
      for (const other of ring) sum += positions[other * 3 + k]!
      out[v * 3 + k] = positions[v * 3 + k]! * (1 - n * weight) + sum * weight
    }
  }
  for (const { a, b, opposite, id } of edges.values())
    for (let k = 0; k < 3; k++) {
      const ends = positions[a * 3 + k]! + positions[b * 3 + k]!
      out[id * 3 + k] =
        opposite.length === 2
          ? (ends * 3 +
              positions[opposite[0]! * 3 + k]! +
              positions[opposite[1]! * 3 + k]!) /
            8
          : ends / 2
    }
  return { positions: out, indices: new Uint32Array(next) }
}

function simplify({ positions, indices }: Shape, triangles: number): Shape {
  const [kept] = MeshoptSimplifier.simplify(
    indices,
    positions,
    3,
    triangles * 3,
    0.01
  )
  const remap = new Map<number, number>()
  const used: number[] = []
  const next = Array.from(kept, (vertex) => {
    let id = remap.get(vertex)
    if (id === undefined) {
      remap.set(vertex, (id = remap.size))
      used.push(...positions.subarray(vertex * 3, vertex * 3 + 3))
    }
    return id
  })
  return { positions: new Float32Array(used), indices: new Uint32Array(next) }
}

/** Keeps the triangles that lie wholly above a height. */
function crop({ positions, indices }: Shape, above: number): Shape {
  const kept: number[] = []
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.subarray(i, i + 3)
    if (face.every((vertex) => positions[vertex * 3 + 1]! >= above))
      kept.push(...face)
  }
  return { positions, indices: new Uint32Array(kept) }
}

/** Scales every connected piece about the mean of its vertices. */
function enlarge({ positions, indices }: Shape, factor: number): Shape {
  const parent = Array.from({ length: positions.length / 3 }, (_, i) => i)
  const find = (vertex: number): number => {
    while (parent[vertex] !== vertex)
      vertex = parent[vertex] = parent[parent[vertex]!]!
    return vertex
  }
  for (let i = 0; i < indices.length; i += 3) {
    parent[find(indices[i + 1]!)] = find(indices[i]!)
    parent[find(indices[i + 2]!)] = find(indices[i]!)
  }
  const sums = new Map<number, [number, number, number, number]>()
  parent.forEach((_, vertex) => {
    const sum = sums.get(find(vertex)) ?? [0, 0, 0, 0]
    for (let k = 0; k < 3; k++) sum[k]! += positions[vertex * 3 + k]!
    sum[3]++
    sums.set(find(vertex), sum)
  })
  return {
    positions: positions.map((value, i) => {
      const sum = sums.get(find(Math.floor(i / 3)))!
      const middle = sum[i % 3]! / sum[3]
      return middle + (value - middle) * factor
    }),
    indices,
  }
}

for (const organ of process.argv.slice(2)) {
  const spec: Spec = await Bun.file(
    new URL(`atlas/${organ}.json`, import.meta.url)
  ).json()
  const item = new URL(
    `packages/registry/registry/base-nova/${organ}/${organ}.tsx`,
    root
  )
  const model = Object.values(await import(item.href)).find(
    (value) => typeof value === "object"
  ) as OrganModel
  const ids = model.structures.map(({ id }) => id)
  if (ids.join() !== Object.keys(spec.structures).join())
    throw new Error(`${organ}.json must list the item's structures in order`)

  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  const rows: string[] = []
  const used = new Set<keyof typeof files>()
  const shapes: Shape[] = []
  for (const id of ids) {
    const structure = spec.structures[id]!
    const { sources, triangles, subdivide: steps = 0 } = structure
    const positions: number[] = []
    const indices: number[] = []
    for (const source of sources) {
      const [file, name = ""] = source.split("#") as [
        keyof typeof files,
        string?,
      ]
      const shape = (await open(file)).get(name)
      if (!shape) throw new Error(`${file} has no mesh ${name}`)
      used.add(file)
      const base = positions.length / 3
      for (const value of shape.positions) positions.push(value)
      for (const index of shape.indices) indices.push(base + index)
    }
    let shape: Shape = {
      positions: new Float32Array(positions),
      indices: new Uint32Array(indices),
    }
    const before = shape.indices.length / 3
    if (structure.above !== undefined) shape = crop(shape, structure.above)
    if (structure.enlarge) shape = enlarge(shape, structure.enlarge)
    for (let step = 0; step < steps; step++) shape = subdivide(shape)
    // Simplifying also drops vertices that no triangle uses after a crop.
    if (triangles) shape = simplify(shape, triangles)
    shape.positions.forEach((value, i) => {
      min[i % 3] = Math.min(min[i % 3]!, value)
      max[i % 3] = Math.max(max[i % 3]!, value)
    })
    shapes.push(shape)
    const after = shape.indices.length / 3
    rows.push(
      `| ${id} | ${sources.map((source) => `\`${source}\``).join(", ")} | ${before} | ${after} |`
    )
  }

  const doc = new Document()
  doc.getRoot().getAsset().copyright = model.attribution.credit
  doc.getRoot().getAsset().generator = "OrganUI scripts/models/atlas.ts"
  const buffer = doc.createBuffer()
  const scene = doc.createScene(model.name)
  const material = doc
    .createMaterial(organ)
    .setRoughnessFactor(0.65)
    .setMetallicFactor(0)
    .setDoubleSided(true)
  const center = min.map((value, axis) => (value + max[axis]!) / 2)
  shapes.forEach(({ positions, indices }, at) => {
    const geometry = new BufferGeometry()
      .setAttribute(
        "position",
        new BufferAttribute(
          positions.map((value, i) => value - center[i % 3]!),
          3
        )
      )
      .setIndex(new BufferAttribute(indices, 1))
    geometry.computeVertexNormals()
    const accessor = (name: "position" | "normal") =>
      doc
        .createAccessor()
        .setType("VEC3")
        .setArray(new Float32Array(geometry.getAttribute(name).array))
        .setBuffer(buffer)
    const primitive = doc
      .createPrimitive()
      .setAttribute("POSITION", accessor("position"))
      .setAttribute("NORMAL", accessor("normal"))
      .setIndices(
        doc
          .createAccessor()
          .setType("SCALAR")
          .setArray(indices)
          .setBuffer(buffer)
      )
      .setMaterial(material)
    const id = ids[at]!
    scene.addChild(
      doc.createNode(id).setMesh(doc.createMesh(id).addPrimitive(primitive))
    )
  })
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }))
  const glb = await io.writeBinary(doc)
  await Bun.write(new URL(`${organ}.glb`, models), glb)
  const text = await Bun.file(item).text()
  await Bun.write(item, text.replace(/bytes: \d+/, `bytes: ${glb.length}`))

  const atlases = [...new Set([...used].map((file) => files[file].atlas))].map(
    (name) => ATLASES[name as keyof typeof ATLASES]
  )
  const attribution = new URL(`${organ}.ATTRIBUTION.md`, models)
  await Bun.write(
    attribution,
    `# ${model.name} model attribution

\`${organ}.glb\` is adapted from ${atlases.map(({ name }) => name).join(" and ")}, and shared under [${model.attribution.license}](${model.attribution.licenseUrl}). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: ${model.attribution.credit}

${atlases.map(({ repository, commit }) => `- Source: https://github.com/${repository} at commit \`${commit}\``).join("\n")}
- Built by [\`scripts/models/atlas.ts\`](../../../../scripts/models/atlas.ts) from [\`scripts/models/atlas/${organ}.json\`](../../../../scripts/models/atlas/${organ}.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
${(spec.notes ?? []).map((note) => `- ${note}\n`).join("")}- Output: ${glb.length} bytes, sha256 \`${sha(glb)}\`

| File | Path | sha256 |
| --- | --- | --- |
${[...used].map((file) => `| \`${file}\` | \`${files[file].path}\` | \`${files[file].sha256}\` |`).join("\n")}

| Structure | Source meshes | Source triangles | Kept |
| --- | --- | --- | --- |
${rows.join("\n")}

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
`
  )
  Bun.spawnSync(
    ["bunx", "prettier", "--write", Bun.fileURLToPath(attribution)],
    {
      cwd: Bun.fileURLToPath(root),
    }
  )
  console.log(
    `${organ}.glb: ${glb.length} bytes, ${ids.length} structures, ${shapes.reduce((sum, { indices }) => sum + indices.length / 3, 0)} triangles`
  )
}
