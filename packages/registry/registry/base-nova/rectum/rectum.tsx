import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const rectumModel: OrganModel = {
  name: "Rectum",
  src: "https://organui.com/models/rectum.glb",
  bytes: 222652,
  defaultView: "Left lateral",
  translucentIds: ["sacrum"],
  views: [
    { name: "Left lateral", direction: [1, 0.28, 0.42] },
    { name: "Anterior", direction: [0, 0.1, 1] },
    {
      name: "Inferior",
      direction: [0, -1, 0.2],
      structureIds: [
        "rectum",
        "external-anal-sphincter",
        "left-puborectalis",
        "right-puborectalis",
        "left-pubococcygeus",
        "right-pubococcygeus",
        "left-iliococcygeus",
        "right-iliococcygeus",
        "left-coccygeus",
        "right-coccygeus",
      ],
      focus: true,
    },
    {
      name: "Sphincter and sling",
      direction: [0.55, -0.75, -0.7],
      structureIds: [
        "external-anal-sphincter",
        "left-puborectalis",
        "right-puborectalis",
        "rectum",
      ],
      focus: true,
    },
  ],
  structures: [
    {
      id: "rectum",
      label: "Rectum",
      group: "Rectum and sphincter",
      color: "#c98872",
      description:
        "The last 12 to 15 cm of the large intestine. It stores stool and signals when it is full.",
    },
    {
      id: "external-anal-sphincter",
      label: "External anal sphincter",
      group: "Rectum and sphincter",
      color: "#a34a4a",
      description:
        "A ring of muscle around the anal canal that you control. It holds stool in until you choose to let go.",
    },
    {
      id: "left-puborectalis",
      label: "Left puborectalis",
      group: "Pelvic floor",
      color: "#c25b5b",
      description:
        "A sling from the pubic bone around the back of the rectum. It pulls the rectum forward into a bend that helps keep it closed.",
    },
    {
      id: "right-puborectalis",
      label: "Right puborectalis",
      group: "Pelvic floor",
      color: "#c25b5b",
      description:
        "A sling from the pubic bone around the back of the rectum. It pulls the rectum forward into a bend that helps keep it closed.",
    },
    {
      id: "left-pubococcygeus",
      label: "Left pubococcygeus",
      group: "Pelvic floor",
      color: "#cf7a6a",
      description:
        "The front part of the levator ani, the main muscle of the pelvic floor.",
    },
    {
      id: "right-pubococcygeus",
      label: "Right pubococcygeus",
      group: "Pelvic floor",
      color: "#cf7a6a",
      description:
        "The front part of the levator ani, the main muscle of the pelvic floor.",
    },
    {
      id: "left-iliococcygeus",
      label: "Left iliococcygeus",
      group: "Pelvic floor",
      color: "#d99580",
      description:
        "The broad back part of the levator ani. It lifts the pelvic floor.",
    },
    {
      id: "right-iliococcygeus",
      label: "Right iliococcygeus",
      group: "Pelvic floor",
      color: "#d99580",
      description:
        "The broad back part of the levator ani. It lifts the pelvic floor.",
    },
    {
      id: "left-coccygeus",
      label: "Left coccygeus",
      group: "Pelvic floor",
      color: "#e0ab90",
      description:
        "A small muscle behind the levator ani that completes the pelvic floor.",
    },
    {
      id: "right-coccygeus",
      label: "Right coccygeus",
      group: "Pelvic floor",
      color: "#e0ab90",
      description:
        "A small muscle behind the levator ani that completes the pelvic floor.",
    },
    {
      id: "superior-rectal-artery",
      label: "Superior rectal artery",
      group: "Vessels",
      color: "#b8564c",
      description:
        "The main artery of the rectum, and the last branch of the inferior mesenteric artery.",
    },
    {
      id: "superior-rectal-vein",
      label: "Superior rectal vein",
      group: "Vessels",
      color: "#6d8db0",
      description:
        "Drains the upper rectum toward the liver. Lower veins drain straight to the heart, which affects how some rectal medicines act.",
    },
    {
      id: "sacrum",
      label: "Sacrum",
      group: "Neighbouring bones",
      color: "#e2d6b8",
      description:
        "The rectum follows its curve. The bone lies just behind it.",
    },
  ],
  attribution: {
    credit:
      "BodyParts3D / Anatomography, © The Database Center for Life Science. CC BY-SA 2.1 Japan. Adapted by OrganUI.",
    license: "CC BY-SA 2.1 JP",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/rectum.ATTRIBUTION.md",
  },
}

export type RectumProps = Omit<OrganViewerProps, "model">

export function Rectum(props: RectumProps) {
  return <OrganViewer model={rectumModel} {...props} />
}
