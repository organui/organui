import {
  OrganViewer,
  type OrganModel,
  type OrganViewerProps,
} from "@/components/organ-viewer"

// Built by scripts/models/atlas.ts in organui/organui. The GLB is hosted by
// organui.com under its own licence; see attribution.source.
export const uretersModel: OrganModel = {
  name: "Ureters",
  src: "https://organui.com/models/ureters.glb",
  bytes: 565352,
  defaultView: "Anterior",
  translucentIds: ["left-kidney", "right-kidney", "bladder"],
  views: [
    { name: "Anterior", direction: [0, 0, 1] },
    { name: "Posterior", direction: [0, 0, -1] },
    { name: "Left lateral", direction: [1, 0, 0] },
    {
      name: "Left renal pelvis",
      direction: [0, 0.1, 1],
      structureIds: [
        "left-renal-pelvis",
        "left-major-calyces",
        "left-minor-calyces",
      ],
      focus: true,
    },
    {
      name: "Openings into the bladder",
      direction: [0, 0.78, -1],
      structureIds: ["bladder", "trigone", "ureteral-orifices"],
    },
  ],
  structures: [
    {
      id: "left-ureter",
      label: "Left ureter",
      group: "Left side",
      color: "#dfb45c",
      description:
        "A muscular tube about 25 cm long. Waves of squeezing push urine down it to the bladder, even when you lie flat.",
    },
    {
      id: "left-renal-pelvis",
      label: "Left renal pelvis",
      group: "Left side",
      color: "#d98f4e",
      description:
        "The funnel where the calyces join and the ureter begins. This junction is one of three narrow points where stones lodge.",
    },
    {
      id: "left-major-calyces",
      label: "Left major calyces",
      group: "Left side",
      color: "#c97a5a",
      description: "Larger branches that gather urine from the minor calyces.",
    },
    {
      id: "left-minor-calyces",
      label: "Left minor calyces",
      group: "Left side",
      color: "#b8675f",
      description:
        "Small cups that catch urine as it leaves the kidney tissue.",
    },
    {
      id: "left-kidney",
      label: "Left kidney",
      group: "Kidneys and bladder",
      color: "#b0605a",
      description:
        "Filters the blood and makes urine, which drains into the calyces.",
    },
    {
      id: "right-ureter",
      label: "Right ureter",
      group: "Right side",
      color: "#d3a54c",
      description:
        "A muscular tube about 25 cm long. Waves of squeezing push urine down it to the bladder, even when you lie flat.",
    },
    {
      id: "right-renal-pelvis",
      label: "Right renal pelvis",
      group: "Right side",
      color: "#d98f4e",
      description:
        "The funnel where the calyces join and the ureter begins. This junction is one of three narrow points where stones lodge.",
    },
    {
      id: "right-major-calyces",
      label: "Right major calyces",
      group: "Right side",
      color: "#c97a5a",
      description: "Larger branches that gather urine from the minor calyces.",
    },
    {
      id: "right-minor-calyces",
      label: "Right minor calyces",
      group: "Right side",
      color: "#b8675f",
      description:
        "Small cups that catch urine as it leaves the kidney tissue.",
    },
    {
      id: "right-kidney",
      label: "Right kidney",
      group: "Kidneys and bladder",
      color: "#b0605a",
      description:
        "Filters the blood and makes urine, which drains into the calyces.",
    },
    {
      id: "bladder",
      label: "Urinary bladder",
      group: "Kidneys and bladder",
      color: "#d6c27a",
      description:
        "Stores urine. The ureters enter through its back wall at a slant, which stops urine flowing back up as it fills.",
    },
    {
      id: "trigone",
      label: "Trigone",
      group: "Kidneys and bladder",
      color: "#b98a4a",
      description:
        "The smooth triangle on the bladder floor between the two ureter openings and the urethra.",
    },
    {
      id: "ureteral-orifices",
      label: "Ureteral orifices",
      group: "Kidneys and bladder",
      color: "#8a4f3a",
      description:
        "Where the ureters open into the bladder, the narrowest point and the most common place for a stone to stick.",
    },
  ],
  attribution: {
    credit:
      "HuBMAP Human Reference Atlas 3D Reference Object Library (Kristen Browne, Heidi Schlehlein et al.), CC BY 4.0. Adapted by OrganUI.",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/ureters.ATTRIBUTION.md",
  },
}

export type UretersProps = Omit<OrganViewerProps, "model">

export function Ureters(props: UretersProps) {
  return <OrganViewer model={uretersModel} {...props} />
}
