# Tonsils model attribution

`tonsils.glb` is adapted from HuBMAP Human Reference Atlas 3D Reference Object Library, and shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.

- Source: https://github.com/hubmapconsortium/ccf-3d-reference-object-library at commit `f1a3a63f110e27ff0736047d52d04dba5d3087f9`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/tonsils.json`](../../../../scripts/models/atlas/tonsils.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- The source has the palatine tonsils only, not the pharyngeal tonsil (adenoids) or the lingual tonsil, and no tongue or palate. The head surface is cropped below the neck.
- Output: 552404 bytes, sha256 `a52e29e50ec8d89a8c6d043e658ba659ee16d135a6e324aeee548e0da2b31833`

| File                            | Path                                           | sha256                                                             |
| ------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| `3d-vh-f-palatine-tonsil-l.glb` | `VH_Female/v1.4/3d-vh-f-palatine-tonsil-l.glb` | `3c1fcecff3f0cf13af95de5da148b59d67a8a969a34f71ef206db18c5a383261` |
| `3d-vh-f-palatine-tonsil-r.glb` | `VH_Female/v1.4/3d-vh-f-palatine-tonsil-r.glb` | `a32ede5f92b23d81b7c54318819166958b52fbad3e4ef50b52be43237d3b30dc` |
| `3d-vh-f-larynx.glb`            | `VH_Female/v1.4/3d-vh-f-larynx.glb`            | `785c761e7df96d5d69bb10517d2454058f7207de30aafd292411e919ed3ef3bf` |
| `VH_F_Vertebrae.glb`            | `VH_Female/v1.2/VH_F_Vertebrae.glb`            | `bdbea49a40e9e64cac1c8f0d67b6483686a3cc9617f7cae645e58159e4b02984` |
| `VH_F_skin.glb`                 | `VH_Female/v1.3/VH_F_skin.glb`                 | `0fc377c7a2e7e9644b81d318feda9d0b2c5a38f39bd14e74966f8b6364eb0a78` |

| Structure             | Source meshes                                                                                                                                                                                                                                                                                                                           | Source triangles | Kept  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----- |
| left-palatine-tonsil  | `3d-vh-f-palatine-tonsil-l.glb#VH_F_palatine_tonsil_L`                                                                                                                                                                                                                                                                                  | 17202            | 17202 |
| right-palatine-tonsil | `3d-vh-f-palatine-tonsil-r.glb#VH_F_palatine_tonsil_R`                                                                                                                                                                                                                                                                                  | 12256            | 12256 |
| epiglottis            | `3d-vh-f-larynx.glb#VH_F_epiglotic_cartilage`                                                                                                                                                                                                                                                                                           | 3394             | 3394  |
| thyroid-cartilage     | `3d-vh-f-larynx.glb#VH_F_thyroid_cartilage`                                                                                                                                                                                                                                                                                             | 4560             | 4560  |
| cricoid-cartilage     | `3d-vh-f-larynx.glb#VH_F_cricoid_cartilage`, `3d-vh-f-larynx.glb#VH_F_arytenoid_cartilage_L`, `3d-vh-f-larynx.glb#VH_F_arytenoid_cartilage_R`, `3d-vh-f-larynx.glb#VH_F_corniculate_cartilage_L`, `3d-vh-f-larynx.glb#VH_F_corniculate_cartilage_R`                                                                                     | 9537             | 9537  |
| cervical-spine        | `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_1`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_2`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_3`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_4`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_5`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_6`, `VH_F_Vertebrae.glb#VH_F_cervical_vertebra_7` | 124072           | 40000 |
| head-surface          | `VH_F_skin.glb#VH_F_skin`                                                                                                                                                                                                                                                                                                               | 382640           | 40000 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
