// Prepares the site's organs for home-organs.py: an uncompressed copy of each
// model, since Blender can't read meshopt, and organs.json with the view,
// colours and see-through structures its component gives it.
// Usage: bun home-organs.ts <out folder> [organ ...]
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { NodeIO } from "@gltf-transform/core"
import { ALL_EXTENSIONS } from "@gltf-transform/extensions"
import { dequantize } from "@gltf-transform/functions"
import { MeshoptDecoder } from "meshoptimizer"
import { organModels } from "../../apps/web/lib/organ-models"
import { organs } from "../../apps/web/lib/registry"

const [out, ...only] = process.argv.slice(2)
if (!out) throw new Error("Usage: bun home-organs.ts <out folder> [organ ...]")
await mkdir(out, { recursive: true })
await MeshoptDecoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder })

const prepared: Record<string, unknown> = {}
for (const { name } of organs) {
  if (only.length && !only.includes(name)) continue
  const model = await organModels[name]!()
  const hosted = model.src.match(
    /^(?:https:\/\/organui\.com)?(\/models\/.*)$/
  )?.[1]
  const file = hosted
    ? await readFile(new URL(`../../apps/web/public${hosted}`, import.meta.url))
    : await (await fetch(model.src)).arrayBuffer()
  const document = await io.readBinary(new Uint8Array(file))
  await document.transform(dequantize())
  for (const extension of document.getRoot().listExtensionsUsed())
    extension.dispose()
  await io.write(`${out}/${name}.glb`, document)
  const view = model.views.find((item) => item.name === model.defaultView)!
  prepared[name] = {
    direction: view.direction,
    frame: view.structureIds ?? [],
    hidden: model.hiddenIds ?? [],
    translucent: model.translucentIds ?? [],
    colors: Object.fromEntries(
      model.structures.map(({ id, color }) => [id, color])
    ),
  }
}
await writeFile(`${out}/organs.json`, JSON.stringify(prepared))
