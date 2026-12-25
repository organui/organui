# Bone marrow model attribution

`bone-marrow.glb` is adapted from HuBMAP Human Reference Atlas 3D Reference Object Library, and shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.

- Source: https://github.com/hubmapconsortium/ccf-3d-reference-object-library at commit `f1a3a63f110e27ff0736047d52d04dba5d3087f9`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/bone-marrow.json`](../../../../scripts/models/atlas/bone-marrow.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- The atlas models spongy bone as a solid region, not its lattice. The marrow fills that region in life; it is not a separate mesh in the source.
- Output: 413048 bytes, sha256 `ba1fd7f87f536191a928867ea57d88a93d2a871dc4fda88cc39405e37cebd321`

| File              | Path                             | sha256                                                             |
| ----------------- | -------------------------------- | ------------------------------------------------------------------ |
| `VH_F_Pelvis.glb` | `VH_Female/v1.2/VH_F_Pelvis.glb` | `155603d0c44a8ed1e0ca307f1ec3037941304f29f4187631135a9a150fab048d` |

| Structure            | Source meshes                                 | Source triangles | Kept  |
| -------------------- | --------------------------------------------- | ---------------- | ----- |
| left-ilium-marrow    | `VH_F_Pelvis.glb#VH_F_ilium_spongy_bone_L`    | 6022             | 6022  |
| right-ilium-marrow   | `VH_F_Pelvis.glb#VH_F_ilium_spongy_bone_R`    | 5597             | 5597  |
| left-ischium-marrow  | `VH_F_Pelvis.glb#VH_F_ischium_spongy_bone_L`  | 2296             | 2296  |
| right-ischium-marrow | `VH_F_Pelvis.glb#VH_F_ischium_spongy_bone_R`  | 2291             | 2291  |
| left-pubis-marrow    | `VH_F_Pelvis.glb#VH_F_pubis_spongy_bone_L`    | 2312             | 2312  |
| right-pubis-marrow   | `VH_F_Pelvis.glb#VH_F_pubis_spongy_bone_R`    | 2172             | 2172  |
| left-ilium-cortex    | `VH_F_Pelvis.glb#VH_F_ilium_compact_bone_L`   | 12684            | 12684 |
| right-ilium-cortex   | `VH_F_Pelvis.glb#VH_F_ilium_compact_bone_R`   | 11810            | 11810 |
| left-ischium-cortex  | `VH_F_Pelvis.glb#VH_F_ischium_compact_bone_L` | 5392             | 5392  |
| right-ischium-cortex | `VH_F_Pelvis.glb#VH_F_ischium_compact_bone_R` | 5390             | 5390  |
| left-pubis-cortex    | `VH_F_Pelvis.glb#VH_F_pubis_compact_bone_L`   | 5376             | 5376  |
| right-pubis-cortex   | `VH_F_Pelvis.glb#VH_F_pubis_compact_bone_R`   | 5080             | 5080  |
| sacrum               | `VH_F_Pelvis.glb#VH_F_sacrum`                 | 19636            | 19636 |
| coccyx               | `VH_F_Pelvis.glb#VH_F_coccyx`                 | 1390             | 1390  |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
