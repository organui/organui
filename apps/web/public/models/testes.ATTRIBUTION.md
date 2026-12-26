# Testes model attribution

`testes.glb` is adapted from Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science, and shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This licence covers the model and images of it; the OrganUI code is MIT.

Credit: Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.

- Source: https://github.com/LluisV/Z-Anatomy at commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`
- Built by [`scripts/models/atlas.ts`](../../../../scripts/models/atlas.ts) from [`scripts/models/atlas/testes.json`](../../../../scripts/models/atlas/testes.json), with each source file pinned by SHA-256.
- Changes by OrganUI: selected the meshes below and merged them per structure; welded duplicate vertices; recentred, scaled uniformly and recomputed smooth normals; quantized and compressed the result (EXT_meshopt_compression). Where the triangle counts differ, dense meshes were simplified and coarse ones smoothed by Loop subdivision.
- Output: 217136 bytes, sha256 `1da5fcfe59b0cebea3291ddaf271264ff4061baade84e2a032a70925da3fb16d`

| File                    | Path                    | sha256                                                             |
| ----------------------- | ----------------------- | ------------------------------------------------------------------ |
| `VisceralSystem100.fbx` | `VisceralSystem100.fbx` | `22b301c93327929c9a14ee582d1848b550a950376e221a6d1078c7256bb83d0e` |
| `CardioVascular41.fbx`  | `CardioVascular41.fbx`  | `ed7d049117cc944a8c47a416b16ade642cbd1392bbcce3c677450d3234dbf680` |

| Structure               | Source meshes                                   | Source triangles | Kept |
| ----------------------- | ----------------------------------------------- | ---------------- | ---- |
| left-testis             | `VisceralSystem100.fbx#Testisl`                 | 1356             | 5424 |
| right-testis            | `VisceralSystem100.fbx#Testisr`                 | 1356             | 5424 |
| left-epididymis         | `VisceralSystem100.fbx#Epididymisl`             | 432              | 1728 |
| right-epididymis        | `VisceralSystem100.fbx#Epididymisr`             | 432              | 1728 |
| left-deferent-duct      | `VisceralSystem100.fbx#Ductus_deferensl`        | 4873             | 4873 |
| right-deferent-duct     | `VisceralSystem100.fbx#Ductus_deferensr`        | 4873             | 4873 |
| left-ejaculatory-duct   | `VisceralSystem100.fbx#Ejaculatory_ductl`       | 864              | 864  |
| right-ejaculatory-duct  | `VisceralSystem100.fbx#Ejaculatory_ductr`       | 864              | 864  |
| left-testicular-artery  | `CardioVascular41.fbx#Left_testicular_artery`   | 3660             | 3660 |
| right-testicular-artery | `CardioVascular41.fbx#Right_testicular_arteryr` | 4132             | 4132 |
| left-testicular-vein    | `CardioVascular41.fbx#Left_testicular_vein`     | 4013             | 4013 |
| right-testicular-vein   | `CardioVascular41.fbx#Right_testicular_vein`    | 4013             | 4013 |
| left-seminal-vesicle    | `VisceralSystem100.fbx#Seminal_glandl`          | 360              | 1440 |
| right-seminal-vesicle   | `VisceralSystem100.fbx#Seminal_glandr`          | 360              | 1440 |
| prostate                | `VisceralSystem100.fbx#Prostate`                | 468              | 1872 |
| bladder                 | `VisceralSystem100.fbx#Urinary_bladder`         | 3036             | 3036 |

Neither the atlas authors nor their institutions endorse OrganUI. The sources can contain missing or simplified anatomy.
