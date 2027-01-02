import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const boneMarrowModel: OrganModel = {
  name: "Bone marrow",
  src: "https://organui.com/models/bone-marrow.glb",
  bytes: 413048,
  defaultView: "Anterior",
  translucentIds: [
    "left-ilium-cortex",
    "left-ischium-cortex",
    "left-pubis-cortex",
  ],
  views: [
    { name: "Anterior", direction: [0, 0.25, 1] },
    { name: "Posterior", direction: [0, 0.2, -1] },
    { name: "Left lateral", direction: [1, 0.1, 0] },
    {
      name: "Biopsy site",
      direction: [0.45, 0.25, -1],
      structureIds: ["left-ilium-marrow", "left-ilium-cortex"],
      focus: true,
    },
    {
      name: "Pelvic marrow",
      direction: [0.3, 0.22, 1],
      structureIds: [
        "left-ilium-marrow",
        "right-ilium-marrow",
        "left-ischium-marrow",
        "right-ischium-marrow",
        "left-pubis-marrow",
        "right-pubis-marrow",
      ],
      focus: true,
    },
  ],
  structures: [
    {
      id: "left-ilium-marrow",
      label: "Left ilium marrow",
      group: "Marrow-filled spongy bone",
      color: "#b23a3f",
      description:
        "The spongy bone of the ilium, filled with red marrow. Doctors usually take marrow samples from its back edge, the posterior iliac crest.",
    },
    {
      id: "right-ilium-marrow",
      label: "Right ilium marrow",
      group: "Marrow-filled spongy bone",
      color: "#b23a3f",
      description:
        "The spongy bone of the ilium, filled with red marrow. Doctors usually take marrow samples from its back edge, the posterior iliac crest.",
    },
    {
      id: "left-ischium-marrow",
      label: "Left ischium marrow",
      group: "Marrow-filled spongy bone",
      color: "#c4504a",
      description:
        "Spongy, marrow-filled bone of the ischium, the part you sit on.",
    },
    {
      id: "right-ischium-marrow",
      label: "Right ischium marrow",
      group: "Marrow-filled spongy bone",
      color: "#c4504a",
      description:
        "Spongy, marrow-filled bone of the ischium, the part you sit on.",
    },
    {
      id: "left-pubis-marrow",
      label: "Left pubis marrow",
      group: "Marrow-filled spongy bone",
      color: "#d0685a",
      description:
        "Spongy, marrow-filled bone of the pubis, at the front of the pelvis.",
    },
    {
      id: "right-pubis-marrow",
      label: "Right pubis marrow",
      group: "Marrow-filled spongy bone",
      color: "#d0685a",
      description:
        "Spongy, marrow-filled bone of the pubis, at the front of the pelvis.",
    },
    {
      id: "left-ilium-cortex",
      label: "Left ilium compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "right-ilium-cortex",
      label: "Right ilium compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "left-ischium-cortex",
      label: "Left ischium compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "right-ischium-cortex",
      label: "Right ischium compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "left-pubis-cortex",
      label: "Left pubis compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "right-pubis-cortex",
      label: "Right pubis compact bone",
      group: "Compact bone",
      color: "#e2d6b8",
      description:
        "The hard outer shell of the bone, drawn see-through on the left side. A marrow needle passes through it to reach the spongy bone inside.",
    },
    {
      id: "sacrum",
      label: "Sacrum",
      group: "Neighbouring bones",
      color: "#d6cba9",
      description:
        "Also full of red marrow in life. The source model does not separate its spongy bone.",
    },
    {
      id: "coccyx",
      label: "Coccyx",
      group: "Neighbouring bones",
      color: "#cbbf9b",
      description: "The tailbone, below the sacrum.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/bone-marrow.ATTRIBUTION.md",
  },
}

export type BoneMarrowProps = Omit<OrganViewerProps, "model">

export function BoneMarrow(props: BoneMarrowProps) {
  return <OrganViewer model={boneMarrowModel} {...props} />
}
