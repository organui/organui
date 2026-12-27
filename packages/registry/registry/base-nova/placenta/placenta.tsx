import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const placentaModel: OrganModel = {
  name: "Placenta",
  src: "https://organui.com/models/placenta.glb",
  bytes: 630368,
  defaultView: "Fetal side",
  translucentIds: ["amnion", "umbilical-cord"],
  views: [
    { name: "Fetal side", direction: [0.3, 0.6, 1] },
    { name: "Side", direction: [1, 0, 0] },
    { name: "Maternal side", direction: [0, 0, -1] },
    {
      name: "Umbilical cord",
      direction: [1, 0.4, 0.6],
      structureIds: ["umbilical-cord", "umbilical-vein", "umbilical-arteries"],
      focus: true,
    },
    {
      name: "Placental vessels",
      direction: [0.4, 0.9, 1],
      structureIds: [
        "placental-vessels",
        "umbilical-cord",
        "umbilical-vein",
        "umbilical-arteries",
      ],
      focus: true,
    },
  ],
  structures: [
    {
      id: "chorionic-plate",
      label: "Chorionic plate",
      group: "Placenta",
      color: "#b8636a",
      description:
        "The side facing the baby. Vessels from the cord spread across it.",
    },
    {
      id: "basal-plate",
      label: "Basal plate",
      group: "Placenta",
      color: "#8f3f4a",
      description:
        "The side attached to the wall of the uterus, where the mother’s blood arrives.",
    },
    {
      id: "amnion",
      label: "Amnion",
      group: "Placenta",
      color: "#e6cfd2",
      description:
        "The thin inner membrane that lines the sac of fluid around the baby and covers the placenta and cord.",
    },
    {
      id: "placental-vessels",
      label: "Placental vessels",
      group: "Fetal vessels",
      color: "#c4575a",
      description:
        "Branches of the cord vessels. The baby’s blood passes close to the mother’s here, trading oxygen, nutrients and waste without mixing.",
    },
    {
      id: "umbilical-cord",
      label: "Umbilical cord",
      group: "Umbilical cord",
      color: "#e9dcc3",
      description:
        "Links the baby to the placenta, usually about 50 cm long at birth. The model shows the end nearest the placenta.",
    },
    {
      id: "umbilical-vein",
      label: "Umbilical vein",
      group: "Umbilical cord",
      color: "#c8473f",
      description:
        "Carries oxygen-rich blood from the placenta to the baby, the reverse of most veins.",
    },
    {
      id: "umbilical-arteries",
      label: "Umbilical arteries",
      group: "Umbilical cord",
      color: "#5f7fb0",
      description:
        "Two arteries that carry oxygen-poor blood from the baby back to the placenta.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/placenta.ATTRIBUTION.md",
  },
}

export type PlacentaProps = Omit<OrganViewerProps, "model">

export function Placenta(props: PlacentaProps) {
  return <OrganViewer model={placentaModel} {...props} />
}
