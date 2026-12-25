import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const lymphaticSystemModel: OrganModel = {
  name: "Lymphatic system",
  src: "https://organui.com/models/lymphatic-system.glb",
  bytes: 1010592,
  defaultView: "Trunk",
  translucentIds: ["body-surface"],
  views: [
    {
      name: "Trunk",
      direction: [0, 0, 1],
      structureIds: [
        "cervical-nodes",
        "axillary-nodes",
        "spleen",
        "pelvic-nodes",
        "inguinal-nodes",
      ],
    },
    { name: "Whole body", direction: [0, 0, 1] },
    { name: "Whole body, posterior", direction: [0, 0, -1] },
    {
      name: "Head and neck",
      direction: [0.6, 0.1, 1],
      structureIds: ["head-nodes", "cervical-nodes"],
    },
    {
      name: "Chest and armpits",
      direction: [0, 0, 1],
      structureIds: [
        "axillary-nodes",
        "mediastinal-nodes",
        "lung-nodes",
        "thymus",
      ],
    },
    {
      name: "Abdomen",
      direction: [0, 0, 1],
      structureIds: [
        "spleen",
        "upper-abdominal-nodes",
        "mesenteric-nodes",
        "lumbar-nodes",
      ],
    },
    {
      name: "Pelvis and groin",
      direction: [0, 0, 1],
      structureIds: ["pelvic-nodes", "inguinal-nodes"],
    },
  ],
  structures: [
    {
      id: "head-nodes",
      label: "Head nodes",
      group: "Head and neck",
      color: "#7fae6f",
      description:
        "Small nodes around the ears, cheeks and back of the head. They drain the scalp and face.",
    },
    {
      id: "cervical-nodes",
      label: "Neck nodes",
      group: "Head and neck",
      color: "#5f9a5a",
      description:
        "Also called cervical nodes. They drain the head, mouth and throat, and are the ones that swell with a sore throat.",
    },
    {
      id: "axillary-nodes",
      label: "Armpit nodes",
      group: "Arms and chest wall",
      color: "#4f9f8a",
      description:
        "Also called axillary nodes. They drain the arm and most of the breast, so they are checked in breast cancer.",
    },
    {
      id: "arm-nodes",
      label: "Arm nodes",
      group: "Arms and chest wall",
      color: "#68b09c",
      description:
        "Nodes at the elbow and along the upper arm. They drain the hand and forearm.",
    },
    {
      id: "chest-wall-nodes",
      label: "Chest wall nodes",
      group: "Arms and chest wall",
      color: "#86bfae",
      description:
        "Nodes beside the breastbone, between the ribs and on the diaphragm.",
    },
    {
      id: "mediastinal-nodes",
      label: "Mediastinal nodes",
      group: "Chest",
      color: "#5d86b5",
      description:
        "Nodes in the middle of the chest, around the windpipe, esophagus and heart.",
    },
    {
      id: "lung-nodes",
      label: "Lung nodes",
      group: "Chest",
      color: "#7ea3cc",
      description:
        "Nodes inside the lungs along the airways, the first stop for lymph from lung tissue.",
    },
    {
      id: "thymus",
      label: "Thymus",
      group: "Chest",
      color: "#d9a35f",
      description:
        "Where T cells mature. It is large in childhood and shrinks after puberty.",
    },
    {
      id: "spleen",
      label: "Spleen",
      group: "Abdomen",
      color: "#8f4a63",
      description:
        "Filters the blood, removes old red cells and answers infections carried in the blood.",
    },
    {
      id: "upper-abdominal-nodes",
      label: "Upper abdominal nodes",
      group: "Abdomen",
      color: "#a98bc4",
      description:
        "Nodes along the arteries to the stomach, liver, pancreas and spleen.",
    },
    {
      id: "mesenteric-nodes",
      label: "Mesenteric nodes",
      group: "Abdomen",
      color: "#9274b5",
      description:
        "Nodes in the folds that hold the bowel. They drain the small and large intestine.",
    },
    {
      id: "lumbar-nodes",
      label: "Lumbar nodes",
      group: "Abdomen",
      color: "#7a5fa3",
      description:
        "Nodes around the aorta and vena cava. They drain the kidneys, the ovaries or testes, and the pelvis and legs below.",
    },
    {
      id: "pelvic-nodes",
      label: "Pelvic nodes",
      group: "Pelvis and legs",
      color: "#c46f8a",
      description:
        "Nodes along the iliac vessels and around the bladder. They drain the pelvic organs.",
    },
    {
      id: "inguinal-nodes",
      label: "Groin nodes",
      group: "Pelvis and legs",
      color: "#d58a6f",
      description:
        "Also called inguinal nodes. They drain the leg, the lower abdominal wall and the genitals, and can often be felt.",
    },
    {
      id: "leg-nodes",
      label: "Knee and leg nodes",
      group: "Pelvis and legs",
      color: "#e0a585",
      description:
        "Nodes behind the knee and along the shin vessels. They drain the foot and lower leg.",
    },
    {
      id: "body-surface",
      label: "Body surface",
      group: "Body",
      color: "#cfb8a6",
      description: "The outline of the body, for orientation.",
    },
  ],
  attribution: {
    credit:
      "Z-Anatomy (Gauthier Kervyn, Lluís Vinent Juanico and contributors), based in part on BodyParts3D, © The Database Center for Life Science. CC BY-SA 4.0. Adapted by OrganUI.",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/lymphatic-system.ATTRIBUTION.md",
  },
}

export type LymphaticSystemProps = Omit<OrganViewerProps, "model">

export function LymphaticSystem(props: LymphaticSystemProps) {
  return <OrganViewer model={lymphaticSystemModel} {...props} />
}
