import { expect, test } from "bun:test"
import {
  layOut,
  type LayOutPiece,
} from "../registry/base-nova/blocks/take-apart/components/lay-out"

const sides = ["left", "right", null] as const
const pieces = Array.from({ length: 90 }, (_, i): LayOutPiece => ({
  width: 0.02 + ((i * 7) % 13) / 100,
  height: 0.02 + ((i * 11) % 17) / 50,
  side: sides[i % 3]!,
  kind: "bone",
}))

for (const [name, width, height] of [
  ["wide", 3, 1.4],
  ["tall", 0.9, 1.5],
] as const)
  test(`pieces fit a ${name} area without touching`, () => {
    const boxes = layOut(pieces, width, height).map(({ x, y, size }, i) => ({
      left: x - (pieces[i]!.width * size) / 2,
      right: x + (pieces[i]!.width * size) / 2,
      bottom: y - (pieces[i]!.height * size) / 2,
      top: y + (pieces[i]!.height * size) / 2,
      size,
    }))
    boxes.forEach((a, i) => {
      expect(a.size).toBeGreaterThan(0)
      expect(Math.max(-a.left, a.right)).toBeLessThanOrEqual(width / 2)
      expect(Math.max(-a.bottom, a.top)).toBeLessThanOrEqual(height / 2)
      for (const b of boxes.slice(i + 1))
        expect(
          a.left < b.right &&
            b.left < a.right &&
            a.bottom < b.top &&
            b.bottom < a.top
        ).toBe(false)
    })
    // The viewer faces the body, so its left is on their right.
    pieces.forEach(({ side }, i) => {
      if (side === "left") expect(boxes[i]!.left).toBeGreaterThan(0)
      if (side === "right") expect(boxes[i]!.right).toBeLessThan(0)
    })
  })
