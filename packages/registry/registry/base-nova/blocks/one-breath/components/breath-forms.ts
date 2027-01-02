import { CatmullRomCurve3, Mesh, Triangle, Vector3, type Object3D } from "three"

/**
 * One thing the dots can draw. Every form has the same number of dots and of
 * air, so any form can turn into any other.
 */
export type BreathForm = {
  /** Where each dot sits, x y z. */
  points: Float32Array
  normals: Float32Array
  /** For each dot, how much it is blood and how bright it is. */
  tints: Float32Array
  /** Where each grain of air ends up, x y z, and the path it takes there. */
  ends: Float32Array
  /** The paths, PATH_STEPS points each: x y z and how wide the way is. */
  paths: Float32Array
}

export const DOTS = 52_000
export const AIR = 15_000
export const PATH_STEPS = 32

const up = new Vector3(0, 1, 0)

// The same numbers every visit, so the dots always fall in the same places.
function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Dot = { at: Vector3; normal: Vector3; blood: number; bright: number }

/**
 * Puts the dots of every form in a similar order, from top to bottom and then
 * left to right, so that a dot travels to a place near its own.
 */
function pack(
  dots: Dot[],
  ends: { at: Vector3; path: number }[],
  paths: Float32Array
): BreathForm {
  const rows = 60
  dots.sort((a, b) => b.at.y - a.at.y)
  const perRow = Math.ceil(dots.length / rows)
  const ordered = Array.from({ length: rows }, (_, row) =>
    dots.slice(row * perRow, (row + 1) * perRow).sort((a, b) => a.at.x - b.at.x)
  ).flat()
  const form: BreathForm = {
    points: new Float32Array(DOTS * 3),
    normals: new Float32Array(DOTS * 3),
    tints: new Float32Array(DOTS * 2),
    ends: new Float32Array(AIR * 4),
    paths,
  }
  ordered.forEach(({ at, normal, blood, bright }, i) => {
    at.toArray(form.points, i * 3)
    normal.toArray(form.normals, i * 3)
    form.tints.set([blood, bright], i * 2)
  })
  ends.forEach(({ at, path }, i) =>
    form.ends.set([at.x, at.y, at.z, path], i * 4)
  )
  return form
}

/** Spreads dots evenly over the surface of some meshes. */
function scatter(
  meshes: readonly Mesh[],
  count: number,
  random: () => number
): (Dot & { mesh: number })[] {
  const areas: number[] = []
  const faces: [mesh: number, face: number][] = []
  const triangle = new Triangle()
  let total = 0
  const corner = (mesh: Mesh, face: number, to: Triangle) => {
    const position = mesh.geometry.getAttribute("position")
    const index = mesh.geometry.index
    for (const [i, point] of [to.a, to.b, to.c].entries())
      point
        .fromBufferAttribute(
          position,
          index ? index.getX(face * 3 + i) : face * 3 + i
        )
        .applyMatrix4(mesh.matrixWorld)
  }
  meshes.forEach((mesh, m) => {
    const { index, attributes } = mesh.geometry
    const length = (index?.count ?? attributes.position!.count) / 3
    for (let face = 0; face < length; face++) {
      corner(mesh, face, triangle)
      total += triangle.getArea()
      areas.push(total)
      faces.push([m, face])
    }
  })
  let i = 0
  return Array.from({ length: count }, (_, n) => {
    const at = ((n + random()) / count) * total
    while (i < areas.length - 1 && areas[i]! < at) i++
    const [m, face] = faces[i]!
    corner(meshes[m]!, face, triangle)
    let a = random()
    let b = random()
    if (a + b > 1) [a, b] = [1 - a, 1 - b]
    const normal = triangle.getNormal(new Vector3())
    return {
      at: new Vector3()
        .addScaledVector(triangle.a, 1 - a - b)
        .addScaledVector(triangle.b, a)
        .addScaledVector(triangle.c, b),
      normal,
      mesh: m,
      blood: 0,
      bright: 1,
    }
  })
}

const cellOf = ({ x, y, z }: Vector3, size: number) =>
  [x, y, z].map((v) => Math.round(v / size)) as [number, number, number]

const around: [number, number, number][] = []
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++)
    for (let z = -1; z <= 1; z++) if (x || y || z) around.push([x, y, z])

/** Drops the walls between two segments, which face each other inside. */
function outside<T extends Dot & { mesh: number }>(dots: readonly T[]) {
  const SIZE = 0.09
  const cells = new Map<string, T[]>()
  for (const dot of dots) {
    const key = cellOf(dot.at, SIZE).join()
    const cell = cells.get(key)
    if (cell) cell.push(dot)
    else cells.set(key, [dot])
  }
  return dots.filter((dot) => {
    const [x, y, z] = cellOf(dot.at, SIZE)
    return ![[0, 0, 0] as const, ...around].some(([dx, dy, dz]) =>
      cells
        .get(`${x + dx},${y + dy},${z + dz}`)
        ?.some(
          (other) =>
            other.mesh !== dot.mesh &&
            other.normal.dot(dot.normal) < -0.6 &&
            other.at.distanceToSquared(dot.at) < SIZE * SIZE
        )
    )
  })
}

type Ring = {
  at: Vector3
  width: number
  parent: Ring | null
  children: number
}

/**
 * Finds the middle of the airways. Measures every point's distance from the
 * top of the windpipe through the walls, then cuts the tree into rings of
 * equal distance. The middles of the rings, joined up, are the ways down.
 */
function followAirways(points: readonly Vector3[]) {
  const SIZE = 0.05
  const RING = 0.09
  type Cell = {
    at: Vector3
    points: Vector3[]
    distance: number
    parent: Cell | null
    ring: Ring | null
  }
  const cells = new Map<string, Cell>()
  for (const point of points) {
    const key = cellOf(point, SIZE).join()
    const cell = cells.get(key)
    if (cell) cell.points.push(point)
    else
      cells.set(key, {
        at: new Vector3(...cellOf(point, SIZE)).multiplyScalar(SIZE),
        points: [point],
        distance: Infinity,
        parent: null,
        ring: null,
      })
  }
  const neighbours = (cell: Cell) => {
    const [x, y, z] = cellOf(cell.at, SIZE)
    return around.flatMap(
      ([dx, dy, dz]) => cells.get(`${x + dx},${y + dy},${z + dz}`) ?? []
    )
  }

  const top = Math.max(...points.map(({ y }) => y))
  let front = [...cells.values()].filter(({ at }) => at.y > top - SIZE)
  for (const cell of front) cell.distance = 0
  const waiting = new Set(cells.values())
  for (;;) {
    while (front.length) {
      const next = new Set<Cell>()
      for (const cell of front) {
        waiting.delete(cell)
        for (const other of neighbours(cell)) {
          const distance = cell.distance + cell.at.distanceTo(other.at)
          if (distance > other.distance - 1e-6) continue
          other.distance = distance
          other.parent = cell
          next.add(other)
        }
      }
      front = [...next]
    }
    // A gap between two meshes. Jump it where it is narrowest.
    let gap = 0.3 ** 2
    let landing: Cell | undefined
    let from: Cell | undefined
    for (const cell of waiting)
      for (const other of cells.values()) {
        if (waiting.has(other)) continue
        const d = cell.at.distanceToSquared(other.at)
        if (d < gap) [gap, landing, from] = [d, cell, other]
      }
    if (!landing || !from) break
    landing.distance = from.distance + Math.sqrt(gap)
    landing.parent = from
    front = [landing]
  }

  const level = ({ distance }: Cell) => Math.floor(distance / RING)
  const rings: Ring[] = []
  const reached = [...cells.values()]
    .filter(({ distance }) => distance < Infinity)
    .sort((a, b) => a.distance - b.distance)
  for (const cell of reached) {
    if (cell.ring) continue
    const ring: Ring = {
      at: new Vector3(),
      width: 0,
      parent: null,
      children: 0,
    }
    const members = [cell]
    cell.ring = ring
    for (const member of members)
      for (const other of neighbours(member))
        if (!other.ring && level(other) === level(cell)) {
          other.ring = ring
          members.push(other)
        }
    const all = members.flatMap((member) => member.points)
    for (const point of all) ring.at.addScaledVector(point, 1 / all.length)
    for (const point of all)
      ring.width += point.distanceTo(ring.at) / all.length
    const above = members.find(
      ({ parent }) => parent?.ring && parent.ring !== ring
    )
    ring.parent = above?.parent?.ring ?? null
    if (ring.parent) ring.parent.children++
    rings.push(ring)
  }
  return rings
    .filter(({ children, parent }) => !children && parent)
    .map((leaf) => {
      const way: Ring[] = []
      for (let ring: Ring | null = leaf; ring; ring = ring.parent)
        way.unshift(ring)
      return way
    })
    .filter((way) => way.length > 8)
}

/** Evens out the steps along each way, for the shader to read. */
function toPaths(ways: readonly { at: Vector3; width: number }[][]) {
  const paths = new Float32Array(ways.length * PATH_STEPS * 4)
  ways.forEach((way, row) => {
    const curve = new CatmullRomCurve3(
      way.map(({ at }, i) => {
        const before = way[Math.max(0, i - 1)]!.at
        const after = way[Math.min(way.length - 1, i + 1)]!.at
        return at
          .clone()
          .multiplyScalar(2)
          .add(before)
          .add(after)
          .divideScalar(4)
      })
    )
    curve.arcLengthDivisions = way.length * 3
    for (let i = 0; i < PATH_STEPS; i++) {
      const t = i / (PATH_STEPS - 1)
      const at = curve.getPointAt(t)
      const { width } = way[Math.round(t * (way.length - 1))]!
      paths.set([at.x, at.y, at.z, width], (row * PATH_STEPS + i) * 4)
    }
  })
  return paths
}

/** The whole lungs, and the airways inside them. */
export function makeLungs(
  scene: Object3D,
  isAirway: (id: string) => boolean
): { lungs: BreathForm; airways: BreathForm } {
  const random = randomFrom(7)
  const tissue: Mesh[] = []
  const airway: Mesh[] = []
  scene.updateMatrixWorld(true)
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return
    let node: Object3D | null = object
    while (node && !node.userData.structureId) node = node.parent
    const id: string = node?.userData.structureId ?? object.name
    ;(isAirway(id) ? airway : tissue).push(object)
  })

  const branches = scatter(airway, DOTS, random)
  const everywhere = scatter(tissue, DOTS * 2, random)
  const surface = outside(everywhere)
  const ways = followAirways(branches.map(({ at }) => at))

  const pick = <T>(from: readonly T[], count: number) =>
    Array.from({ length: count }, (_, i) =>
      Object.assign(
        {},
        from[Math.floor(((i + random()) / count) * from.length)]!
      )
    )
  // Air settles all through the lungs, each grain by the branch nearest it.
  const ends = pick(everywhere, AIR).map(({ at }) => {
    let nearest = Infinity
    let path = 0
    ways.forEach((way, i) => {
      const d = way.at(-1)!.at.distanceToSquared(at)
      if (d < nearest) [nearest, path] = [d, i]
    })
    return {
      at: at.clone().lerp(ways[path]!.at(-1)!.at, random() ** 1.5 * 0.9),
      path,
    }
  })
  const paths = toPaths(ways)
  const faint = (dots: Dot[], bright: number) =>
    dots.map((dot) => ({ ...dot, bright }))
  const inLungs = Math.round(DOTS * 0.14)
  const inAirways = Math.round(DOTS * 0.8)
  return {
    lungs: pack(
      [
        ...faint(pick(branches, inLungs), 0.6),
        ...pick(surface, DOTS - inLungs),
      ],
      ends,
      paths
    ),
    airways: pack(
      [
        ...pick(branches, inAirways),
        ...faint(pick(surface, DOTS - inAirways), 0.22),
      ],
      ends,
      paths
    ),
  }
}

/** A direction on a ball, the i-th of many spread evenly. */
function spread(i: number, count: number) {
  const y = 1 - ((i + 0.5) / count) * 2
  const angle = i * Math.PI * (3 - Math.sqrt(5))
  const r = Math.sqrt(1 - y * y)
  return new Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r)
}

/**
 * A bunch of air sacs at the end of an airway, wrapped in the smallest blood
 * vessels. Drawn from the textbook picture, not from a scan.
 */
export function makeAirSacs(): BreathForm {
  const random = randomFrom(11)
  const sacs = [
    ...Array.from({ length: 20 }, (_, i) => {
      const at = spread(i, 20)
      return { at, radius: 0.47 + random() * 0.12 }
    }).filter(({ at }) => at.y < 0.82),
  ].map(({ at, radius }) => ({
    at: at.multiply(new Vector3(1.08, 1.12, 0.95)),
    radius,
    // The gaps in the net of vessels around this sac.
    gaps: Array.from({ length: 26 }, (_, i) =>
      spread(i, 26)
        .add(
          new Vector3(
            random() - 0.5,
            random() - 0.5,
            random() - 0.5
          ).multiplyScalar(0.35)
        )
        .normalize()
    ),
  }))
  const hidden = (at: Vector3, but: number) =>
    sacs.some(
      ({ at: middle, radius }, i) =>
        i !== but && middle.distanceToSquared(at) < (radius * 0.985) ** 2
    )

  const dots: Dot[] = []
  const tube = (
    along: Vector3[],
    width: (t: number) => number,
    count: number,
    blood: number
  ) => {
    const curve = new CatmullRomCurve3(along)
    const { normals, binormals } = curve.computeFrenetFrames(80)
    for (let i = 0; i < count; i++) {
      const t = (i + random()) / count
      const turn = random() * Math.PI * 2
      const frame = Math.min(80, Math.floor(t * 80))
      const normal = new Vector3()
        .addScaledVector(normals[frame]!, Math.cos(turn))
        .addScaledVector(binormals[frame]!, Math.sin(turn))
      const at = curve.getPoint(t).addScaledVector(normal, width(t))
      if (!hidden(at, -1)) dots.push({ at, normal, blood, bright: 1 })
    }
  }
  const mouth = [
    new Vector3(-0.5, 3.6, -0.5),
    new Vector3(-0.28, 2.6, -0.1),
    new Vector3(0, 1.7, 0),
    new Vector3(0, 0.5, 0),
  ]
  // Rings of muscle make the airway ripple a little.
  tube(mouth, (t) => 0.34 + Math.sin(t * 90) * 0.018, 6500, 0)
  tube(
    [
      new Vector3(-1.5, 3.5, 0.2),
      new Vector3(-0.9, 2.3, 0.55),
      new Vector3(-0.8, 1.5, 0.95),
      new Vector3(-1.45, 0.5, 0.9),
      new Vector3(-1.4, -0.4, 0.8),
    ],
    (t) => 0.13 - t * 0.07,
    2600,
    0.5
  )
  tube(
    [
      new Vector3(0.7, 3.5, 0.3),
      new Vector3(0.62, 2.4, 0.6),
      new Vector3(0.75, 1.5, 1),
      new Vector3(1.5, 0.6, 0.85),
      new Vector3(1.35, -0.5, 0.85),
    ],
    (t) => 0.13 - t * 0.07,
    2600,
    1
  )
  for (let tries = 0; dots.length < DOTS; tries++) {
    const i = tries % sacs.length
    const { at: middle, radius, gaps } = sacs[i]!
    const normal = spread(Math.floor(random() * 1e6), 1e6)
    let first = -1
    let second = -1
    for (const gap of gaps) {
      const near = gap.dot(normal)
      if (near > first) [first, second] = [near, first]
      else if (near > second) second = near
    }
    const edge = Math.acos(Math.min(1, second)) - Math.acos(Math.min(1, first))
    const vessel = edge < 0.13
    // Most dots go to the vessels, so the wall looks thin and clear.
    if (!vessel && random() < 0.62) continue
    const at = middle
      .clone()
      .addScaledVector(normal, radius + (vessel ? 0.02 : 0))
    if (hidden(at, i)) continue
    // Blood goes round from the vessel that brings it to the one that takes it.
    const blood = Math.min(1, Math.max(0.5, 0.75 + at.x * 0.3))
    dots.push({
      at,
      normal,
      blood: vessel ? blood : 0,
      bright: vessel ? 1 : 0.55,
    })
  }

  const ways = sacs.map(({ at }) => [
    ...new CatmullRomCurve3([...mouth.slice(0, 3), new Vector3(0, 0.6, 0)])
      .getPoints(12)
      .map((point) => ({ at: point, width: 0.2 })),
    { at: at.clone().multiplyScalar(0.45), width: 0.16 },
    { at: at.clone(), width: 0.16 },
  ])
  const ends = Array.from({ length: AIR }, (_, i) => {
    const path = i % sacs.length
    const { at, radius } = sacs[path]!
    return {
      at: at
        .clone()
        .addScaledVector(
          spread(Math.floor(random() * 1e6), 1e6),
          radius * 0.92 * Math.cbrt(random())
        ),
      path,
    }
  })
  return pack(dots, ends, toPaths(ways))
}

// Where there is land, in squares of two degrees from the north pole down, as
// one bit each. From Natural Earth, which is in the public domain.
const LAND =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAfAP8DAAAAAAAAAAAAAAAAAAAAAADo//z//wcAAAAAAAACAAAAAAAAAAAAhvvw//8PAPABAAAAwAMAAAAAAAAAwADkw////wEABAAAAABgAAAAAAAAAADAUT8A/v8PAAAAAAwA/j8AuAEAAAAAcBHtDcD/fwAAAAAwAPz/fwMAABCAAQD5w/wD8P8FAAAMAIL7DwCAAOx/AH8ggLFFDv8A4P//B/D/SAAAAAAAQIAPAAAAAODBB+D//x8AKAAEAAAAAAAAcwAAAABAB/7Af/j/YCgAAAAAAAAAAADw/////wEs4AEAAHz+////////////gL////8HeAAcAADg5///////////9ADgAf7/f4AnAAAAAH78////////H0QAAAiA//8f8AcAAIBB4////////38ADwAQAOD//5//AQAAHAT/////////A3AAAAAA/v//+T8AAGDz//////////8DAQAAAMD/////AwAAsP//////////LwAAAAAA6P///2IAAAD+//////////8CAAAAAAD///8/CAAA4P//////////JwAAAAAA8P///wYAAAD+/unz/////z8AAAAAAAD///8HAAAA/pgPPP//////MQAAAAAA8P//PwAAAMBD9v7n/////wcBAAAAAAD///8AAAAAPkD7f/7///8hEAAAAAAA4P//DwAAAIDhAv/n////f8YAAAAAAAD8//8AAAAA+AdE//////8jDwAAAAAAgP//AwAAAMD/APD/////PxgAAAAAAADw/x8AAAAA/n/v//////8HAAAAAAAAAPwDAgAAAOD////7////fwAAAAAAAACgHyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPj//+cv+P//PwAAAAAAAAAAHjAAAADA/////g/+//8EAAAAAAAAAOBhCAAAAP7//99/4D//AAAAAAAAAAAAPAMEAADA////+Qf84BcAAAAAAAAAAAA/AAAAAPz//58fgAf+QAAAAAAAAAAAAA8AAADg////ewA4gA8EAAAAAAAAAADAAAAAAPz//38BgAP4QQAAAAAAAAAAAAgPAADA////zwAwgAwQAAAAAAAAAAAA9Q8AAPj///8HAAVIAAAAAAAAAAAAAID/AQAA////fwBAAAAQAAAAAAAAAAAA+P8AAGDh//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAACA//8AAAAYXgAAAAAAAAAAAMD/fwAAAPz/BwAAAOOBAQAAAAAAAAAA/P8/AACA/z8AAABgbtQBAAAAAAAAAOD//w8AAPD/AwAAAAQIeAAAAAAAAAAA/P//AQAA/z8AAACAA4APAQAAAAAAAID//w8AAPD/AwAAAAARsEAAAAAAAAAA+P9/AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GIAAAAAAAAAD8/wMAAPD/cQAAAAD4ZwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8PAAAA/g8DAAAA+P8fAAAAAAAAAAD4PwAAAOB/EAAAAID//wMAAAAAAAAAgP8DAAAA/AMAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAP/gMAAAAAAAAAwB8AAAAAAAAAAAAAEIAfAAEAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAYAAAAAAABeAAAAAAAAAAAAAAAAwAAwAAAAAAAAwAMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAABAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAB4AEDwn/8HAAAAAAAAAAAwAAAAAACA/P/h/////w8AAAAAAAAAwAcAAAD4////z///////PwAAAAAAHALwAACA//////////////8HAADw/y///wMAAP7/////////////HwAA+P///38AAID///////////////8AAPL/////BwAO////////////////DwAA8P////8HEPD//////////////z8AAOD/////////////////////////HwDgPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"

/** The Earth, with the air of one breath spreading around it. */
export function makeEarth(): BreathForm {
  const random = randomFrom(3)
  const bits = Uint8Array.from(atob(LAND), (char) => char.charCodeAt(0))
  const isLand = ({ x, y, z }: Vector3) => {
    const row = Math.min(89, Math.floor((Math.acos(y) / Math.PI) * 90))
    const turn = Math.atan2(x, z) / (Math.PI * 2) + 0.5
    const square = row * 180 + Math.min(179, Math.floor(turn * 180))
    return ((bits[square >> 3]! >> (square & 7)) & 1) === 1
  }
  const land: Dot[] = []
  const sea: Dot[] = []
  const COUNT = 110_000
  for (let i = 0; i < COUNT; i++) {
    const normal = spread(i, COUNT)
    // Looks a little to one side, so coasts are ragged and not square.
    const near = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5)
    const on = isLand(near.multiplyScalar(0.045).add(normal).normalize())
    const list = on ? land : sea
    list.push({
      at: normal.clone(),
      normal,
      blood: 0,
      bright: on ? 1.7 : 0.16,
    })
  }
  const landDots = Math.min(land.length, Math.round(DOTS * 0.66))
  const thin = (from: Dot[], count: number) =>
    Array.from(
      { length: count },
      (_, i) => from[Math.floor((i * from.length) / count)]!
    )
  const dots = [...thin(land, landDots), ...thin(sea, DOTS - landDots)]

  // Winds run along the latitudes and wander across them.
  const WAYS = 320
  const from = new Vector3(0.1, 0.62, 0.78).normalize()
  const targets = Array.from({ length: WAYS }, (_, i) => spread(i, WAYS))
  const ways = targets.map((to, i) => {
    const axis = from.clone().cross(to).normalize()
    const angle = from.angleTo(to)
    return Array.from({ length: 20 }, (_, step) => {
      const t = step / 19
      const at = from.clone().applyAxisAngle(axis, angle * t)
      const sway = Math.sin(t * Math.PI) * Math.sin(t * 9 + i) * 0.16
      return {
        at: at
          .addScaledVector(up, sway)
          .normalize()
          .multiplyScalar(1.03 + 0.07 * Math.sin(t * Math.PI)),
        width: 0.05,
      }
    })
  })
  const ends = Array.from({ length: AIR }, (_, i) => {
    const path = i % WAYS
    return {
      at: targets[path]!.clone()
        .add(
          new Vector3(
            random() - 0.5,
            random() - 0.5,
            random() - 0.5
          ).multiplyScalar(0.32)
        )
        .normalize()
        .multiplyScalar(1.03 + random() * 0.06),
      path,
    }
  })
  return pack(dots, ends, toPaths(ways))
}
