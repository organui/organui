# Placenta model attribution

`placenta.glb` is adapted from HuBMAP Human Reference Atlas 3D Reference Object Library, and shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.

- Source: https://github.com/hubmapconsortium/ccf-3d-reference-object-library at commit `f1a3a63f110e27ff0736047d52d04dba5d3087f9`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/placenta.json`](../../../../scripts/models/atlas/placenta.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 630368 bytes, sha256 `6def64250d4e6a5e5317f6ac0f20dfc2c854e280b619052176b32a2e3f044ea6`

| File                | Path                               | sha256                                                             |
| ------------------- | ---------------------------------- | ------------------------------------------------------------------ |
| `VH_F_Placenta.glb` | `VH_Female/v1.2/VH_F_Placenta.glb` | `6cc1142de48906e4e42bb1cddce901588b256a41b9b3ac300c0a739cb478cbc6` |

| Structure          | Source meshes                                                                            | Source triangles | Kept  |
| ------------------ | ---------------------------------------------------------------------------------------- | ---------------- | ----- |
| chorionic-plate    | `VH_F_Placenta.glb#VH_F_chorionic_plate`                                                 | 17219            | 17219 |
| basal-plate        | `VH_F_Placenta.glb#VH_F_basal_plate`                                                     | 17273            | 17273 |
| amnion             | `VH_F_Placenta.glb#VH_F_amnion`                                                          | 14642            | 14642 |
| placental-vessels  | `VH_F_Placenta.glb#VH_F_placenta_vessels`                                                | 75578            | 50000 |
| umbilical-cord     | `VH_F_Placenta.glb#VH_F_umbilical_cord`                                                  | 30426            | 16000 |
| umbilical-vein     | `VH_F_Placenta.glb#VH_F_umbilical_vein`                                                  | 10160            | 10160 |
| umbilical-arteries | `VH_F_Placenta.glb#VH_F_umbilical_artery_1`, `VH_F_Placenta.glb#VH_F_umbilical_artery_2` | 23063            | 23063 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
