# Body model attribution

`body.glb` is adapted from BodyParts3D, and shared under [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan. Adapted by OrganUI.

- Built by [`scripts/models/body.ts`](../../../../scripts/models/body.ts) from the OrganUI models below, each pinned by SHA-256. Each one's own attribution lists the BodyParts3D files it came from.
- Changes by OrganUI: put the models back in one body; merged and split structures into pieces, and drew the left eye from the right one; simplified them; recomputed smooth normals; coloured them and stored ambient shading per vertex; quantized and compressed the result (EXT_meshopt_compression).
- Left out: skin, nerves, blood vessels, lymph nodes, reproductive organs and several glands.
- Output: 616 pieces (348 muscle, 242 bone, 26 organ), 519127 triangles, 4254352 bytes, sha256 `4a5ceef411079f2276f5aa60bf813383ce257e950526739bde2af9d7ab124965`

| Model      | Licence         | File                                                                                                                    | sha256                                                             |
| ---------- | --------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| muscles    | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/muscles-3d@cedb2fa6c2d6fb5fad7de5a364e1189177c1a9e7/public/models/muscles.glb       | `410113b471ade028085dfaa6e557b7bf537046c1d3496c624bd96dcfba5ec88e` |
| skeleton   | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/skeleton-3d@975b3e35b0daa36eab704314d4bd9d56ec876a17/public/models/skeleton.glb     | `3b7e32b50a4960e64e21af9ff3de04ee5100135897aece41846c0dfad720cb36` |
| brain      | CC BY 4.0       | https://cdn.jsdelivr.net/gh/organui/brain-3d@ffe8e3dbf15c2f8eb9353842ff4504e75077db84/public/models/brain.glb           | `10702cc43c0a54fdc900eced69b94760d41fcbd7fc360ac4d8071a55c59a128a` |
| eye        | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/eye-3d@812191cf01f605952cc0e7be4962421493b980f6/public/models/eye.glb               | `d8248bc1356ae6e4c60ac768218dded62e0c361cfc0da147043d1b6fb45dca3f` |
| thyroid    | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/thyroid-3d@28971893cc3d44464877032867ee199f20d80c48/public/models/thyroid.glb       | `b2fc6acaee867cc99acbc7d6358d0af86c33a7d8168c0327adb1613f5aabbfb4` |
| heart      | CC BY 4.0       | https://cdn.jsdelivr.net/gh/organui/heart-3d@7ee11784b54b4db02332fc9fc8f9b8c6b49862d8/public/models/heart.glb           | `891ff2a103018afb79562ba21e3787f2528462d5caf5ea6774989af66b91f4b7` |
| lungs      | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/lungs-3d@5134cfa56670410af6b93cb475d5baad0a056c33/public/models/lungs.glb           | `389bdcadbc3fc0961b2556e6b48731fe965e58e0789ce8583848ab00d4f63047` |
| liver      | CC BY 4.0       | https://cdn.jsdelivr.net/gh/organui/liver-3d@e77f3eebd85602b908212fd4fb97120640ea5e57/public/models/liver.glb           | `f5223f1e7594f76923dd6e051e5d100ee4e4c810fa1898f415f9f2155d3a9b03` |
| stomach    | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/stomach-3d@55167eb34a372c18e995922df39eea422381803b/public/models/stomach.glb       | `92fe775d99409dd213689ecde1b90413edf9e4b7757e292f9bb6c3dcc89f8470` |
| intestines | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/intestines-3d@1f3b994fce2772aeab0a24cd54c035e34be6317b/public/models/intestines.glb | `51a35f380bc14271d8005d1118729e92365ff97196638e008f1d5215042c0b38` |
| kidneys    | CC BY 4.0       | https://cdn.jsdelivr.net/gh/organui/kidneys-3d@16a7f84071adcab71fe2aad38cfc47b4c3cb7ff1/public/models/kidneys.glb       | `b593bda464ddc2c52d0e754dabf1b25ec069f8f6a0694234e24bacf81a5ae0d2` |
| bladder    | CC BY-SA 2.1 JP | https://cdn.jsdelivr.net/gh/organui/bladder-3d@8578b8a78d8ff04d1fec3862a54e370ed2335190/public/models/bladder.glb       | `a2c2d197282ab80bd07e6f063b7a0c44ee5cbe386fe5d44db52e04ade480124a` |

The sources can contain missing or simplified anatomy.
