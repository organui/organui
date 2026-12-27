import { expect, test } from "bun:test"
import { readFile } from "node:fs/promises"
import registry from "../registry.json"
import {
  organAnatomyNodes,
  organDefaultVisibility,
  type OrganModel,
} from "../registry/base-nova/organ-viewer/organ-viewer"
import {
  AFFECTED,
  conditionModel,
  SPARED,
  type Condition,
} from "../registry/base-nova/condition-viewer/condition-model"
import { ConditionViewer } from "../registry/base-nova/condition-viewer/condition-viewer"

const directory = new URL("../registry/base-nova/", import.meta.url)
// Items built on the shared viewer: the organs, tissues, the conditions drawn
// on them, and the cell.
const organItems = registry.items.filter(
  (item) =>
    "categories" in item &&
    ["organ", "tissue", "condition", "cell"].some((category) =>
      item.categories?.includes(category)
    )
)
const conditionItems = organItems.filter(({ categories }) =>
  categories?.includes("condition")
)

// Like shadcn's charts on `chart`, each organ ships only its own file and
// depends on the shared viewer item.
test("every organ item ships one file and depends on the viewer", () => {
  for (const item of organItems) {
    if (conditionItems.includes(item)) continue
    expect(item.files.map(({ path }) => path)).toEqual([
      `registry/base-nova/${item.name}/${item.name}.tsx`,
    ])
    expect(item.registryDependencies).toEqual(["@organui/organ-viewer"])
  }
})

// Each item exports its model as `<camelName>Model`, such as spinalCordModel.
const camel = (name: string) =>
  name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())
async function load(name: string) {
  const module = (await import(
    new URL(`${name}/${name}.tsx`, directory).href
  )) as Record<string, unknown>
  // Every model the file exports, the item's own one first.
  const models = Object.entries(module)
    .filter(([, value]) => typeof value === "object" && value !== null)
    .sort(([a], [b]) =>
      a === `${camel(name)}Model` ? -1 : b === `${camel(name)}Model` ? 1 : 0
    )
    .map(([, value]) => value as OrganModel)
  return { module, model: models[0]!, models }
}

// A condition is data on the shared condition viewer: one scale per organ or
// tissue it is drawn on, which it depends on and reuses the model of, and
// stages that change which structures it affects.
for (const item of conditionItems) {
  test(`${item.name} maps its condition onto its bases' models`, async () => {
    expect(item.files.map(({ path }) => path)).toEqual([
      `registry/base-nova/${item.name}/${item.name}.tsx`,
    ])
    const bases = item.registryDependencies
      .filter((name) => name !== "@organui/condition-viewer")
      .map((name) => name.replace("@organui/", ""))
    const { module } = await load(item.name)
    const condition = module[camel(item.name)] as Condition
    expect(condition.code).toMatch(/^[A-Z]\d{2}(\.\d{1,3})?$/)
    // Each scale is one base, in the order the item lists them.
    expect([...condition.scales.map(({ id }) => id)].sort()).toEqual(
      [...bases].sort()
    )
    for (const [index, scale] of condition.scales.entries()) {
      const baseItem = registry.items.find(({ name }) => name === scale.id)
      // Drawn on an organ, or on a tissue for what happens at that scale.
      const [kind] = baseItem!.categories
      expect(["organ", "tissue"]).toContain(kind!)
      // The condition sits in the body system of its default scale; another
      // scale may be another system's organ, such as the eye in Graves'.
      if (index === 0)
        expect(
          item.categories.filter((category) => category !== "condition")
        ).toEqual(baseItem!.categories.filter((category) => category !== kind))
      expect(scale.model).toBe((await load(scale.id)).model)
    }
    // Every finding names a structure of its scale's model.
    const stages = condition.stages ?? []
    expect(new Set(stages.map(({ id }) => id)).size).toBe(stages.length)
    // Events sit on the timeline at a stage of the course, in its order, and
    // a course starts with its first stage, not an alternative to it.
    const order = (condition.events ?? []).map(({ stage }) =>
      stages.findIndex(({ id }) => id === stage)
    )
    expect(order.every((index) => index >= 0)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(stages[0]?.alternative).toBeFalsy()
    for (const [scaleId, findings] of [
      ...condition.scales.map(({ id, findings }) => [id, findings] as const),
      ...stages.flatMap(({ findings = {} }) => Object.entries(findings)),
    ]) {
      const scale = condition.scales.find(({ id }) => id === scaleId)
      expect(scale).toBeDefined()
      const ids = scale!.model.structures.map(({ id }) => id)
      for (const id of Object.keys(findings)) expect(ids).toContain(id)
    }
    for (const scale of condition.scales)
      for (const stage of stages.length ? stages : [undefined]) {
        const model = conditionModel(condition, scale.id, stage?.id)
        const base = scale.model
        // The same GLB, views and credit, so every mesh id still matches.
        const { structures, name, defaultView, translucentIds, ...shared } =
          model
        const {
          structures: baseStructures,
          name: baseName,
          defaultView: baseView,
          translucentIds: baseTranslucent,
          ...same
        } = base
        expect(shared).toEqual(same)
        // Only spared structures inherit transparency. A scale can choose
        // its own list even when it needs to show through an affected part.
        const spared = structures
          .filter(({ group }) => group === "Spared")
          .map(({ id }) => id)
        expect(translucentIds).toEqual(
          scale.translucentIds ??
            baseTranslucent?.filter((id) => spared.includes(id))
        )
        for (const id of translucentIds ?? [])
          expect(base.structures.map(({ id }) => id)).toContain(id)
        // A scale can open on another of the model's own views.
        expect(defaultView).toBe(scale.defaultView ?? baseView)
        expect(base.views.map(({ name }) => name)).toContain(defaultView)
        expect(name).toBe(condition.name)
        expect(name).not.toBe(baseName)
        expect(structures.map(({ id }) => id).sort()).toEqual(
          baseStructures.map(({ id }) => id).sort()
        )
        // The anatomy tree lists groups in structure order: affected first.
        const groups = new Set(structures.map(({ group }) => group))
        expect([...groups]).toEqual(["Affected", "Spared"])
        for (const structure of structures) {
          expect(structure.description?.length).toBeGreaterThan(0)
          // Affected parts share the amber and spared ones the muted tone.
          expect(structure.color).toBe(
            structure.group === "Affected" ? AFFECTED : SPARED
          )
        }
      }
    // The model export is the default scale at the default stage, which the
    // site's loaders and the gallery picture use.
    expect(module[`${camel(item.name)}Model`]).toEqual(
      conditionModel(condition)
    )
    const Component = module[
      camel(item.name).replace(/^\w/, (letter) => letter.toUpperCase())
    ] as (props: object) => { type: unknown; props: object }
    const element = Component({ panel: false })
    expect(element.type).toBe(ConditionViewer)
    expect(element.props).toEqual({ condition, panel: false })
  })
}

// A model built in this repository must be committed, match the size the
// item declares and name one node after each structure.
async function expectLocalModel(file: string, model: OrganModel) {
  const glb = await Bun.file(
    new URL(`../../../apps/web/public/models/${file}`, import.meta.url)
  ).arrayBuffer()
  expect(glb.byteLength).toBe(model.bytes!)
  const view = new DataView(glb)
  expect(view.getUint32(0, true)).toBe(0x46546c67)
  const json = JSON.parse(
    new TextDecoder().decode(new Uint8Array(glb, 20, view.getUint32(12, true)))
  ) as { nodes: { name: string }[] }
  expect(json.nodes.map(({ name }) => name).sort()).toEqual(
    model.structures.map(({ id }) => id).sort()
  )
}

for (const item of organItems) {
  test(`${item.name} describes a consistent, attributed model`, async () => {
    const { model } = await load(item.name)
    const ids = model.structures.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const { color, label, group } of model.structures) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i)
      expect(label.length && group.length).toBeGreaterThan(0)
    }
    const views = model.views.map(({ name }) => name)
    expect(new Set(views).size).toBe(views.length)
    expect(views).toContain(model.defaultView)
    if (item.categories?.includes("organ"))
      expect(item.description).toContain(
        `${ids.length} selectable structures and ${views.length} named views`
      )
    for (const view of model.views) {
      expect(Math.hypot(...view.direction)).toBeGreaterThan(0)
      // A focused view fades everything outside its frame. It must leave
      // at least one visible structure for the reader to explore.
      if (view.focus)
        expect(
          view.structureIds?.some((id) => !model.hiddenIds?.includes(id))
        ).toBe(true)
      for (const id of view.structureIds ?? []) expect(ids).toContain(id)
    }
    for (const id of model.hiddenIds ?? []) expect(ids).toContain(id)
    for (const id of model.translucentIds ?? []) expect(ids).toContain(id)
    // Models stay in their explorer repositories, pinned to a full commit,
    // or are built here and served by the website (see models/).
    const local = model.src.match(
      /^https:\/\/organui\.com\/models\/([a-z-]+\.glb)$/
    )
    if (local) await expectLocalModel(local[1]!, model)
    else
      expect(model.src).toMatch(
        /^https:\/\/cdn\.jsdelivr\.net\/gh\/organui\/[a-z-]+-3d@[0-9a-f]{40}\/public\/models\/[a-z-]+\.glb$/
      )
    expect(model.attribution.source).toStartWith("https://github.com/organui/")
    expect(model.attribution.licenseUrl).toStartWith("https://")
    expect(item.description).toContain(model.attribution.license)
    // The CLI prints docs after install, so the licence reaches every user.
    expect(item.docs).toContain(model.attribution.license)
    expect(item.docs).toContain(model.attribution.licenseUrl)
    const nodes = organAnatomyNodes(model)
    expect(
      nodes.flatMap(({ children }) => children.map(({ id }) => id)).sort()
    ).toEqual([...ids].sort())
    expect(Object.keys(organDefaultVisibility(model))).toEqual([
      ...(model.hiddenIds ?? []),
    ])
  })
}

// Exercise the public wrappers: every export binds its own model while forwarding
// the consumer's callbacks, ref, source, controls and visibility to the renderer.
test("all organ public components preserve their model and consumer props", async () => {
  const { OrganViewer } =
    await import("../registry/base-nova/organ-viewer/organ-viewer")
  for (const item of organItems) {
    if (conditionItems.includes(item)) continue
    const name = item.name
      .split("-")
      .map((word) => word[0]!.toUpperCase() + word.slice(1))
      .join("")
    const { module, model } = await load(item.name)
    const Component = module[name] as (props: object) => {
      type: unknown
      props: Record<string, unknown>
    }
    expect(typeof Component).toBe("function")
    const props = {
      controls: false,
      src: "/custom.glb",
      selectedId: "example",
      visibility: { example: false },
      onSelectionChange: () => {},
      ref: { current: null },
      className: "h-96",
    }
    const element = Component(props)
    expect(element.type).toBe(OrganViewer)
    expect(element.props).toEqual({ model, ...props })
    expect(Component({}).props.controls).toBeUndefined()
  }
})

test("each organ has public-component demos and a concrete example registry entry", async () => {
  const examples = new URL("../../../apps/web/examples/", import.meta.url)
  // Organs register their demos in _organs.tsx, conditions in _conditions.tsx,
  // the cell in _examples.tsx.
  const definitions = [
    await readFile(new URL("_organs.tsx", examples), "utf8"),
    await readFile(new URL("_conditions.tsx", examples), "utf8"),
    await readFile(new URL("_examples.tsx", examples), "utf8"),
  ].join("\n")
  for (const item of organItems) {
    const component = item.name
      .split("-")
      .map((word) => word[0]!.toUpperCase() + word.slice(1))
      .join("")
    const suffixes = conditionItems.includes(item)
      ? ["demo", "without-panel", "controlled"]
      : ["demo", "controls", "controlled", "with-anatomy"]
    for (const suffix of suffixes) {
      const name = `${item.name}-${suffix}`
      expect(definitions).toContain(`"${name}":`)
      const source = await readFile(new URL(`${name}.tsx`, examples), "utf8")
      expect(source).toContain(`from "@workspace/registry/${item.name}"`)
      expect(source).toContain(`<${component}`)
      expect(source).not.toContain("<OrganViewer")
      expect(source).not.toContain("<ConditionViewer")
      expect(source).not.toContain("{ model }")
    }
  }
})
