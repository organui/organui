import { conditionExamples } from "./_conditions"
import { organExamples } from "./_organs"

// Every documentation example by name, with its source in `<name>.tsx`.
// _preview.tsx loads the component; this file stays free of imports so
// server pages can read titles without bundling every example.
export type ExampleDefinition = {
  title: string
  lazy?: boolean
}

export const examples: Record<string, ExampleDefinition> = {
  "organ-viewer-demo": {
    title: "Organ viewer",
    lazy: true,
  },
  "organ-viewer-models": {
    title: "Any Model",
    lazy: true,
  },
  "condition-viewer-demo": {
    title: "Condition viewer",
    lazy: true,
  },
  "organ-tour-demo": {
    title: "Organ tour",
    file: "organ-tour-demo.tsx",
    lazy: true,
    render: async () => {
      const { Example } = await import("./organ-tour-demo")
      return <Example />
    },
  },
  ...Object.fromEntries(
    Object.entries({ ...organExamples, ...conditionExamples }).map(
      ([name, item]) => [name, { ...item, lazy: true }]
    )
  ),
  // The cell is built on the organ viewer but is not an organ.
  "cell-demo": {
    title: "Cell",
    lazy: true,
  },
  "cell-controls": {
    title: "Cell Controls",
    lazy: true,
  },
  "cell-controlled": {
    title: "Cell Controlled Selection",
    lazy: true,
  },
  "cell-with-anatomy": {
    title: "Cell With Anatomy Panel",
    lazy: true,
  },
  "anatomy-tree-state": { title: "Selection and Visibility" },
  "anatomy-tree-demo": { title: "Anatomy tree" },
  "body-map-value": { title: "Selected Regions" },
  "body-map-demo": { title: "Body map" },
  "ecg-trace-demo": { title: "ECG trace" },
  "scan-viewer-demo": {
    title: "Scan viewer",
    // Generating the head phantom blocks the main thread for 70–170 ms on a
    // laptop, several times that on a phone, so index cards wait for a click.
    lazy: true,
  },
  "vital-signs-demo": { title: "Vital signs" },
  "medication-schedule-tracking": { title: "Dose Tracking" },
  "medication-schedule-interactions": { title: "Interactions" },
  "medication-schedule-date-picker": { title: "With a Date Picker" },
  "medication-schedule-demo": { title: "Medication schedule" },
  "dna-helix-demo": {
    title: "DNA helix",
    lazy: true,
  },
  "molecule-viewer-demo": {
    title: "Molecule viewer",
    lazy: true,
  },
  "dermatome-map-demo": { title: "Dermatome map" },
  "patient-banner-demo": { title: "Patient banner" },
  "patient-banner-allergies": { title: "Allergy States" },
  "patient-banner-baby": { title: "A Baby" },
  "allergy-list-demo": { title: "Allergy list" },
  "allergy-list-states": { title: "Not Recorded and None Known" },
  "allergy-list-banner": { title: "With the Patient Banner" },
  "problem-list-demo": { title: "Problem list" },
  "problem-list-no-codes": { title: "Without Codes" },
  "problem-list-text-dates": { title: "Dates as Recorded" },
  "news2-chart-demo": { title: "NEWS2 chart" },
  "news2-chart-scale-2": { title: "SpO₂ Scale 2" },
  "news2-chart-incomplete": { title: "An Incomplete Set" },
  "lab-results-demo": { title: "Lab results table" },
  "age-demo": { title: "Age" },
  "z-scores-demo": { title: "Z-scores" },
  "fhir-demo": { title: "FHIR" },
  "reference-ranges-demo": { title: "Reference ranges" },
  "clinical-units-demo": { title: "Clinical units" },
  "body-measurements-demo": { title: "Body measurements" },
  "heartbeat-demo": { title: "heartbeat" },
  "ecg-grid-demo": { title: "ecg-grid" },
  "ecg-grid-color": { title: "ecg-grid-color" },
  "ecg-grid-size": { title: "ecg-grid-size" },
  "severity-demo": { title: "severity" },
  "ai-elements-demo": { title: "A clinical assistant" },
  "ai-disclaimer-demo": { title: "AI disclaimer" },
  "ai-disclaimer-reviewed": { title: "Reviewed" },
  "ai-note-demo": { title: "AI note" },
  "clinical-citation-demo": { title: "Clinical citation" },
  "clinical-sources-demo": { title: "Clinical sources" },
  "differential-list-demo": { title: "Differential list" },
  "clinician-review-demo": { title: "Clinician review" },
  "anatomy-tree-groups": { title: "Groups and Colours" },
  "anatomy-tree-hidden": { title: "Hidden Structures" },
  "body-map-front": { title: "One View" },
  "form-rhf-demo": { title: "Pain assessment form" },
  "body-map-form": { title: "In a Form" },
  "dermatome-map-results": { title: "Examination Results" },
  "dermatome-map-back": { title: "Back Only" },
  "dna-helix-strands": {
    title: "Strands and Controls",
    lazy: true,
  },
  "dna-helix-sequence": {
    title: "Your Own Sequence",
    lazy: true,
  },
  "dna-helix-still": {
    title: "Still",
    lazy: true,
  },
  "dna-helix-controlled": {
    title: "Controlled Selection",
    lazy: true,
  },
  "ecg-trace-rate": { title: "Heart Rate" },
  "ecg-trace-recorded": { title: "Recorded Strip" },
  "ecg-trace-paper": { title: "Paper Speed and Gain" },
  "scan-viewer-controlled": { title: "Controlled Slice and Window" },
  "scan-viewer-dicom": { title: "Open DICOM Files" },
  "scan-viewer-controls": { title: "Controls and Presets" },
  "lab-results-flags": { title: "Text Results and Lab Flags" },
  "lab-results-no-trend": { title: "Without Trends" },
  "medication-schedule-simple": { title: "One Medication" },
  "medication-schedule-read-only": { title: "Read-only" },
  "molecule-viewer-selection": {
    title: "Residue Selection",
    lazy: true,
  },
  "molecule-viewer-spacefill": {
    title: "Spacefill",
    lazy: true,
  },
  "molecule-viewer-controls": {
    title: "Controls and Sequence",
    lazy: true,
  },
  "vital-signs-fahrenheit": { title: "Fahrenheit and Chosen Vitals" },
  "vital-signs-targets": { title: "Target Ranges" },
}
