export type LayOutPiece = {
  width: number
  height: number
  side: "left" | "right" | null
  kind: string
}

export type LayOutSpot = {
  /** From the middle of the area. */
  x: number
  y: number
  /** How much to enlarge the piece. */
  size: number
}

type Box = { index: number; width: number; height: number }

/**
 * Drops boxes, biggest first, each to the highest free place. Returns where
 * each one's middle went, from the top left, and how deep the pile got.
 */
function pack(boxes: readonly Box[], width: number) {
  const spots = new Map<number, { x: number; y: number }>()
  // The outline of the pile: how deep it is from each x on.
  let edge = [{ x: 0, y: 0 }]
  for (const { index, width: w, height: h } of boxes) {
    let best = { x: 0, y: Infinity }
    for (const { x } of edge) {
      if (x + w > width + 1e-9) break
      let y = 0
      for (let i = 0; i < edge.length; i++) {
        const end = edge[i + 1]?.x ?? width
        if (end > x + 1e-9 && edge[i]!.x < x + w - 1e-9)
          y = Math.max(y, edge[i]!.y)
      }
      if (y < best.y - 1e-9) best = { x, y }
    }
    // Wider than the area, so this size can't work.
    if (best.y === Infinity) return { spots, depth: Infinity }
    spots.set(index, { x: best.x + w / 2, y: best.y + h / 2 })
    const end = best.x + w
    const after = [...edge].reverse().find(({ x }) => x <= end + 1e-9)!
    edge = [
      ...edge.filter(({ x }) => x < best.x - 1e-9),
      { x: best.x, y: best.y + h },
      ...(end < width - 1e-9 ? [{ x: end, y: after.y }] : []),
      ...edge.filter(({ x }) => x > end + 1e-9),
    ]
  }
  return { spots, depth: Math.max(...edge.map(({ y }) => y)) }
}

/**
 * Lays pieces out in an area the way tools are laid out on a cloth: nothing
 * touching, big to small, left and right facing each other across the middle.
 * Small pieces are enlarged a little more than large ones, so they can be seen.
 */
export function layOut(
  pieces: readonly LayOutPiece[],
  width: number,
  height: number
): LayOutSpot[] {
  const boost = ({ width, height }: LayOutPiece) =>
    Math.pow(0.12 / Math.max(width, height, 0.008), 0.42)
  const order = pieces
    .map((piece, index) => ({ piece, index }))
    .sort(
      (a, b) =>
        b.piece.height * boost(b.piece) - a.piece.height * boost(a.piece)
    )
  const attempt = (scale: number, middle: number) => {
    const gap = 0.006 + 0.01 * scale
    const boxes = (side: LayOutPiece["side"]) =>
      order
        .filter(({ piece }) => piece.side === side)
        .map(({ piece, index }) => ({
          index,
          width: piece.width * boost(piece) * scale + gap,
          height: piece.height * boost(piece) * scale + gap,
        }))
    const half = (width - middle) / 2
    const centre = pack(boxes(null), middle)
    const left = pack(boxes("left"), half)
    const right = pack(boxes("right"), half)
    return { centre, left, right, middle, scale }
  }
  type Attempt = ReturnType<typeof attempt>
  const depth = ({ centre, left, right }: Attempt) =>
    Math.max(centre.depth, left.depth, right.depth)

  let best: Attempt | undefined
  for (let share = 0.16; share < 0.5; share += 0.03) {
    let low = 0.05
    let high = 2
    for (let i = 0; i < 9; i++) {
      const scale = (low + high) / 2
      const result = attempt(scale, width * share)
      if (depth(result) <= height) {
        low = scale
        if (!best || scale > best.scale) best = result
      } else high = scale
    }
  }
  const spots: LayOutSpot[] = pieces.map(() => ({ x: 0, y: 0, size: 0 }))
  if (!best) return spots
  const { centre, left, right, middle, scale } = best
  const set = (
    { spots: placed, depth }: Attempt["centre"],
    x: (x: number) => number
  ) => {
    for (const [index, spot] of placed)
      spots[index] = {
        x: x(spot.x),
        y: depth / 2 - spot.y,
        size: boost(pieces[index]!) * scale,
      }
  }
  // The viewer faces the body, so its left is on their right.
  set(centre, (x) => x - middle / 2)
  set(left, (x) => middle / 2 + x)
  set(right, (x) => -middle / 2 - x)
  return spots
}
