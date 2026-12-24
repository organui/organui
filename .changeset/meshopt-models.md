---
"@workspace/registry": minor
---

`organ-viewer` reads meshopt-compressed models (`EXT_meshopt_compression`), loading three's bundled decoder only when a model downloads. The `pharynx` model is the first to use it: 7.1 MB down to 1.3 MB. Update `organ-viewer` together with `pharynx`: an older viewer shows "setMeshoptDecoder must be called before loading compressed files" for the new model.
