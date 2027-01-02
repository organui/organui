import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const urethraModel: OrganModel = {
  name: "Urethra",
  src: "https://organui.com/models/urethra.glb",
  bytes: 135284,
  defaultView: "Left lateral",
  translucentIds: [
    "bladder",
    "prostate",
    "corpus-spongiosum",
    "glans-penis",
    "corpora-cavernosa",
  ],
  views: [
    {
      name: "Left lateral",
      direction: [1, 0, 0.1],
      structureIds: ["urethra", "bladder"],
      focus: true,
    },
    {
      name: "Anterior",
      direction: [0.3, 0.1, 1],
      structureIds: ["urethra", "bladder"],
      focus: true,
    },
    {
      name: "Through the prostate",
      direction: [1, 0.1, 0.3],
      structureIds: ["prostate", "ejaculatory-ducts"],
    },
    { name: "With the ureters", direction: [0, 0, 1] },
  ],
  structures: [
    {
      id: "urethra",
      label: "Urethra",
      group: "Urinary tract",
      color: "#e8b93f",
      description:
        "About 20 cm long in men: it runs from the bladder through the prostate and pelvic floor, then along the penis. In women it is about 4 cm long.",
    },
    {
      id: "bladder",
      label: "Urinary bladder",
      group: "Urinary tract",
      color: "#d6c27a",
      description:
        "Stores urine and empties into the urethra through a ring of muscle at its neck.",
    },
    {
      id: "left-ureter",
      label: "Left ureter",
      group: "Urinary tract",
      color: "#c99a55",
      description: "Brings urine from the left kidney to the bladder.",
    },
    {
      id: "right-ureter",
      label: "Right ureter",
      group: "Urinary tract",
      color: "#bf8f4a",
      description: "Brings urine from the right kidney to the bladder.",
    },
    {
      id: "prostate",
      label: "Prostate",
      group: "Around the urethra",
      color: "#c98a7d",
      description:
        "Surrounds the first part of the urethra. When it enlarges with age it can squeeze the urethra and slow the flow of urine.",
    },
    {
      id: "ejaculatory-ducts",
      label: "Ejaculatory ducts",
      group: "Around the urethra",
      color: "#4f7f8f",
      description:
        "Open into the urethra inside the prostate, where semen joins it.",
    },
    {
      id: "corpus-spongiosum",
      label: "Corpus spongiosum",
      group: "Around the urethra",
      color: "#d28f8f",
      description:
        "The soft erectile tissue that surrounds the urethra along the penis.",
    },
    {
      id: "glans-penis",
      label: "Glans penis",
      group: "Around the urethra",
      color: "#e3a6a0",
      description:
        "The urethra opens at its tip, at the external urethral orifice.",
    },
    {
      id: "corpora-cavernosa",
      label: "Corpora cavernosa",
      group: "Around the urethra",
      color: "#b86f78",
      description:
        "The two main columns of erectile tissue, above the urethra.",
    },
  ],
  attribution: {
    credit:
      "Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/urethra.ATTRIBUTION.md",
  },
}

export type UrethraProps = Omit<OrganViewerProps, "model">

export function Urethra(props: UrethraProps) {
  return <OrganViewer model={urethraModel} {...props} />
}
