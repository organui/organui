import { expect, test } from "bun:test"
import { readFile } from "node:fs/promises"
import { basename } from "node:path"
import packageJson from "../package.json"
import bodySystems from "../body-systems.json"
import registry from "../registry.json"

// Charts are blocks too, as in shadcn's registry, documented on /charts.
const charts = registry.items.filter((item) =>
  item.categories?.includes("charts")
)
const blocks = registry.items.filter(
  (item) =>
    item.type === "registry:block" && !item.categories?.includes("charts")
)
// Helpers (/docs/helpers) and CSS utilities (/docs/utilities).
const utilities = registry.items.filter(
  (item) =>
    item.categories?.includes("utility") || item.categories?.includes("helper")
)
const components = registry.items.filter(
  (item) =>
    item.type !== "registry:block" &&
    !item.categories?.includes("utility") &&
    !item.categories?.includes("helper")
)
const filesOf = (item: (typeof registry.items)[number]) =>
  "files" in item ? item.files : []
const names = new Set(registry.items.map(({ name }) => name))

// Where the CLI installs a file, as the import path other files use.
function importPath(file: { path: string; type: string; target?: string }) {
  const name = basename(file.path).replace(/\.tsx?$/, "")
  if (file.type === "registry:lib") return `@/lib/${name}`
  return file.type === "registry:ui"
    ? `@/components/ui/${name}`
    : `@/components/${name}`
}

// The item whose own file installs at an import path, such as organ-viewer for
// @/components/organ-viewer.
const owners = new Map(
  [...components, ...utilities].flatMap((item) =>
    filesOf(item).map((file) => [importPath(file), item.name] as const)
  )
)

test("there are blocks and their names do not clash with components", () => {
  expect(blocks.length).toBeGreaterThan(0)
  const componentNames = new Set(components.map(({ name }) => name))
  for (const { name } of blocks) expect(componentNames.has(name)).toBe(false)
})

// Clinical widgets composed from shadcn primitives install beside them in
// components/ui; three.js scenes, the organs and conditions among them, install
// in components.
test("item types follow whether the item is a three.js scene", async () => {
  for (const item of components) {
    const sources = await Promise.all(
      filesOf(item).map((file) =>
        readFile(new URL(`../${file.path}`, import.meta.url), "utf8")
      )
    )
    const scene = sources.some(
      (source) =>
        source.includes('from "three"') ||
        source.includes('from "@/components/organ-viewer"') ||
        source.includes('from "@/components/condition-viewer"')
    )
    expect([item.name, item.type]).toEqual([
      item.name,
      scene ? "registry:component" : "registry:ui",
    ])
    for (const file of filesOf(item)) expect(file.type).toBe(item.type)
  }
})

// As in shadcn, an item ships only its own files and reaches every other item
// through registryDependencies.
test("no two items ship the same file", () => {
  const paths = registry.items.flatMap((item) =>
    filesOf(item).map(({ path }) => path)
  )
  expect(new Set(paths).size).toBe(paths.length)
})

for (const item of registry.items) {
  test(`${item.name} ships its own files and lists everything it imports`, async () => {
    const folder = item.categories?.includes("charts")
      ? "registry/base-nova/charts/"
      : item.type === "registry:block"
        ? `registry/base-nova/blocks/${item.name}/`
        : `registry/base-nova/${item.name}/`
    const shipped = new Set<string>()
    for (const file of filesOf(item)) {
      expect(file.path).toStartWith(folder)
      if (file.type !== "registry:page") shipped.add(importPath(file))
    }
    const used = new Set<string>()
    for (const file of filesOf(item)) {
      const source = await readFile(
        new URL(`../${file.path}`, import.meta.url),
        "utf8"
      )
      for (const [, path] of source.matchAll(
        /from "(@\/(?:components|lib)\/[^"]+)"/g
      ))
        used.add(path!)
      expect(source).not.toMatch(/from "\.\.?\//)
    }
    const dependencies = item.registryDependencies ?? []
    for (const path of used) {
      if (shipped.has(path)) continue
      const owner = owners.get(path)
      if (owner) expect(dependencies).toContain(`@organui/${owner}`)
      // Anything else must be an official shadcn component the item lists.
      else {
        expect(path).toStartWith("@/components/ui/")
        expect(dependencies).toContain(path.replace("@/components/ui/", ""))
      }
    }
    for (const dependency of dependencies) {
      if (!dependency.startsWith("@organui/")) continue
      const name = dependency.replace("@organui/", "")
      expect(names.has(name)).toBe(true)
      expect(used).toContain(
        [...owners].find(([, owner]) => owner === name)![0]
      )
    }
  })
}

// shadcn prints an item's docs after installing it.
test("every item links its documentation after install", () => {
  for (const item of registry.items) {
    const kind = item.categories
      ?.find((category) => category.startsWith("charts-"))
      ?.replace("charts-", "")
    const page = kind
      ? `${item.title}: https://organui.com/charts/${kind}#${item.name}`
      : item.type === "registry:block"
        ? `${item.title}: https://organui.com/${item.categories?.includes("template") ? "templates" : "blocks"}#${item.name}`
        : item.categories?.includes("utility")
          ? `${item.title} docs: https://organui.com/docs/utilities`
          : item.categories?.includes("helper")
            ? `${item.title} docs: https://organui.com/docs/helpers/${item.name}`
            : item.categories?.includes("ai")
              ? `${item.title} docs: https://organui.com/docs/ai-elements/${item.name}`
              : `${item.title} docs: https://organui.com/docs/components/${item.name}`
    expect(item.docs).toStartWith(page)
  }
})

// The docs sidebar and index group components by these categories
// (apps/web/lib/registry.ts), so each component needs exactly one.
test("every component belongs to one docs group", () => {
  const groups = [
    "clinical",
    "imaging",
    "molecular",
    "cell",
    "tissue",
    "anatomy",
    "organ",
    "condition",
    "pathology",
    "utility",
    "helper",
    "ai",
  ]
  for (const item of registry.items) {
    if (item.type === "registry:block") continue
    const categories: readonly string[] =
      "categories" in item ? item.categories : []
    expect(
      categories.filter((category) => groups.includes(category))
    ).toHaveLength(1)
  }
})

// Each organ, tissue and condition carries one body system from
// body-systems.json, for grouping them, and nothing else has one.
test("every organ, tissue and condition belongs to one body system", () => {
  const systems = bodySystems.map(({ id }) => id)
  for (const item of registry.items) {
    const categories: readonly string[] =
      "categories" in item ? item.categories : []
    expect(
      categories.filter((category) => systems.includes(category))
    ).toHaveLength(
      ["organ", "tissue", "condition"].some((category) =>
        categories.includes(category)
      )
        ? 1
        : 0
    )
  }
  // Every system has organs, and no id repeats.
  expect(new Set(systems).size).toBe(systems.length)
  for (const system of systems)
    expect(
      registry.items.some(
        (item) => "categories" in item && item.categories.includes(system)
      )
    ).toBe(true)
})

// Registry dependencies such as tooltip install in the consumer's own style,
// and Base UI's render prop does nothing on the Radix styles, so items that
// use it say so after install. Organs and blocks inherit it from the viewer.
test("items that use Base UI's render prop name the requirement", async () => {
  for (const item of registry.items) {
    const sources = await Promise.all(
      item.files.map(({ path }) =>
        readFile(new URL(`../${path}`, import.meta.url), "utf8")
      )
    )
    if (sources.some((source) => source.includes("render={")))
      expect(item.docs).toContain("Base UI styles")
  }
})

// Good test: caught four three.js bumps that would have shipped a stale range
// (#177, #178, #180, #183).
// Consumers install the ranges items declare, so each range has to accept the
// version these tests run against. A bump here without the items fails.
test("item dependency ranges accept the versions the registry is tested with", () => {
  const tested: Record<string, string> = packageJson.dependencies
  for (const item of registry.items)
    for (const dependency of item.dependencies ?? []) {
      const at = dependency.lastIndexOf("@")
      const name = dependency.slice(0, at)
      expect(tested[name]).toBeDefined()
      const version = tested[name]!.replace(/^\^/, "")
      expect(
        Bun.semver.satisfies(version, dependency.slice(at + 1)),
        `${item.name}: ${dependency} rejects ${name}@${version}`
      ).toBe(true)
    }
})

for (const block of blocks) {
  test(`${block.name} installs one page and uses every file it ships`, async () => {
    const pages = block.files.filter((file) => file.type === "registry:page")
    expect(pages).toHaveLength(1)
    expect("target" in pages[0]! && pages[0].target).toMatch(
      /^app\/[a-z-]+\/page\.tsx$/
    )
    const sources = await Promise.all(
      block.files.map((file) =>
        readFile(new URL(`../${file.path}`, import.meta.url), "utf8")
      )
    )
    for (const file of block.files)
      if (file.type !== "registry:page")
        expect(
          sources.some((source) => source.includes(`"${importPath(file)}"`))
        ).toBe(true)
  })
}

// apps/web/lib/registry.ts names these on /templates.
test("each template has one kind", () => {
  const kinds = ["landing", "dashboard", "education", "patient"]
  for (const { categories } of blocks)
    if (categories?.includes("template"))
      expect(categories.filter((name) => kinds.includes(name))).toHaveLength(1)
})

test("each chart has one chart type and installs one file", async () => {
  expect(charts.length).toBeGreaterThan(0)
  for (const chart of charts) {
    expect(
      chart.categories?.filter((category) => category.startsWith("charts-"))
    ).toHaveLength(1)
    expect(chart.files).toHaveLength(1)
    // Card and chart, plus any control or badge the chart uses.
    const source = await readFile(
      new URL(`../${chart.files[0]!.path}`, import.meta.url),
      "utf8"
    )
    const used = [...source.matchAll(/from "@\/components\/ui\/([\w-]+)"/g)]
    expect(chart.registryDependencies).toEqual(used.map(([, name]) => name!))
    expect(chart.registryDependencies).toEqual(
      expect.arrayContaining(["card", "chart"])
    )
  }
})
