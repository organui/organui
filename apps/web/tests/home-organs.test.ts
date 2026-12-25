import { expect, test } from "bun:test"
import { readdirSync } from "node:fs"
import { organs } from "../lib/registry"

test("every organ on the site has a homepage picture", () => {
  const pictures = readdirSync(new URL("../public/home", import.meta.url))
  expect(pictures.sort()).toEqual(
    organs.map(({ name }) => `${name}.webp`).sort()
  )
})
