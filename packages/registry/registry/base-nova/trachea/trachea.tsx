import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const tracheaModel: OrganModel = {
  name: "Trachea",
  src: "https://organui.com/models/trachea.glb",
  bytes: 409548,
  defaultView: "Anterior",
  views: [
    { name: "Anterior", direction: [0, 0, 1] },
    { name: "Posterior", direction: [0, 0, -1] },
    { name: "Left lateral", direction: [1, 0, 0] },
    {
      name: "Main bronchi",
      direction: [0, 0.1, 1],
      structureIds: [
        "carina",
        "right-main-bronchus",
        "right-bronchial-cartilages",
        "left-main-bronchus",
        "left-bronchial-cartilages",
      ],
      focus: true,
    },
    {
      name: "Tracheal rings",
      direction: [0.45, 0.12, 1],
      structureIds: ["tracheal-cartilages", "tracheal-wall", "carina"],
      focus: true,
    },
  ],
  structures: [
    {
      id: "tracheal-cartilages",
      label: "Tracheal cartilages",
      group: "Trachea",
      color: "#8fb3c4",
      description:
        "C-shaped rings of cartilage that hold the windpipe open. The gap at the back lets the esophagus bulge forward when you swallow.",
    },
    {
      id: "tracheal-wall",
      label: "Tracheal wall",
      group: "Trachea",
      color: "#e0a99a",
      description:
        "The tube itself: a moist lining and muscle, held open by the rings. It is about 11 cm long in an adult.",
    },
    {
      id: "carina",
      label: "Carina",
      group: "Trachea",
      color: "#c9776e",
      description:
        "The ridge where the trachea splits in two, around the level of the fifth thoracic vertebra. Touching it sets off a strong cough.",
    },
    {
      id: "right-main-bronchus",
      label: "Right main bronchus",
      group: "Main bronchi",
      color: "#dd9d86",
      description:
        "Wider, shorter and steeper than the left, so inhaled objects and misplaced breathing tubes usually end up here.",
    },
    {
      id: "right-bronchial-cartilages",
      label: "Right bronchial cartilages",
      group: "Main bronchi",
      color: "#7fa6ba",
      description:
        "Rings and plates of cartilage that keep the right main bronchus open.",
    },
    {
      id: "left-main-bronchus",
      label: "Left main bronchus",
      group: "Main bronchi",
      color: "#d79079",
      description:
        "Longer and more level than the right. It passes under the arch of the aorta to reach the left lung.",
    },
    {
      id: "left-bronchial-cartilages",
      label: "Left bronchial cartilages",
      group: "Main bronchi",
      color: "#749bb0",
      description:
        "Rings and plates of cartilage that keep the left main bronchus open.",
    },
    {
      id: "cricoid-cartilage",
      label: "Cricoid cartilage",
      group: "Larynx above",
      color: "#a9b98c",
      description:
        "The only complete ring in the airway. The trachea hangs from it.",
    },
    {
      id: "thyroid-cartilage",
      label: "Thyroid cartilage",
      group: "Larynx above",
      color: "#c3cf9e",
      description:
        "The shield at the front of the larynx. Its peak is the Adam’s apple.",
    },
    {
      id: "arytenoid-cartilages",
      label: "Arytenoid and corniculate cartilages",
      group: "Larynx above",
      color: "#97a877",
      description:
        "Small paired cartilages on the back of the cricoid that open and close the vocal cords.",
    },
    {
      id: "epiglottis",
      label: "Epiglottis",
      group: "Larynx above",
      color: "#d8c58a",
      description:
        "A leaf-shaped flap that covers the airway while you swallow.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/trachea.ATTRIBUTION.md",
  },
}

export type TracheaProps = Omit<OrganViewerProps, "model">

export function Trachea(props: TracheaProps) {
  return <OrganViewer model={tracheaModel} {...props} />
}
