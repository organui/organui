// Writes an uncompressed copy of a model, since Blender can't read meshopt.
// Usage: bun unpack.mjs <in.glb> <out.glb>
import { NodeIO } from "@gltf-transform/core"
import { ALL_EXTENSIONS } from "@gltf-transform/extensions"
import { dequantize } from "@gltf-transform/functions"
import { MeshoptDecoder } from "meshoptimizer"

const [input, output] = process.argv.slice(2)
await MeshoptDecoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder })
const document = await io.read(input)
await document.transform(dequantize())
for (const extension of document.getRoot().listExtensionsUsed())
  extension.dispose()
await io.write(output, document)
