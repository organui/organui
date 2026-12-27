import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const penisModel: OrganModel = {
  name: "Penis",
  src: "https://organui.com/models/penis.glb",
  bytes: 201856,
  defaultView: "Left lateral",
  translucentIds: ["bladder"],
  views: [
    { name: "Left lateral", direction: [1, 0.1, 0.2] },
    { name: "Anterior", direction: [0.35, 0.15, 1] },
    { name: "Superior", direction: [0.3, 1, 0.4] },
    {
      name: "Urethra inside",
      direction: [1, 0.1, 0.2],
      structureIds: ["urethra"],
      focus: true,
    },
    {
      name: "Blood supply",
      direction: [1, 0.35, 0.4],
      structureIds: [
        "dorsal-arteries",
        "deep-arteries",
        "internal-pudendal-arteries",
        "deep-dorsal-vein",
        "superficial-dorsal-vein",
      ],
      focus: true,
    },
  ],
  structures: [
    {
      id: "corpora-cavernosa",
      label: "Corpora cavernosa",
      group: "Erectile tissue",
      color: "#b86f78",
      description:
        "Two columns along the top of the penis. They fill with blood in an erection, and their roots anchor to the pelvic bones.",
    },
    {
      id: "corpus-spongiosum",
      label: "Corpus spongiosum",
      group: "Erectile tissue",
      color: "#d28f8f",
      description:
        "The column along the underside. It surrounds the urethra and stays softer than the others, so the urethra is not pinched shut.",
    },
    {
      id: "glans-penis",
      label: "Glans penis",
      group: "Erectile tissue",
      color: "#e3a6a0",
      description:
        "The rounded tip, an expansion of the corpus spongiosum. The urethra opens here.",
    },
    {
      id: "urethra",
      label: "Urethra",
      group: "Urethra",
      color: "#e8c76a",
      description:
        "Carries urine and semen through the prostate and the length of the penis.",
    },
    {
      id: "dorsal-arteries",
      label: "Dorsal arteries",
      group: "Vessels",
      color: "#c0574c",
      description:
        "Run along the top of the penis under its deep fascia and supply the skin and the glans.",
    },
    {
      id: "deep-arteries",
      label: "Deep arteries",
      group: "Vessels",
      color: "#a8443c",
      description:
        "Run inside the corpora cavernosa. They open wide to let blood in during an erection.",
    },
    {
      id: "internal-pudendal-arteries",
      label: "Internal pudendal arteries",
      group: "Vessels",
      color: "#cf6f60",
      description:
        "Branches of the internal iliac arteries that bring blood to the penis and the perineum.",
    },
    {
      id: "deep-dorsal-vein",
      label: "Deep dorsal vein",
      group: "Vessels",
      color: "#5f7fa6",
      description:
        "Drains the erectile tissue toward the veins around the prostate. It is squeezed shut during an erection, which keeps blood in.",
    },
    {
      id: "superficial-dorsal-vein",
      label: "Superficial dorsal vein",
      group: "Vessels",
      color: "#7f9fc4",
      description: "Drains the skin and lies just under it.",
    },
    {
      id: "prostate",
      label: "Prostate",
      group: "Neighbouring organs",
      color: "#c98a7d",
      description:
        "Sits below the bladder, around the first part of the urethra.",
    },
    {
      id: "bladder",
      label: "Urinary bladder",
      group: "Neighbouring organs",
      color: "#c7b98e",
      description: "Stores urine and empties into the urethra.",
    },
  ],
  attribution: {
    credit:
      "Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/penis.ATTRIBUTION.md",
  },
}

export type PenisProps = Omit<OrganViewerProps, "model">

export function Penis(props: PenisProps) {
  return <OrganViewer model={penisModel} {...props} />
}
