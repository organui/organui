import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const testesModel: OrganModel = {
  name: "Testes",
  src: "https://organui.com/models/testes.glb",
  bytes: 217136,
  defaultView: "Testes",
  translucentIds: ["bladder"],
  views: [
    {
      name: "Testes",
      direction: [0.55, 0.15, 1],
      structureIds: [
        "left-testis",
        "right-testis",
        "left-epididymis",
        "right-epididymis",
      ],
      focus: true,
    },
    {
      name: "Whole tract, anterior",
      direction: [0, 0, 1],
      structureIds: [
        "left-testis",
        "right-testis",
        "left-epididymis",
        "right-epididymis",
        "left-deferent-duct",
        "right-deferent-duct",
        "prostate",
        "bladder",
        "left-seminal-vesicle",
        "right-seminal-vesicle",
      ],
      focus: true,
    },
    {
      name: "Whole tract, posterior",
      direction: [0, 0, -1],
      structureIds: [
        "left-testis",
        "right-testis",
        "left-epididymis",
        "right-epididymis",
        "left-deferent-duct",
        "right-deferent-duct",
        "prostate",
        "bladder",
        "left-seminal-vesicle",
        "right-seminal-vesicle",
      ],
      focus: true,
    },
    {
      name: "Left testis",
      direction: [1, 0.1, -0.35],
      structureIds: ["left-testis", "left-epididymis"],
      focus: true,
    },
    {
      name: "Right testis",
      direction: [-1, 0.1, -0.35],
      structureIds: ["right-testis", "right-epididymis"],
      focus: true,
    },
    { name: "Vessels to the aorta", direction: [0, 0, 1] },
  ],
  structures: [
    {
      id: "left-testis",
      label: "Left testis",
      group: "Testes",
      color: "#e0b9a0",
      description:
        "An oval gland in the scrotum that makes sperm and testosterone. The left one usually hangs a little lower.",
    },
    {
      id: "right-testis",
      label: "Right testis",
      group: "Testes",
      color: "#e0b9a0",
      description:
        "An oval gland in the scrotum that makes sperm and testosterone. The left one usually hangs a little lower.",
    },
    {
      id: "left-epididymis",
      label: "Left epididymis",
      group: "Sperm ducts",
      color: "#9c7bb0",
      description:
        "A tightly coiled tube along the back of the testis, where sperm mature and are stored.",
    },
    {
      id: "right-epididymis",
      label: "Right epididymis",
      group: "Sperm ducts",
      color: "#9c7bb0",
      description:
        "A tightly coiled tube along the back of the testis, where sperm mature and are stored.",
    },
    {
      id: "left-deferent-duct",
      label: "Left deferent duct",
      group: "Sperm ducts",
      color: "#6f9a8b",
      description:
        "Also called the vas deferens. It carries sperm from the epididymis up through the groin and behind the bladder. A vasectomy cuts it in the scrotum.",
    },
    {
      id: "right-deferent-duct",
      label: "Right deferent duct",
      group: "Sperm ducts",
      color: "#6f9a8b",
      description:
        "Also called the vas deferens. It carries sperm from the epididymis up through the groin and behind the bladder. A vasectomy cuts it in the scrotum.",
    },
    {
      id: "left-ejaculatory-duct",
      label: "Left ejaculatory duct",
      group: "Sperm ducts",
      color: "#4f7f8f",
      description:
        "Formed where the deferent duct meets the seminal vesicle. It runs through the prostate into the urethra.",
    },
    {
      id: "right-ejaculatory-duct",
      label: "Right ejaculatory duct",
      group: "Sperm ducts",
      color: "#4f7f8f",
      description:
        "Formed where the deferent duct meets the seminal vesicle. It runs through the prostate into the urethra.",
    },
    {
      id: "left-testicular-artery",
      label: "Left testicular artery",
      group: "Vessels",
      color: "#b8564c",
      description:
        "Leaves the aorta just below the kidneys and runs all the way down to the testis, because the testes form high in the abdomen before birth.",
    },
    {
      id: "right-testicular-artery",
      label: "Right testicular artery",
      group: "Vessels",
      color: "#b8564c",
      description:
        "Leaves the aorta just below the kidneys and runs all the way down to the testis, because the testes form high in the abdomen before birth.",
    },
    {
      id: "left-testicular-vein",
      label: "Left testicular vein",
      group: "Vessels",
      color: "#6d8db0",
      description:
        "Drains the testis. The left vein joins the left renal vein and the right one joins the vena cava, one reason a varicocele is more common on the left.",
    },
    {
      id: "right-testicular-vein",
      label: "Right testicular vein",
      group: "Vessels",
      color: "#6d8db0",
      description:
        "Drains the testis. The left vein joins the left renal vein and the right one joins the vena cava, one reason a varicocele is more common on the left.",
    },
    {
      id: "left-seminal-vesicle",
      label: "Left seminal vesicle",
      group: "Neighbouring organs",
      color: "#d6a95f",
      description:
        "A coiled gland behind the bladder that makes most of the fluid in semen.",
    },
    {
      id: "right-seminal-vesicle",
      label: "Right seminal vesicle",
      group: "Neighbouring organs",
      color: "#d6a95f",
      description:
        "A coiled gland behind the bladder that makes most of the fluid in semen.",
    },
    {
      id: "prostate",
      label: "Prostate",
      group: "Neighbouring organs",
      color: "#c98a7d",
      description: "A gland below the bladder that adds fluid to semen.",
    },
    {
      id: "bladder",
      label: "Urinary bladder",
      group: "Neighbouring organs",
      color: "#c7b98e",
      description:
        "Stores urine. Each deferent duct loops over it from the groin.",
    },
  ],
  attribution: {
    credit:
      "Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/testes.ATTRIBUTION.md",
  },
}

export type TestesProps = Omit<OrganViewerProps, "model">

export function Testes(props: TestesProps) {
  return <OrganViewer model={testesModel} {...props} />
}
