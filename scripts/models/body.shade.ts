// A worker for body.ts: finds how open to the light each vertex of a piece is.
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Ray,
  Vector3,
} from "three"
import { MeshBVH } from "three-mesh-bvh"

export type Surface = {
  position: Float32Array
  normal: Float32Array
  index: Uint32Array
}

declare const self: Worker

const bvhOf = ({ position, index }: Surface) =>
  new MeshBVH(
    new BufferGeometry()
      .setAttribute("position", new BufferAttribute(position.slice(), 3))
      .setIndex(new BufferAttribute(index.slice(), 1))
  )

// Even directions over a half sphere, closer together towards the normal.
const RAYS = 40
const fan = Array.from({ length: RAYS }, (_, i) => {
  const height = Math.sqrt(1 - (i + 0.5) / RAYS)
  const turn = i * Math.PI * (3 - Math.sqrt(5))
  const flat = Math.sqrt(1 - height * height)
  return new Vector3(Math.cos(turn) * flat, Math.sin(turn) * flat, height)
})

/** How much of the sky each vertex sees, from 0 to 255. */
function openness(bvh: MeshBVH, { position, normal }: Surface, reach: number) {
  const ray = new Ray()
  const n = new Vector3()
  const u = new Vector3()
  const v = new Vector3()
  const at = new Vector3()
  return Uint8Array.from({ length: position.length / 3 }, (_, i) => {
    n.fromArray(normal, i * 3)
    at.fromArray(position, i * 3).addScaledVector(n, 0.0004)
    u.set(Math.abs(n.x) < 0.9 ? 1 : 0, Math.abs(n.x) < 0.9 ? 0 : 1, 0)
      .cross(n)
      .normalize()
    v.crossVectors(n, u)
    let open = 0
    for (const { x, y, z } of fan) {
      ray.origin.copy(at)
      ray.direction
        .set(0, 0, 0)
        .addScaledVector(u, x)
        .addScaledVector(v, y)
        .addScaledVector(n, z)
      const hit = bvh.raycastFirst(ray, DoubleSide, 0, reach)
      open += hit ? Math.min(1, hit.distance / reach) ** 1.5 : 1
    }
    return Math.round((open / RAYS) * 255)
  })
}

let body: MeshBVH
self.onmessage = ({
  data,
}: MessageEvent<{ body: Surface } | { piece: Surface; id: number }>) => {
  if ("body" in data) {
    body = bvhOf(data.body)
    return
  }
  const { piece, id } = data
  let radius = 0
  const middle = new Vector3()
  const p = new Vector3()
  for (let i = 0; i < piece.position.length; i += 3)
    middle.add(p.fromArray(piece.position, i))
  middle.divideScalar(piece.position.length / 3)
  for (let i = 0; i < piece.position.length; i += 3)
    radius = Math.max(radius, p.fromArray(piece.position, i).distanceTo(middle))
  self.postMessage({
    id,
    alone: openness(bvhOf(piece), piece, Math.min(0.06, radius)),
    sheltered: openness(body, piece, 0.06),
  })
}
