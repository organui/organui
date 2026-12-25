import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const tonsilsModel: OrganModel = {
  name: "Tonsils",
  src: "https://organui.com/models/tonsils.glb",
  bytes: 552404,
  defaultView: "In the throat",
  translucentIds: ["head-surface"],
  views: [
    {
      name: "In the throat",
      direction: [0.75, 0.12, 1],
      structureIds: [
        "left-palatine-tonsil",
        "right-palatine-tonsil",
        "epiglottis",
        "thyroid-cartilage",
        "cricoid-cartilage",
        "cervical-spine",
      ],
    },
    { name: "Anterior", direction: [0, 0, 1] },
    { name: "Left lateral", direction: [1, 0, 0] },
    {
      name: "Tonsils",
      direction: [0.35, 0.2, 1],
      structureIds: ["left-palatine-tonsil", "right-palatine-tonsil"],
      focus: true,
    },
  ],
  structures: [
    {
      id: "left-palatine-tonsil",
      label: "Left palatine tonsil",
      group: "Tonsils",
      color: "#d4645f",
      description:
        "A pad of lymphoid tissue at the side of the throat. These are the tonsils people mean, and the ones taken out in a tonsillectomy.",
    },
    {
      id: "right-palatine-tonsil",
      label: "Right palatine tonsil",
      group: "Tonsils",
      color: "#c95752",
      description:
        "The palatine tonsil on the right. Its deep pits, called crypts, can trap food and germs, which is where tonsil stones form.",
    },
    {
      id: "epiglottis",
      label: "Epiglottis",
      group: "Airway below",
      color: "#d8c58a",
      description:
        "The flap that covers the airway while you swallow. It stands just below the tonsils, behind the tongue.",
    },
    {
      id: "thyroid-cartilage",
      label: "Thyroid cartilage",
      group: "Airway below",
      color: "#a9bfa0",
      description: "The front of the voice box, felt as the Adam’s apple.",
    },
    {
      id: "cricoid-cartilage",
      label: "Cricoid and arytenoid cartilages",
      group: "Airway below",
      color: "#8fa987",
      description:
        "The ring at the base of the voice box and the small cartilages on it that move the vocal cords.",
    },
    {
      id: "cervical-spine",
      label: "Cervical spine",
      group: "Neighbours",
      color: "#e2d6b8",
      description:
        "The seven neck vertebrae. The tonsils sit in front of the second and third.",
    },
    {
      id: "head-surface",
      label: "Head and neck surface",
      group: "Neighbours",
      color: "#d9bfae",
      description: "The outline of the head and neck, for orientation.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/tonsils.ATTRIBUTION.md",
  },
}

export type TonsilsProps = Omit<OrganViewerProps, "model">

export function Tonsils(props: TonsilsProps) {
  return <OrganViewer model={tonsilsModel} {...props} />
}
