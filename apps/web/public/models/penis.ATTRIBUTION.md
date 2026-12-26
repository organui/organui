# Penis model attribution

`penis.glb` is adapted from Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science, and shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.

- Source: https://github.com/LluisV/Z-Anatomy at commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/penis.json`](../../../../scripts/models/atlas/penis.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 201856 bytes, sha256 `43cc8ceec6dfecb6aba183d56b3f867bfc5ab1223b6d692a8ae8386360b0bacd`

| File                    | Path                    | sha256                                                             |
| ----------------------- | ----------------------- | ------------------------------------------------------------------ |
| `VisceralSystem100.fbx` | `VisceralSystem100.fbx` | `22b301c93327929c9a14ee582d1848b550a950376e221a6d1078c7256bb83d0e` |
| `CardioVascular41.fbx`  | `CardioVascular41.fbx`  | `ed7d049117cc944a8c47a416b16ade642cbd1392bbcce3c677450d3234dbf680` |

| Structure                  | Source meshes                                                                                      | Source triangles | Kept |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ---------------- | ---- |
| corpora-cavernosa          | `VisceralSystem100.fbx#Corpus_cavernosum_of_penis`                                                 | 1288             | 5152 |
| corpus-spongiosum          | `VisceralSystem100.fbx#Corpus_spongiosum_of_penis`                                                 | 560              | 2240 |
| glans-penis                | `VisceralSystem100.fbx#Glans_penis`                                                                | 1391             | 5564 |
| urethra                    | `VisceralSystem100.fbx#Urethra`                                                                    | 2880             | 2880 |
| dorsal-arteries            | `CardioVascular41.fbx#Dorsal_artery_of_penisl`, `CardioVascular41.fbx#Dorsal_artery_of_penisr`     | 9444             | 9444 |
| deep-arteries              | `CardioVascular41.fbx#Deep_artery_of_penisl`, `CardioVascular41.fbx#Deep_artery_of_penisr`         | 2596             | 2596 |
| internal-pudendal-arteries | `CardioVascular41.fbx#Internal_pudendal_arteryl`, `CardioVascular41.fbx#Internal_pudendal_arteryr` | 6612             | 6612 |
| deep-dorsal-vein           | `CardioVascular41.fbx#Deep_dorsal_vein_of_penis`                                                   | 1770             | 1770 |
| superficial-dorsal-vein    | `CardioVascular41.fbx#Superficial_dorsal_veins_of_penis`                                           | 944              | 944  |
| prostate                   | `VisceralSystem100.fbx#Prostate`                                                                   | 468              | 1872 |
| bladder                    | `VisceralSystem100.fbx#Urinary_bladder`                                                            | 3036             | 3036 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
