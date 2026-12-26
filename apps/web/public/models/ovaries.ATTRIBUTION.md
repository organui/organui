# Ovaries model attribution

`ovaries.glb` is adapted from HuBMAP Human Reference Atlas 3D Reference Object Library, and shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.

- Source: https://github.com/hubmapconsortium/ccf-3d-reference-object-library at commit `f1a3a63f110e27ff0736047d52d04dba5d3087f9`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/ovaries.json`](../../../../scripts/models/atlas/ovaries.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- The source ovaries are coarse (about 420 triangles each), so two steps of Loop subdivision round their facets. Their size and position are unchanged.
- Output: 335768 bytes, sha256 `6002d972c6ee903cea3bd0b232e2ea545c6166bd5e81adde3855131d7561af2f`

| File                                | Path                                               | sha256                                                             |
| ----------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------ |
| `VH_F_Ovary_L.glb`                  | `VH_Female/v1.2/VH_F_Ovary_L.glb`                  | `ed91414a667dec5e4e14aeaa2f8641731f06725dbc914bc0da3dd8b5d77f5062` |
| `VH_F_Ovary_R.glb`                  | `VH_Female/v1.2/VH_F_Ovary_R.glb`                  | `99cc2b91602feacaee08ec1771b993fc0f8b0e32a08bdd7fd6b990a6736aa53b` |
| `VH_F_Fallopian_Tube_L.glb`         | `VH_Female/v1.2/VH_F_Fallopian_Tube_L.glb`         | `5025453048a83c26393b866bc69859a255b4c38816f34ed3a196bfe7d4f33dd1` |
| `VH_F_Fallopian_Tube_R.glb`         | `VH_Female/v1.2/VH_F_Fallopian_Tube_R.glb`         | `17aef41a430e068705dc21ac8ccf746a74f14f47ffc1a31908198b0b026849df` |
| `VH_F_Ligaments_Uterus_Ovaries.glb` | `VH_Female/v1.2/VH_F_Ligaments_Uterus_Ovaries.glb` | `ba7bd64c8c40cca6c12d944be4aa7cecd6ecc1fa577be3000337ce114f44f846` |
| `VH_F_Uterus.glb`                   | `VH_Female/v1.2/VH_F_Uterus.glb`                   | `a484956788ecc2ab05ca7720d9b33d265677e238f144cc28481aad2f7a0c9a95` |

| Structure                 | Source meshes                                                                                                                                               | Source triangles | Kept  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----- |
| left-ovary                | `VH_F_Ovary_L.glb#VH_F_left_ovary`                                                                                                                          | 424              | 6784  |
| right-ovary               | `VH_F_Ovary_R.glb#VH_F_right_ovary`                                                                                                                         | 410              | 6560  |
| left-fimbriae             | `VH_F_Fallopian_Tube_L.glb#VH_F_fibria_of_uterine_tube_L`                                                                                                   | 2871             | 2871  |
| right-fimbriae            | `VH_F_Fallopian_Tube_R.glb#VH_F_fibria_of_uterine_tube_R`                                                                                                   | 3530             | 3530  |
| left-infundibulum         | `VH_F_Fallopian_Tube_L.glb#VH_F_uterine_tube_infundibulum_L`                                                                                                | 2116             | 2116  |
| right-infundibulum        | `VH_F_Fallopian_Tube_R.glb#VH_F_uterine_tube_infundibulum_R`                                                                                                | 2200             | 2200  |
| left-ampulla              | `VH_F_Fallopian_Tube_L.glb#VH_F_ampulla_of_uterine_tube_L`                                                                                                  | 11424            | 11424 |
| right-ampulla             | `VH_F_Fallopian_Tube_R.glb#VH_F_ampulla_of_uterine_tube_R`                                                                                                  | 10440            | 10440 |
| left-isthmus              | `VH_F_Fallopian_Tube_L.glb#VH_F_isthmus_of_fallopian_tube_L`                                                                                                | 1870             | 1870  |
| right-isthmus             | `VH_F_Fallopian_Tube_R.glb#VH_F_isthmus_of_fallopian_tube_R`                                                                                                | 1600             | 1600  |
| left-ovarian-ligament     | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_ovarian_ligament_L`                                                                                                 | 208              | 208   |
| right-ovarian-ligament    | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_ovarian_ligament_R`                                                                                                 | 198              | 198   |
| left-suspensory-ligament  | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_suspensory_ligament_of_ovary_L`                                                                                     | 1270             | 1270  |
| right-suspensory-ligament | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_suspensory_ligament_of_ovary_R`                                                                                     | 880              | 880   |
| left-mesovarium           | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_mesovarium_L`                                                                                                       | 644              | 644   |
| right-mesovarium          | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_mesovarium_R`                                                                                                       | 183              | 183   |
| left-mesosalpinx          | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_mesosalpinx_L`                                                                                                      | 1914             | 1914  |
| right-mesosalpinx         | `VH_F_Ligaments_Uterus_Ovaries.glb#VH_F_mesosalpinx_R`                                                                                                      | 1755             | 1755  |
| uterus                    | `VH_F_Uterus.glb#VH_F_body_of_uterus`, `VH_F_Uterus.glb#VH_F_fundus_of_uterus`, `VH_F_Uterus.glb#VH_F_cornua`, `VH_F_Uterus.glb#VH_F_lower_uterine_segment` | 10474            | 10474 |
| cervix                    | `VH_F_Uterus.glb#VH_F_cervix`                                                                                                                               | 3508             | 3508  |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
