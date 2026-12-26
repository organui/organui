# Urethra model attribution

`urethra.glb` is adapted from Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science, and shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.

- Source: https://github.com/LluisV/Z-Anatomy at commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/urethra.json`](../../../../scripts/models/atlas/urethra.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 135284 bytes, sha256 `bfe7f7e26046ef174e71d4f9c850b6262f7b4bd75f0dda7f573d85c95d945e47`

| File                    | Path                    | sha256                                                             |
| ----------------------- | ----------------------- | ------------------------------------------------------------------ |
| `VisceralSystem100.fbx` | `VisceralSystem100.fbx` | `22b301c93327929c9a14ee582d1848b550a950376e221a6d1078c7256bb83d0e` |

| Structure         | Source meshes                                                                        | Source triangles | Kept |
| ----------------- | ------------------------------------------------------------------------------------ | ---------------- | ---- |
| urethra           | `VisceralSystem100.fbx#Urethra`                                                      | 2880             | 2880 |
| bladder           | `VisceralSystem100.fbx#Urinary_bladder`                                              | 3036             | 3036 |
| left-ureter       | `VisceralSystem100.fbx#Ureterl`                                                      | 2880             | 2880 |
| right-ureter      | `VisceralSystem100.fbx#Ureterr`                                                      | 3168             | 3168 |
| prostate          | `VisceralSystem100.fbx#Prostate`                                                     | 468              | 1872 |
| ejaculatory-ducts | `VisceralSystem100.fbx#Ejaculatory_ductl`, `VisceralSystem100.fbx#Ejaculatory_ductr` | 1728             | 1728 |
| corpus-spongiosum | `VisceralSystem100.fbx#Corpus_spongiosum_of_penis`                                   | 560              | 2240 |
| glans-penis       | `VisceralSystem100.fbx#Glans_penis`                                                  | 1391             | 5564 |
| corpora-cavernosa | `VisceralSystem100.fbx#Corpus_cavernosum_of_penis`                                   | 1288             | 5152 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
