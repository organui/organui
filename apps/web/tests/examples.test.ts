import { expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { examples } from "../examples/_examples"

const previews = readFileSync(
  new URL("../examples/_preview.tsx", import.meta.url),
  "utf8"
)

test("every example has its source file and one preview loader", () => {
  const loaded = [...previews.matchAll(/import\("\.\/([^"]+)"\)/g)].map(
    ([, name]) => name!
  )
  expect(loaded.sort()).toEqual(Object.keys(examples).sort())
  for (const name of loaded)
    expect(
      existsSync(new URL(`../examples/${name}.tsx`, import.meta.url))
    ).toBe(true)
})
