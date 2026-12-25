import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { examples } from "../examples/_examples"

const previews = readFileSync(
  new URL("../examples/_preview.tsx", import.meta.url),
  "utf8"
)

test("every example has one preview loader", () => {
  const loaded = [...previews.matchAll(/import\("\.\/([^"]+)"\)/g)].map(
    ([, name]) => name!
  )
  expect(loaded.sort()).toEqual(Object.keys(examples).sort())
})
