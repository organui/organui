# Documentation examples

Named demos live here, separately from installable registry components. Pages reference a name through `ComponentPreview`; `ComponentSource` reads the same file and rewrites workspace imports to consumer paths for display and copy.

Each organ has its own `*-demo.tsx` (the bare model), `*-controls.tsx` (the defaults), `*-controlled.tsx` and `*-with-anatomy.tsx`. These import the public component (`Heart`, `Brain`, etc.) and accept no injected model. `_organs.tsx` registers their titles; a name's source is always `<name>.tsx`. Keep that map and the files in sync; registry tests check every organ.

The `organ-viewer-*.tsx` files demonstrate the standalone `OrganViewer` API with an explicit model import. They are used only on the Organ viewer page. `With Anatomy Panel` on an organ page composes that organ and `AnatomyTree` directly; full explorer layouts with a mobile sheet remain installable blocks.

`_examples.tsx`, `_organs.tsx` and `_conditions.tsx` hold only titles, so server pages can read them without bundling any example. `_preview.tsx` is the client boundary: it loads each example with `next/dynamic` as its own chunk, so a page's JavaScript holds only the examples it renders and preloads them. Add a new example there too; `tests/examples.test.ts` checks the two maps match. The private examples registry is documentation infrastructure. It is not included in consumer installations. Heavy previews mount near the viewport through `DeferredPreview`.
