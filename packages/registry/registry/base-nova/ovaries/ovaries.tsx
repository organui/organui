import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const ovariesModel: OrganModel = {
  name: "Ovaries",
  src: "https://organui.com/models/ovaries.glb",
  bytes: 335768,
  defaultView: "Posterior",
  translucentIds: [
    "left-mesosalpinx",
    "right-mesosalpinx",
    "left-mesovarium",
    "right-mesovarium",
    "uterus",
    "cervix",
  ],
  views: [
    { name: "Posterior", direction: [0, 0.15, -1] },
    { name: "Anterior", direction: [0, 0.15, 1] },
    { name: "Superior", direction: [0, 1, -0.3] },
    {
      name: "Left ovary and tube",
      direction: [0.25, 0.3, -1],
      structureIds: [
        "left-ovary",
        "left-fimbriae",
        "left-infundibulum",
        "left-ampulla",
        "left-isthmus",
        "left-ovarian-ligament",
        "left-suspensory-ligament",
        "left-mesovarium",
        "left-mesosalpinx",
      ],
      focus: true,
    },
    {
      name: "Right ovary and tube",
      direction: [-0.25, 0.3, -1],
      structureIds: [
        "right-ovary",
        "right-fimbriae",
        "right-infundibulum",
        "right-ampulla",
        "right-isthmus",
        "right-ovarian-ligament",
        "right-suspensory-ligament",
        "right-mesovarium",
        "right-mesosalpinx",
      ],
      focus: true,
    },
  ],
  structures: [
    {
      id: "left-ovary",
      label: "Left ovary",
      group: "Ovaries",
      color: "#a184c4",
      description:
        "An almond-shaped gland about 3 cm long. It holds the egg follicles, releases an egg in most cycles and makes oestrogen and progesterone.",
    },
    {
      id: "right-ovary",
      label: "Right ovary",
      group: "Ovaries",
      color: "#9376b8",
      description:
        "An almond-shaped gland about 3 cm long. It holds the egg follicles, releases an egg in most cycles and makes oestrogen and progesterone.",
    },
    {
      id: "left-fimbriae",
      label: "Left fimbriae",
      group: "Fallopian tubes",
      color: "#b98345",
      description:
        "Finger-like fringes around the open end of the tube. They sweep over the ovary and draw a released egg inside.",
    },
    {
      id: "right-fimbriae",
      label: "Right fimbriae",
      group: "Fallopian tubes",
      color: "#b98345",
      description:
        "Finger-like fringes around the open end of the tube. They sweep over the ovary and draw a released egg inside.",
    },
    {
      id: "left-infundibulum",
      label: "Left infundibulum",
      group: "Fallopian tubes",
      color: "#cf9550",
      description:
        "The funnel-shaped outer end of the tube, which opens beside the ovary.",
    },
    {
      id: "right-infundibulum",
      label: "Right infundibulum",
      group: "Fallopian tubes",
      color: "#cf9550",
      description:
        "The funnel-shaped outer end of the tube, which opens beside the ovary.",
    },
    {
      id: "left-ampulla",
      label: "Left ampulla",
      group: "Fallopian tubes",
      color: "#e3b56f",
      description:
        "The widest and longest part of the tube, where fertilisation usually happens. Most ectopic pregnancies are here too.",
    },
    {
      id: "right-ampulla",
      label: "Right ampulla",
      group: "Fallopian tubes",
      color: "#e3b56f",
      description:
        "The widest and longest part of the tube, where fertilisation usually happens. Most ectopic pregnancies are here too.",
    },
    {
      id: "left-isthmus",
      label: "Left isthmus",
      group: "Fallopian tubes",
      color: "#d9a35f",
      description:
        "The narrow inner part of the tube, next to the uterus. It is the part usually closed in tubal ligation.",
    },
    {
      id: "right-isthmus",
      label: "Right isthmus",
      group: "Fallopian tubes",
      color: "#d9a35f",
      description:
        "The narrow inner part of the tube, next to the uterus. It is the part usually closed in tubal ligation.",
    },
    {
      id: "left-ovarian-ligament",
      label: "Left ovarian ligament",
      group: "Ligaments and folds",
      color: "#c9a0a8",
      description:
        "A cord that ties the ovary to the side of the uterus, just below the tube.",
    },
    {
      id: "right-ovarian-ligament",
      label: "Right ovarian ligament",
      group: "Ligaments and folds",
      color: "#c9a0a8",
      description:
        "A cord that ties the ovary to the side of the uterus, just below the tube.",
    },
    {
      id: "left-suspensory-ligament",
      label: "Left suspensory ligament of the ovary",
      group: "Ligaments and folds",
      color: "#b58fa8",
      description:
        "A fold that runs from the ovary up to the pelvic wall. The ovarian artery and vein travel inside it.",
    },
    {
      id: "right-suspensory-ligament",
      label: "Right suspensory ligament of the ovary",
      group: "Ligaments and folds",
      color: "#b58fa8",
      description:
        "A fold that runs from the ovary up to the pelvic wall. The ovarian artery and vein travel inside it.",
    },
    {
      id: "left-mesovarium",
      label: "Left mesovarium",
      group: "Ligaments and folds",
      color: "#d8bfd8",
      description:
        "The short fold of the broad ligament that attaches the ovary and carries vessels to it.",
    },
    {
      id: "right-mesovarium",
      label: "Right mesovarium",
      group: "Ligaments and folds",
      color: "#d8bfd8",
      description:
        "The short fold of the broad ligament that attaches the ovary and carries vessels to it.",
    },
    {
      id: "left-mesosalpinx",
      label: "Left mesosalpinx",
      group: "Ligaments and folds",
      color: "#e9c9a8",
      description:
        "The upper part of the broad ligament, hanging between the tube and the ovary.",
    },
    {
      id: "right-mesosalpinx",
      label: "Right mesosalpinx",
      group: "Ligaments and folds",
      color: "#e9c9a8",
      description:
        "The upper part of the broad ligament, hanging between the tube and the ovary.",
    },
    {
      id: "uterus",
      label: "Uterus",
      group: "Neighbouring organs",
      color: "#d9928c",
      description:
        "The tubes open into its upper corners. A fertilised egg implants in its lining.",
    },
    {
      id: "cervix",
      label: "Cervix",
      group: "Neighbouring organs",
      color: "#b97f86",
      description:
        "The lower, narrow end of the uterus, which opens into the vagina.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/ovaries.ATTRIBUTION.md",
  },
}

export type OvariesProps = Omit<OrganViewerProps, "model">

export function Ovaries(props: OvariesProps) {
  return <OrganViewer model={ovariesModel} {...props} />
}
