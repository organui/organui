# Trachea model attribution

`trachea.glb` is adapted from HuBMAP Human Reference Atlas 3D Reference Object Library, and shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.

- Source: https://github.com/hubmapconsortium/ccf-3d-reference-object-library at commit `f1a3a63f110e27ff0736047d52d04dba5d3087f9`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/trachea.json`](../../../../scripts/models/atlas/trachea.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 409548 bytes, sha256 `92ac080c1f45127d9d9576c0f90ec3abec3e38b6c2ae2d088886c64b9d3f148c`

| File                        | Path                                       | sha256                                                             |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| `3d-vh-f-trachea.glb`       | `VH_Female/v1.4/3d-vh-f-trachea.glb`       | `25a730678855f26c6b5be87bf59520fbfe96ae2ebf2da626a556e09f60a4d572` |
| `3d-vh-f-main-bronchus.glb` | `VH_Female/v1.4/3d-vh-f-main-bronchus.glb` | `c58e5b8fb61d982eb72f7385b6ce858e07e05766b0101ff0e15c7bc469cf60ff` |
| `3d-vh-f-larynx.glb`        | `VH_Female/v1.4/3d-vh-f-larynx.glb`        | `785c761e7df96d5d69bb10517d2454058f7207de30aafd292411e919ed3ef3bf` |

| Structure                  | Source meshes                                                                                                                                                                                          | Source triangles | Kept  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ----- |
| tracheal-cartilages        | `3d-vh-f-trachea.glb#VH_F_tracheal_cartilage`                                                                                                                                                          | 21172            | 21172 |
| tracheal-wall              | `3d-vh-f-trachea.glb#VH_F_trachea`                                                                                                                                                                     | 2268             | 9072  |
| carina                     | `3d-vh-f-trachea.glb#VH_F_carina`                                                                                                                                                                      | 4272             | 4272  |
| right-main-bronchus        | `3d-vh-f-main-bronchus.glb#VH_F_right_main_bronchus`                                                                                                                                                   | 374              | 1496  |
| right-bronchial-cartilages | `3d-vh-f-main-bronchus.glb#VH_F_cartilage_of_main_bronchus_R`                                                                                                                                          | 17854            | 17854 |
| left-main-bronchus         | `3d-vh-f-main-bronchus.glb#VH_F_left_main_bronchus`                                                                                                                                                    | 495              | 1980  |
| left-bronchial-cartilages  | `3d-vh-f-main-bronchus.glb#VH_F_cartilage_of_main_bronchus_L`                                                                                                                                          | 15130            | 15130 |
| cricoid-cartilage          | `3d-vh-f-larynx.glb#VH_F_cricoid_cartilage`                                                                                                                                                            | 3403             | 3403  |
| thyroid-cartilage          | `3d-vh-f-larynx.glb#VH_F_thyroid_cartilage`                                                                                                                                                            | 4560             | 4560  |
| arytenoid-cartilages       | `3d-vh-f-larynx.glb#VH_F_arytenoid_cartilage_L`, `3d-vh-f-larynx.glb#VH_F_arytenoid_cartilage_R`, `3d-vh-f-larynx.glb#VH_F_corniculate_cartilage_L`, `3d-vh-f-larynx.glb#VH_F_corniculate_cartilage_R` | 6134             | 6134  |
| epiglottis                 | `3d-vh-f-larynx.glb#VH_F_epiglotic_cartilage`                                                                                                                                                          | 3394             | 3394  |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
