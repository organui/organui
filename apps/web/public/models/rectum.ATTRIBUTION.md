# Rectum model attribution

`rectum.glb` is adapted from BodyParts3D 4.3, © The Database Center for Life Science, and shared under [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: BodyParts3D / Anatomography, © The Database Center for Life Science. CC BY-SA 2.1 Japan. Adapted by OrganUI.

- Source: https://github.com/olivercase/body_parts_3d_api at commit `fd527e6f4daf732fd814314d9257df5877b844bc`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/rectum.json`](../../../../scripts/models/atlas/rectum.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 222652 bytes, sha256 `d8b5fdb1df4964de1f4d277196b1d7812e67d90857e747042aaafa579080087c`

| File         | Path                                                          | sha256                                                             |
| ------------ | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| `FJ2571.obj` | `FJ2571_BP21902_FMA14544_Rectum.obj`                          | `a2b702d4603176010fc1a6201b9f1910ca7d68ec8db76e33bcbc9c55edb5782b` |
| `FJ2543.obj` | `FJ2543_BP23384_FMA21930_External anal sphincter.obj`         | `090fbd2ed9a1565f8f0906fe66699d360c3080147c89e190950362031cf88e7d` |
| `FJ2548.obj` | `FJ2548_BP23384_FMA21930_External anal sphincter.obj`         | `c6ef3c3a0d9749d684b03b1b584cfbfba159e09283a4906c17b97fa35c90147c` |
| `FJ2546.obj` | `FJ2546_BP23215_FMA45857_Left puborectalis.obj`               | `5bc6b165ee6d55a259828126b1556b8209157ee463cbd0e7cdf1c09e1dc8ee28` |
| `FJ2551.obj` | `FJ2551_BP23238_FMA45856_Right puborectalis.obj`              | `d34e8012ba36eaf468d22b0153463030dc23bfd0c3ea0d0ff47cf5a2f2cccaf0` |
| `FJ2545.obj` | `FJ2545_BP23259_FMA45855_Left pubococcygeus.obj`              | `7be65f77a9d0bafe5a8d1fc0d43cc88ab98ef6229155ba077d471cb768bec3c2` |
| `FJ2550.obj` | `FJ2550_BP23334_FMA45854_Right pubococcygeus.obj`             | `ef08eb337fa83dd9e492c4d75078d33aff3002dec03ea640b81edf5364d86adb` |
| `FJ2544.obj` | `FJ2544_BP23080_FMA45859_Left iliococcygeus.obj`              | `b37482128d51808b9ea97dd64ae34dec938e3539a7bdfbcdded4aec225dc337a` |
| `FJ2549.obj` | `FJ2549_BP23163_FMA45858_Right iliococcygeus.obj`             | `d44aa6f9b7c7b72ca59b69cb4a84ca3bb9e5d5d7c3b94e6d6b3be415a96f77ab` |
| `FJ2542.obj` | `FJ2542_BP23597_FMA46444_Left coccygeus.obj`                  | `4f4d86d0282fcb50740cc163d31efe9e1e22f7f1523b3da9614a0484723f4e3e` |
| `FJ2547.obj` | `FJ2547_BP23587_FMA46443_Right coccygeus.obj`                 | `1033b072dfdd3a4d8cf2a4649435912611387cd28773fdb39a4788dfdfb47c12` |
| `FJ3588.obj` | `FJ3588_BP24025_FMA14832_Superior rectal artery.obj`          | `61121a09a57157ad396d428f96e23c3643cac7f4f7bce71e72b21b831c716dc6` |
| `FJ3656.obj` | `FJ3656_BP22670_FMA66504_Trunk of superior rectal artery.obj` | `eae9f0c66455cea9d34340e769991a89c55d4e9c432c303d61130264fb4c6904` |
| `FJ3657.obj` | `FJ3657_BP20920_FMA15393_Superior rectal vein.obj`            | `f4d346d61f2169ffa3cd97c69a6f420005708b6d8b5f7cf187f337cbde401be3` |
| `FJ3393.obj` | `FJ3393_BP22840_FMA16202_Sacrum.obj`                          | `075790fa7c698f2128c83c9321167a19f67d09830cbc93b465619b4ac86bd7e6` |

| Structure               | Source meshes              | Source triangles | Kept |
| ----------------------- | -------------------------- | ---------------- | ---- |
| rectum                  | `FJ2571.obj`               | 2118             | 2118 |
| external-anal-sphincter | `FJ2543.obj`, `FJ2548.obj` | 732              | 2928 |
| left-puborectalis       | `FJ2546.obj`               | 3618             | 3618 |
| right-puborectalis      | `FJ2551.obj`               | 3638             | 3638 |
| left-pubococcygeus      | `FJ2545.obj`               | 4670             | 4670 |
| right-pubococcygeus     | `FJ2550.obj`               | 4616             | 4616 |
| left-iliococcygeus      | `FJ2544.obj`               | 3846             | 3846 |
| right-iliococcygeus     | `FJ2549.obj`               | 3864             | 3864 |
| left-coccygeus          | `FJ2542.obj`               | 2082             | 2082 |
| right-coccygeus         | `FJ2547.obj`               | 2086             | 2086 |
| superior-rectal-artery  | `FJ3588.obj`, `FJ3656.obj` | 822              | 822  |
| superior-rectal-vein    | `FJ3657.obj`               | 478              | 478  |
| sacrum                  | `FJ3393.obj`               | 9922             | 9922 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
