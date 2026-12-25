"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import { useExampleHydrated } from "@/components/component-preview-tabs"

// Each example hydrates with its own chunk, which can come after the page.
// Reporting it marks the preview data-hydrated, which browser tests wait for:
// a click or keystroke before hydration does nothing.
function ready({ Example }: { Example: ComponentType }) {
  return function Hydrated() {
    useExampleHydrated()
    return <Example />
  }
}

// Every example by name, each its own chunk. Server code reads titles from
// _examples.tsx and never imports an example, so a page's JavaScript holds
// only the examples it renders, and next/dynamic preloads those with the page.
// tests/examples.test.ts keeps this map in step with _examples.tsx.
const examples: Record<string, ComponentType> = {
  "abdominal-aortic-aneurysm-controlled": dynamic(() =>
    import("./abdominal-aortic-aneurysm-controlled").then(ready)
  ),
  "abdominal-aortic-aneurysm-demo": dynamic(() =>
    import("./abdominal-aortic-aneurysm-demo").then(ready)
  ),
  "abdominal-aortic-aneurysm-without-panel": dynamic(() =>
    import("./abdominal-aortic-aneurysm-without-panel").then(ready)
  ),
  "acl-rupture-controlled": dynamic(() =>
    import("./acl-rupture-controlled").then(ready)
  ),
  "acl-rupture-demo": dynamic(() => import("./acl-rupture-demo").then(ready)),
  "acl-rupture-without-panel": dynamic(() =>
    import("./acl-rupture-without-panel").then(ready)
  ),
  "acute-angle-closure-glaucoma-controlled": dynamic(() =>
    import("./acute-angle-closure-glaucoma-controlled").then(ready)
  ),
  "acute-angle-closure-glaucoma-demo": dynamic(() =>
    import("./acute-angle-closure-glaucoma-demo").then(ready)
  ),
  "acute-angle-closure-glaucoma-without-panel": dynamic(() =>
    import("./acute-angle-closure-glaucoma-without-panel").then(ready)
  ),
  "acute-appendicitis-controlled": dynamic(() =>
    import("./acute-appendicitis-controlled").then(ready)
  ),
  "acute-appendicitis-demo": dynamic(() =>
    import("./acute-appendicitis-demo").then(ready)
  ),
  "acute-appendicitis-without-panel": dynamic(() =>
    import("./acute-appendicitis-without-panel").then(ready)
  ),
  "acute-otitis-media-controlled": dynamic(() =>
    import("./acute-otitis-media-controlled").then(ready)
  ),
  "acute-otitis-media-demo": dynamic(() =>
    import("./acute-otitis-media-demo").then(ready)
  ),
  "acute-otitis-media-without-panel": dynamic(() =>
    import("./acute-otitis-media-without-panel").then(ready)
  ),
  "addisons-disease-controlled": dynamic(() =>
    import("./addisons-disease-controlled").then(ready)
  ),
  "addisons-disease-demo": dynamic(() =>
    import("./addisons-disease-demo").then(ready)
  ),
  "addisons-disease-without-panel": dynamic(() =>
    import("./addisons-disease-without-panel").then(ready)
  ),
  "adrenals-controlled": dynamic(() =>
    import("./adrenals-controlled").then(ready)
  ),
  "adrenals-controls": dynamic(() => import("./adrenals-controls").then(ready)),
  "adrenals-demo": dynamic(() => import("./adrenals-demo").then(ready)),
  "adrenals-with-anatomy": dynamic(() =>
    import("./adrenals-with-anatomy").then(ready)
  ),
  "age-demo": dynamic(() => import("./age-demo").then(ready)),
  "ai-disclaimer-demo": dynamic(() =>
    import("./ai-disclaimer-demo").then(ready)
  ),
  "ai-disclaimer-reviewed": dynamic(() =>
    import("./ai-disclaimer-reviewed").then(ready)
  ),
  "ai-elements-demo": dynamic(() => import("./ai-elements-demo").then(ready)),
  "ai-note-demo": dynamic(() => import("./ai-note-demo").then(ready)),
  "allergy-list-banner": dynamic(() =>
    import("./allergy-list-banner").then(ready)
  ),
  "allergy-list-demo": dynamic(() => import("./allergy-list-demo").then(ready)),
  "allergy-list-states": dynamic(() =>
    import("./allergy-list-states").then(ready)
  ),
  "anatomy-tree-demo": dynamic(() => import("./anatomy-tree-demo").then(ready)),
  "anatomy-tree-groups": dynamic(() =>
    import("./anatomy-tree-groups").then(ready)
  ),
  "anatomy-tree-hidden": dynamic(() =>
    import("./anatomy-tree-hidden").then(ready)
  ),
  "anatomy-tree-state": dynamic(() =>
    import("./anatomy-tree-state").then(ready)
  ),
  "appendix-controlled": dynamic(() =>
    import("./appendix-controlled").then(ready)
  ),
  "appendix-controls": dynamic(() => import("./appendix-controls").then(ready)),
  "appendix-demo": dynamic(() => import("./appendix-demo").then(ready)),
  "appendix-with-anatomy": dynamic(() =>
    import("./appendix-with-anatomy").then(ready)
  ),
  "autoimmune-hepatitis-controlled": dynamic(() =>
    import("./autoimmune-hepatitis-controlled").then(ready)
  ),
  "autoimmune-hepatitis-demo": dynamic(() =>
    import("./autoimmune-hepatitis-demo").then(ready)
  ),
  "autoimmune-hepatitis-without-panel": dynamic(() =>
    import("./autoimmune-hepatitis-without-panel").then(ready)
  ),
  "benign-prostatic-hyperplasia-controlled": dynamic(() =>
    import("./benign-prostatic-hyperplasia-controlled").then(ready)
  ),
  "benign-prostatic-hyperplasia-demo": dynamic(() =>
    import("./benign-prostatic-hyperplasia-demo").then(ready)
  ),
  "benign-prostatic-hyperplasia-without-panel": dynamic(() =>
    import("./benign-prostatic-hyperplasia-without-panel").then(ready)
  ),
  "bladder-controlled": dynamic(() =>
    import("./bladder-controlled").then(ready)
  ),
  "bladder-controls": dynamic(() => import("./bladder-controls").then(ready)),
  "bladder-demo": dynamic(() => import("./bladder-demo").then(ready)),
  "bladder-with-anatomy": dynamic(() =>
    import("./bladder-with-anatomy").then(ready)
  ),
  "body-map-demo": dynamic(() => import("./body-map-demo").then(ready)),
  "body-map-form": dynamic(() => import("./body-map-form").then(ready)),
  "body-map-front": dynamic(() => import("./body-map-front").then(ready)),
  "body-map-value": dynamic(() => import("./body-map-value").then(ready)),
  "body-measurements-demo": dynamic(() =>
    import("./body-measurements-demo").then(ready)
  ),
  "brain-controlled": dynamic(() => import("./brain-controlled").then(ready)),
  "brain-controls": dynamic(() => import("./brain-controls").then(ready)),
  "brain-demo": dynamic(() => import("./brain-demo").then(ready)),
  "brain-with-anatomy": dynamic(() =>
    import("./brain-with-anatomy").then(ready)
  ),
  "breast-cancer-controlled": dynamic(() =>
    import("./breast-cancer-controlled").then(ready)
  ),
  "breast-cancer-demo": dynamic(() =>
    import("./breast-cancer-demo").then(ready)
  ),
  "breast-cancer-without-panel": dynamic(() =>
    import("./breast-cancer-without-panel").then(ready)
  ),
  "breast-controlled": dynamic(() => import("./breast-controlled").then(ready)),
  "breast-controls": dynamic(() => import("./breast-controls").then(ready)),
  "breast-demo": dynamic(() => import("./breast-demo").then(ready)),
  "breast-with-anatomy": dynamic(() =>
    import("./breast-with-anatomy").then(ready)
  ),
  "cell-controlled": dynamic(() => import("./cell-controlled").then(ready)),
  "cell-controls": dynamic(() => import("./cell-controls").then(ready)),
  "cell-demo": dynamic(() => import("./cell-demo").then(ready)),
  "cell-with-anatomy": dynamic(() => import("./cell-with-anatomy").then(ready)),
  "clinical-citation-demo": dynamic(() =>
    import("./clinical-citation-demo").then(ready)
  ),
  "clinical-sources-demo": dynamic(() =>
    import("./clinical-sources-demo").then(ready)
  ),
  "clinical-units-demo": dynamic(() =>
    import("./clinical-units-demo").then(ready)
  ),
  "clinician-review-demo": dynamic(() =>
    import("./clinician-review-demo").then(ready)
  ),
  "condition-viewer-demo": dynamic(() =>
    import("./condition-viewer-demo").then(ready)
  ),
  "crohns-disease-controlled": dynamic(() =>
    import("./crohns-disease-controlled").then(ready)
  ),
  "crohns-disease-demo": dynamic(() =>
    import("./crohns-disease-demo").then(ready)
  ),
  "crohns-disease-without-panel": dynamic(() =>
    import("./crohns-disease-without-panel").then(ready)
  ),
  "dermatome-map-back": dynamic(() =>
    import("./dermatome-map-back").then(ready)
  ),
  "dermatome-map-demo": dynamic(() =>
    import("./dermatome-map-demo").then(ready)
  ),
  "dermatome-map-results": dynamic(() =>
    import("./dermatome-map-results").then(ready)
  ),
  "diaphragm-controlled": dynamic(() =>
    import("./diaphragm-controlled").then(ready)
  ),
  "diaphragm-controls": dynamic(() =>
    import("./diaphragm-controls").then(ready)
  ),
  "diaphragm-demo": dynamic(() => import("./diaphragm-demo").then(ready)),
  "diaphragm-with-anatomy": dynamic(() =>
    import("./diaphragm-with-anatomy").then(ready)
  ),
  "differential-list-demo": dynamic(() =>
    import("./differential-list-demo").then(ready)
  ),
  "dna-helix-controlled": dynamic(() =>
    import("./dna-helix-controlled").then(ready)
  ),
  "dna-helix-demo": dynamic(() => import("./dna-helix-demo").then(ready)),
  "dna-helix-sequence": dynamic(() =>
    import("./dna-helix-sequence").then(ready)
  ),
  "dna-helix-still": dynamic(() => import("./dna-helix-still").then(ready)),
  "dna-helix-strands": dynamic(() => import("./dna-helix-strands").then(ready)),
  "ear-controlled": dynamic(() => import("./ear-controlled").then(ready)),
  "ear-controls": dynamic(() => import("./ear-controls").then(ready)),
  "ear-demo": dynamic(() => import("./ear-demo").then(ready)),
  "ear-with-anatomy": dynamic(() => import("./ear-with-anatomy").then(ready)),
  "ecg-grid-color": dynamic(() => import("./ecg-grid-color").then(ready)),
  "ecg-grid-demo": dynamic(() => import("./ecg-grid-demo").then(ready)),
  "ecg-grid-size": dynamic(() => import("./ecg-grid-size").then(ready)),
  "ecg-trace-demo": dynamic(() => import("./ecg-trace-demo").then(ready)),
  "ecg-trace-paper": dynamic(() => import("./ecg-trace-paper").then(ready)),
  "ecg-trace-rate": dynamic(() => import("./ecg-trace-rate").then(ready)),
  "ecg-trace-recorded": dynamic(() =>
    import("./ecg-trace-recorded").then(ready)
  ),
  "ectopic-pregnancy-controlled": dynamic(() =>
    import("./ectopic-pregnancy-controlled").then(ready)
  ),
  "ectopic-pregnancy-demo": dynamic(() =>
    import("./ectopic-pregnancy-demo").then(ready)
  ),
  "ectopic-pregnancy-without-panel": dynamic(() =>
    import("./ectopic-pregnancy-without-panel").then(ready)
  ),
  "esophagus-controlled": dynamic(() =>
    import("./esophagus-controlled").then(ready)
  ),
  "esophagus-controls": dynamic(() =>
    import("./esophagus-controls").then(ready)
  ),
  "esophagus-demo": dynamic(() => import("./esophagus-demo").then(ready)),
  "esophagus-with-anatomy": dynamic(() =>
    import("./esophagus-with-anatomy").then(ready)
  ),
  "eye-controlled": dynamic(() => import("./eye-controlled").then(ready)),
  "eye-controls": dynamic(() => import("./eye-controls").then(ready)),
  "eye-demo": dynamic(() => import("./eye-demo").then(ready)),
  "eye-with-anatomy": dynamic(() => import("./eye-with-anatomy").then(ready)),
  "fhir-demo": dynamic(() => import("./fhir-demo").then(ready)),
  "form-rhf-demo": dynamic(() => import("./form-rhf-demo").then(ready)),
  "gallbladder-controlled": dynamic(() =>
    import("./gallbladder-controlled").then(ready)
  ),
  "gallbladder-controls": dynamic(() =>
    import("./gallbladder-controls").then(ready)
  ),
  "gallbladder-demo": dynamic(() => import("./gallbladder-demo").then(ready)),
  "gallbladder-with-anatomy": dynamic(() =>
    import("./gallbladder-with-anatomy").then(ready)
  ),
  "gallstone-disease-controlled": dynamic(() =>
    import("./gallstone-disease-controlled").then(ready)
  ),
  "gallstone-disease-demo": dynamic(() =>
    import("./gallstone-disease-demo").then(ready)
  ),
  "gallstone-disease-without-panel": dynamic(() =>
    import("./gallstone-disease-without-panel").then(ready)
  ),
  "graves-disease-controlled": dynamic(() =>
    import("./graves-disease-controlled").then(ready)
  ),
  "graves-disease-demo": dynamic(() =>
    import("./graves-disease-demo").then(ready)
  ),
  "graves-disease-without-panel": dynamic(() =>
    import("./graves-disease-without-panel").then(ready)
  ),
  "hair-controlled": dynamic(() => import("./hair-controlled").then(ready)),
  "hair-controls": dynamic(() => import("./hair-controls").then(ready)),
  "hair-demo": dynamic(() => import("./hair-demo").then(ready)),
  "hair-with-anatomy": dynamic(() => import("./hair-with-anatomy").then(ready)),
  "heart-controlled": dynamic(() => import("./heart-controlled").then(ready)),
  "heart-controls": dynamic(() => import("./heart-controls").then(ready)),
  "heart-demo": dynamic(() => import("./heart-demo").then(ready)),
  "heart-with-anatomy": dynamic(() =>
    import("./heart-with-anatomy").then(ready)
  ),
  "heartbeat-demo": dynamic(() => import("./heartbeat-demo").then(ready)),
  "hodgkin-lymphoma-controlled": dynamic(() =>
    import("./hodgkin-lymphoma-controlled").then(ready)
  ),
  "hodgkin-lymphoma-demo": dynamic(() =>
    import("./hodgkin-lymphoma-demo").then(ready)
  ),
  "hodgkin-lymphoma-without-panel": dynamic(() =>
    import("./hodgkin-lymphoma-without-panel").then(ready)
  ),
  "intestines-controlled": dynamic(() =>
    import("./intestines-controlled").then(ready)
  ),
  "intestines-controls": dynamic(() =>
    import("./intestines-controls").then(ready)
  ),
  "intestines-demo": dynamic(() => import("./intestines-demo").then(ready)),
  "intestines-with-anatomy": dynamic(() =>
    import("./intestines-with-anatomy").then(ready)
  ),
  "ischaemic-stroke-controlled": dynamic(() =>
    import("./ischaemic-stroke-controlled").then(ready)
  ),
  "ischaemic-stroke-demo": dynamic(() =>
    import("./ischaemic-stroke-demo").then(ready)
  ),
  "ischaemic-stroke-without-panel": dynamic(() =>
    import("./ischaemic-stroke-without-panel").then(ready)
  ),
  "joints-controlled": dynamic(() => import("./joints-controlled").then(ready)),
  "joints-controls": dynamic(() => import("./joints-controls").then(ready)),
  "joints-demo": dynamic(() => import("./joints-demo").then(ready)),
  "joints-with-anatomy": dynamic(() =>
    import("./joints-with-anatomy").then(ready)
  ),
  "kidney-stones-controlled": dynamic(() =>
    import("./kidney-stones-controlled").then(ready)
  ),
  "kidney-stones-demo": dynamic(() =>
    import("./kidney-stones-demo").then(ready)
  ),
  "kidney-stones-without-panel": dynamic(() =>
    import("./kidney-stones-without-panel").then(ready)
  ),
  "kidneys-controlled": dynamic(() =>
    import("./kidneys-controlled").then(ready)
  ),
  "kidneys-controls": dynamic(() => import("./kidneys-controls").then(ready)),
  "kidneys-demo": dynamic(() => import("./kidneys-demo").then(ready)),
  "kidneys-with-anatomy": dynamic(() =>
    import("./kidneys-with-anatomy").then(ready)
  ),
  "lab-results-demo": dynamic(() => import("./lab-results-demo").then(ready)),
  "lab-results-flags": dynamic(() => import("./lab-results-flags").then(ready)),
  "lab-results-no-trend": dynamic(() =>
    import("./lab-results-no-trend").then(ready)
  ),
  "laryngeal-cancer-controlled": dynamic(() =>
    import("./laryngeal-cancer-controlled").then(ready)
  ),
  "laryngeal-cancer-demo": dynamic(() =>
    import("./laryngeal-cancer-demo").then(ready)
  ),
  "laryngeal-cancer-without-panel": dynamic(() =>
    import("./laryngeal-cancer-without-panel").then(ready)
  ),
  "larynx-controlled": dynamic(() => import("./larynx-controlled").then(ready)),
  "larynx-controls": dynamic(() => import("./larynx-controls").then(ready)),
  "larynx-demo": dynamic(() => import("./larynx-demo").then(ready)),
  "larynx-with-anatomy": dynamic(() =>
    import("./larynx-with-anatomy").then(ready)
  ),
  "liver-controlled": dynamic(() => import("./liver-controlled").then(ready)),
  "liver-controls": dynamic(() => import("./liver-controls").then(ready)),
  "liver-demo": dynamic(() => import("./liver-demo").then(ready)),
  "liver-lobule-controlled": dynamic(() =>
    import("./liver-lobule-controlled").then(ready)
  ),
  "liver-lobule-controls": dynamic(() =>
    import("./liver-lobule-controls").then(ready)
  ),
  "liver-lobule-demo": dynamic(() => import("./liver-lobule-demo").then(ready)),
  "liver-lobule-with-anatomy": dynamic(() =>
    import("./liver-lobule-with-anatomy").then(ready)
  ),
  "liver-with-anatomy": dynamic(() =>
    import("./liver-with-anatomy").then(ready)
  ),
  "lobar-pneumonia-controlled": dynamic(() =>
    import("./lobar-pneumonia-controlled").then(ready)
  ),
  "lobar-pneumonia-demo": dynamic(() =>
    import("./lobar-pneumonia-demo").then(ready)
  ),
  "lobar-pneumonia-without-panel": dynamic(() =>
    import("./lobar-pneumonia-without-panel").then(ready)
  ),
  "lumbar-disc-herniation-controlled": dynamic(() =>
    import("./lumbar-disc-herniation-controlled").then(ready)
  ),
  "lumbar-disc-herniation-demo": dynamic(() =>
    import("./lumbar-disc-herniation-demo").then(ready)
  ),
  "lumbar-disc-herniation-without-panel": dynamic(() =>
    import("./lumbar-disc-herniation-without-panel").then(ready)
  ),
  "lungs-controlled": dynamic(() => import("./lungs-controlled").then(ready)),
  "lungs-controls": dynamic(() => import("./lungs-controls").then(ready)),
  "lungs-demo": dynamic(() => import("./lungs-demo").then(ready)),
  "lungs-with-anatomy": dynamic(() =>
    import("./lungs-with-anatomy").then(ready)
  ),
  "lymph-controlled": dynamic(() => import("./lymph-controlled").then(ready)),
  "lymph-controls": dynamic(() => import("./lymph-controls").then(ready)),
  "lymph-demo": dynamic(() => import("./lymph-demo").then(ready)),
  "lymph-with-anatomy": dynamic(() =>
    import("./lymph-with-anatomy").then(ready)
  ),
  "medication-schedule-date-picker": dynamic(() =>
    import("./medication-schedule-date-picker").then(ready)
  ),
  "medication-schedule-demo": dynamic(() =>
    import("./medication-schedule-demo").then(ready)
  ),
  "medication-schedule-interactions": dynamic(() =>
    import("./medication-schedule-interactions").then(ready)
  ),
  "medication-schedule-read-only": dynamic(() =>
    import("./medication-schedule-read-only").then(ready)
  ),
  "medication-schedule-simple": dynamic(() =>
    import("./medication-schedule-simple").then(ready)
  ),
  "medication-schedule-tracking": dynamic(() =>
    import("./medication-schedule-tracking").then(ready)
  ),
  "melanoma-controlled": dynamic(() =>
    import("./melanoma-controlled").then(ready)
  ),
  "melanoma-demo": dynamic(() => import("./melanoma-demo").then(ready)),
  "melanoma-without-panel": dynamic(() =>
    import("./melanoma-without-panel").then(ready)
  ),
  "molecule-viewer-controls": dynamic(() =>
    import("./molecule-viewer-controls").then(ready)
  ),
  "molecule-viewer-demo": dynamic(() =>
    import("./molecule-viewer-demo").then(ready)
  ),
  "molecule-viewer-selection": dynamic(() =>
    import("./molecule-viewer-selection").then(ready)
  ),
  "molecule-viewer-spacefill": dynamic(() =>
    import("./molecule-viewer-spacefill").then(ready)
  ),
  "muscles-controlled": dynamic(() =>
    import("./muscles-controlled").then(ready)
  ),
  "muscles-controls": dynamic(() => import("./muscles-controls").then(ready)),
  "muscles-demo": dynamic(() => import("./muscles-demo").then(ready)),
  "muscles-with-anatomy": dynamic(() =>
    import("./muscles-with-anatomy").then(ready)
  ),
  "myasthenia-gravis-controlled": dynamic(() =>
    import("./myasthenia-gravis-controlled").then(ready)
  ),
  "myasthenia-gravis-demo": dynamic(() =>
    import("./myasthenia-gravis-demo").then(ready)
  ),
  "myasthenia-gravis-without-panel": dynamic(() =>
    import("./myasthenia-gravis-without-panel").then(ready)
  ),
  "myocardial-infarction-controlled": dynamic(() =>
    import("./myocardial-infarction-controlled").then(ready)
  ),
  "myocardial-infarction-demo": dynamic(() =>
    import("./myocardial-infarction-demo").then(ready)
  ),
  "myocardial-infarction-without-panel": dynamic(() =>
    import("./myocardial-infarction-without-panel").then(ready)
  ),
  "nails-controlled": dynamic(() => import("./nails-controlled").then(ready)),
  "nails-controls": dynamic(() => import("./nails-controls").then(ready)),
  "nails-demo": dynamic(() => import("./nails-demo").then(ready)),
  "nails-with-anatomy": dynamic(() =>
    import("./nails-with-anatomy").then(ready)
  ),
  "nerves-controlled": dynamic(() => import("./nerves-controlled").then(ready)),
  "nerves-controls": dynamic(() => import("./nerves-controls").then(ready)),
  "nerves-demo": dynamic(() => import("./nerves-demo").then(ready)),
  "nerves-with-anatomy": dynamic(() =>
    import("./nerves-with-anatomy").then(ready)
  ),
  "news2-chart-demo": dynamic(() => import("./news2-chart-demo").then(ready)),
  "news2-chart-incomplete": dynamic(() =>
    import("./news2-chart-incomplete").then(ready)
  ),
  "news2-chart-scale-2": dynamic(() =>
    import("./news2-chart-scale-2").then(ready)
  ),
  "nose-controlled": dynamic(() => import("./nose-controlled").then(ready)),
  "nose-controls": dynamic(() => import("./nose-controls").then(ready)),
  "nose-demo": dynamic(() => import("./nose-demo").then(ready)),
  "nose-with-anatomy": dynamic(() => import("./nose-with-anatomy").then(ready)),
  "oesophageal-cancer-controlled": dynamic(() =>
    import("./oesophageal-cancer-controlled").then(ready)
  ),
  "oesophageal-cancer-demo": dynamic(() =>
    import("./oesophageal-cancer-demo").then(ready)
  ),
  "oesophageal-cancer-without-panel": dynamic(() =>
    import("./oesophageal-cancer-without-panel").then(ready)
  ),
  "organ-tour-demo": dynamic(() =>
    import("./organ-tour-demo").then((module) => module.Example)
  ),
  "organ-viewer-demo": dynamic(() => import("./organ-viewer-demo").then(ready)),
  "organ-viewer-models": dynamic(() =>
    import("./organ-viewer-models").then(ready)
  ),
  "pancreas-controlled": dynamic(() =>
    import("./pancreas-controlled").then(ready)
  ),
  "pancreas-controls": dynamic(() => import("./pancreas-controls").then(ready)),
  "pancreas-demo": dynamic(() => import("./pancreas-demo").then(ready)),
  "pancreas-with-anatomy": dynamic(() =>
    import("./pancreas-with-anatomy").then(ready)
  ),
  "pancreatic-cancer-controlled": dynamic(() =>
    import("./pancreatic-cancer-controlled").then(ready)
  ),
  "pancreatic-cancer-demo": dynamic(() =>
    import("./pancreatic-cancer-demo").then(ready)
  ),
  "pancreatic-cancer-without-panel": dynamic(() =>
    import("./pancreatic-cancer-without-panel").then(ready)
  ),
  "parathyroid-controlled": dynamic(() =>
    import("./parathyroid-controlled").then(ready)
  ),
  "parathyroid-controls": dynamic(() =>
    import("./parathyroid-controls").then(ready)
  ),
  "parathyroid-demo": dynamic(() => import("./parathyroid-demo").then(ready)),
  "parathyroid-with-anatomy": dynamic(() =>
    import("./parathyroid-with-anatomy").then(ready)
  ),
  "patient-banner-allergies": dynamic(() =>
    import("./patient-banner-allergies").then(ready)
  ),
  "patient-banner-baby": dynamic(() =>
    import("./patient-banner-baby").then(ready)
  ),
  "patient-banner-demo": dynamic(() =>
    import("./patient-banner-demo").then(ready)
  ),
  "peptic-ulcer-disease-controlled": dynamic(() =>
    import("./peptic-ulcer-disease-controlled").then(ready)
  ),
  "peptic-ulcer-disease-demo": dynamic(() =>
    import("./peptic-ulcer-disease-demo").then(ready)
  ),
  "peptic-ulcer-disease-without-panel": dynamic(() =>
    import("./peptic-ulcer-disease-without-panel").then(ready)
  ),
  "pharynx-controlled": dynamic(() =>
    import("./pharynx-controlled").then(ready)
  ),
  "pharynx-controls": dynamic(() => import("./pharynx-controls").then(ready)),
  "pharynx-demo": dynamic(() => import("./pharynx-demo").then(ready)),
  "pharynx-with-anatomy": dynamic(() =>
    import("./pharynx-with-anatomy").then(ready)
  ),
  "pineal-controlled": dynamic(() => import("./pineal-controlled").then(ready)),
  "pineal-controls": dynamic(() => import("./pineal-controls").then(ready)),
  "pineal-demo": dynamic(() => import("./pineal-demo").then(ready)),
  "pineal-with-anatomy": dynamic(() =>
    import("./pineal-with-anatomy").then(ready)
  ),
  "pituitary-adenoma-controlled": dynamic(() =>
    import("./pituitary-adenoma-controlled").then(ready)
  ),
  "pituitary-adenoma-demo": dynamic(() =>
    import("./pituitary-adenoma-demo").then(ready)
  ),
  "pituitary-adenoma-without-panel": dynamic(() =>
    import("./pituitary-adenoma-without-panel").then(ready)
  ),
  "pituitary-controlled": dynamic(() =>
    import("./pituitary-controlled").then(ready)
  ),
  "pituitary-controls": dynamic(() =>
    import("./pituitary-controls").then(ready)
  ),
  "pituitary-demo": dynamic(() => import("./pituitary-demo").then(ready)),
  "pituitary-with-anatomy": dynamic(() =>
    import("./pituitary-with-anatomy").then(ready)
  ),
  "primary-hyperparathyroidism-controlled": dynamic(() =>
    import("./primary-hyperparathyroidism-controlled").then(ready)
  ),
  "primary-hyperparathyroidism-demo": dynamic(() =>
    import("./primary-hyperparathyroidism-demo").then(ready)
  ),
  "primary-hyperparathyroidism-without-panel": dynamic(() =>
    import("./primary-hyperparathyroidism-without-panel").then(ready)
  ),
  "problem-list-demo": dynamic(() => import("./problem-list-demo").then(ready)),
  "problem-list-no-codes": dynamic(() =>
    import("./problem-list-no-codes").then(ready)
  ),
  "problem-list-text-dates": dynamic(() =>
    import("./problem-list-text-dates").then(ready)
  ),
  "ovaries-demo": dynamic(() => import("./ovaries-demo").then(ready)),
  "ovaries-controls": dynamic(() => import("./ovaries-controls").then(ready)),
  "ovaries-controlled": dynamic(() =>
    import("./ovaries-controlled").then(ready)
  ),
  "ovaries-with-anatomy": dynamic(() =>
    import("./ovaries-with-anatomy").then(ready)
  ),
  "testes-demo": dynamic(() => import("./testes-demo").then(ready)),
  "testes-controls": dynamic(() => import("./testes-controls").then(ready)),
  "testes-controlled": dynamic(() => import("./testes-controlled").then(ready)),
  "testes-with-anatomy": dynamic(() =>
    import("./testes-with-anatomy").then(ready)
  ),
  "trachea-demo": dynamic(() => import("./trachea-demo").then(ready)),
  "trachea-controls": dynamic(() => import("./trachea-controls").then(ready)),
  "trachea-controlled": dynamic(() =>
    import("./trachea-controlled").then(ready)
  ),
  "trachea-with-anatomy": dynamic(() =>
    import("./trachea-with-anatomy").then(ready)
  ),
  "penis-demo": dynamic(() => import("./penis-demo").then(ready)),
  "penis-controls": dynamic(() => import("./penis-controls").then(ready)),
  "penis-controlled": dynamic(() => import("./penis-controlled").then(ready)),
  "penis-with-anatomy": dynamic(() =>
    import("./penis-with-anatomy").then(ready)
  ),
  "ureters-demo": dynamic(() => import("./ureters-demo").then(ready)),
  "ureters-controls": dynamic(() => import("./ureters-controls").then(ready)),
  "ureters-controlled": dynamic(() =>
    import("./ureters-controlled").then(ready)
  ),
  "ureters-with-anatomy": dynamic(() =>
    import("./ureters-with-anatomy").then(ready)
  ),
  "urethra-demo": dynamic(() => import("./urethra-demo").then(ready)),
  "urethra-controls": dynamic(() => import("./urethra-controls").then(ready)),
  "urethra-controlled": dynamic(() =>
    import("./urethra-controlled").then(ready)
  ),
  "urethra-with-anatomy": dynamic(() =>
    import("./urethra-with-anatomy").then(ready)
  ),
  "rectum-demo": dynamic(() => import("./rectum-demo").then(ready)),
  "rectum-controls": dynamic(() => import("./rectum-controls").then(ready)),
  "rectum-controlled": dynamic(() => import("./rectum-controlled").then(ready)),
  "rectum-with-anatomy": dynamic(() =>
    import("./rectum-with-anatomy").then(ready)
  ),
  "placenta-demo": dynamic(() => import("./placenta-demo").then(ready)),
  "placenta-controls": dynamic(() => import("./placenta-controls").then(ready)),
  "placenta-controlled": dynamic(() =>
    import("./placenta-controlled").then(ready)
  ),
  "placenta-with-anatomy": dynamic(() =>
    import("./placenta-with-anatomy").then(ready)
  ),
  "bone-marrow-demo": dynamic(() => import("./bone-marrow-demo").then(ready)),
  "bone-marrow-controls": dynamic(() =>
    import("./bone-marrow-controls").then(ready)
  ),
  "bone-marrow-controlled": dynamic(() =>
    import("./bone-marrow-controlled").then(ready)
  ),
  "bone-marrow-with-anatomy": dynamic(() =>
    import("./bone-marrow-with-anatomy").then(ready)
  ),
  "lymphatic-system-demo": dynamic(() =>
    import("./lymphatic-system-demo").then(ready)
  ),
  "lymphatic-system-controls": dynamic(() =>
    import("./lymphatic-system-controls").then(ready)
  ),
  "lymphatic-system-controlled": dynamic(() =>
    import("./lymphatic-system-controlled").then(ready)
  ),
  "lymphatic-system-with-anatomy": dynamic(() =>
    import("./lymphatic-system-with-anatomy").then(ready)
  ),
  "tonsils-demo": dynamic(() => import("./tonsils-demo").then(ready)),
  "tonsils-controls": dynamic(() => import("./tonsils-controls").then(ready)),
  "tonsils-controlled": dynamic(() =>
    import("./tonsils-controlled").then(ready)
  ),
  "tonsils-with-anatomy": dynamic(() =>
    import("./tonsils-with-anatomy").then(ready)
  ),
  "prostate-controlled": dynamic(() =>
    import("./prostate-controlled").then(ready)
  ),
  "prostate-controls": dynamic(() => import("./prostate-controls").then(ready)),
  "prostate-demo": dynamic(() => import("./prostate-demo").then(ready)),
  "prostate-with-anatomy": dynamic(() =>
    import("./prostate-with-anatomy").then(ready)
  ),
  "reference-ranges-demo": dynamic(() =>
    import("./reference-ranges-demo").then(ready)
  ),
  "rheumatoid-arthritis-controlled": dynamic(() =>
    import("./rheumatoid-arthritis-controlled").then(ready)
  ),
  "rheumatoid-arthritis-demo": dynamic(() =>
    import("./rheumatoid-arthritis-demo").then(ready)
  ),
  "rheumatoid-arthritis-without-panel": dynamic(() =>
    import("./rheumatoid-arthritis-without-panel").then(ready)
  ),
  "salivary-glands-controlled": dynamic(() =>
    import("./salivary-glands-controlled").then(ready)
  ),
  "salivary-glands-controls": dynamic(() =>
    import("./salivary-glands-controls").then(ready)
  ),
  "salivary-glands-demo": dynamic(() =>
    import("./salivary-glands-demo").then(ready)
  ),
  "salivary-glands-with-anatomy": dynamic(() =>
    import("./salivary-glands-with-anatomy").then(ready)
  ),
  "scan-viewer-controlled": dynamic(() =>
    import("./scan-viewer-controlled").then(ready)
  ),
  "scan-viewer-controls": dynamic(() =>
    import("./scan-viewer-controls").then(ready)
  ),
  "scan-viewer-demo": dynamic(() => import("./scan-viewer-demo").then(ready)),
  "scan-viewer-dicom": dynamic(() => import("./scan-viewer-dicom").then(ready)),
  "severity-demo": dynamic(() => import("./severity-demo").then(ready)),
  "skeleton-controlled": dynamic(() =>
    import("./skeleton-controlled").then(ready)
  ),
  "skeleton-controls": dynamic(() => import("./skeleton-controls").then(ready)),
  "skeleton-demo": dynamic(() => import("./skeleton-demo").then(ready)),
  "skeleton-with-anatomy": dynamic(() =>
    import("./skeleton-with-anatomy").then(ready)
  ),
  "skin-controlled": dynamic(() => import("./skin-controlled").then(ready)),
  "skin-controls": dynamic(() => import("./skin-controls").then(ready)),
  "skin-demo": dynamic(() => import("./skin-demo").then(ready)),
  "skin-with-anatomy": dynamic(() => import("./skin-with-anatomy").then(ready)),
  "spinal-cord-controlled": dynamic(() =>
    import("./spinal-cord-controlled").then(ready)
  ),
  "spinal-cord-controls": dynamic(() =>
    import("./spinal-cord-controls").then(ready)
  ),
  "spinal-cord-demo": dynamic(() => import("./spinal-cord-demo").then(ready)),
  "spinal-cord-with-anatomy": dynamic(() =>
    import("./spinal-cord-with-anatomy").then(ready)
  ),
  "spleen-controlled": dynamic(() => import("./spleen-controlled").then(ready)),
  "spleen-controls": dynamic(() => import("./spleen-controls").then(ready)),
  "spleen-demo": dynamic(() => import("./spleen-demo").then(ready)),
  "spleen-with-anatomy": dynamic(() =>
    import("./spleen-with-anatomy").then(ready)
  ),
  "stomach-controlled": dynamic(() =>
    import("./stomach-controlled").then(ready)
  ),
  "stomach-controls": dynamic(() => import("./stomach-controls").then(ready)),
  "stomach-demo": dynamic(() => import("./stomach-demo").then(ready)),
  "stomach-with-anatomy": dynamic(() =>
    import("./stomach-with-anatomy").then(ready)
  ),
  "teeth-controlled": dynamic(() => import("./teeth-controlled").then(ready)),
  "teeth-controls": dynamic(() => import("./teeth-controls").then(ready)),
  "teeth-demo": dynamic(() => import("./teeth-demo").then(ready)),
  "teeth-with-anatomy": dynamic(() =>
    import("./teeth-with-anatomy").then(ready)
  ),
  "thymus-controlled": dynamic(() => import("./thymus-controlled").then(ready)),
  "thymus-controls": dynamic(() => import("./thymus-controls").then(ready)),
  "thymus-demo": dynamic(() => import("./thymus-demo").then(ready)),
  "thymus-with-anatomy": dynamic(() =>
    import("./thymus-with-anatomy").then(ready)
  ),
  "thyroid-controlled": dynamic(() =>
    import("./thyroid-controlled").then(ready)
  ),
  "thyroid-controls": dynamic(() => import("./thyroid-controls").then(ready)),
  "thyroid-demo": dynamic(() => import("./thyroid-demo").then(ready)),
  "thyroid-with-anatomy": dynamic(() =>
    import("./thyroid-with-anatomy").then(ready)
  ),
  "tongue-controlled": dynamic(() => import("./tongue-controlled").then(ready)),
  "tongue-controls": dynamic(() => import("./tongue-controls").then(ready)),
  "tongue-demo": dynamic(() => import("./tongue-demo").then(ready)),
  "tongue-with-anatomy": dynamic(() =>
    import("./tongue-with-anatomy").then(ready)
  ),
  "uterus-controlled": dynamic(() => import("./uterus-controlled").then(ready)),
  "uterus-controls": dynamic(() => import("./uterus-controls").then(ready)),
  "uterus-demo": dynamic(() => import("./uterus-demo").then(ready)),
  "uterus-with-anatomy": dynamic(() =>
    import("./uterus-with-anatomy").then(ready)
  ),
  "vessels-controlled": dynamic(() =>
    import("./vessels-controlled").then(ready)
  ),
  "vessels-controls": dynamic(() => import("./vessels-controls").then(ready)),
  "vessels-demo": dynamic(() => import("./vessels-demo").then(ready)),
  "vessels-with-anatomy": dynamic(() =>
    import("./vessels-with-anatomy").then(ready)
  ),
  "vestibular-controlled": dynamic(() =>
    import("./vestibular-controlled").then(ready)
  ),
  "vestibular-controls": dynamic(() =>
    import("./vestibular-controls").then(ready)
  ),
  "vestibular-demo": dynamic(() => import("./vestibular-demo").then(ready)),
  "vestibular-with-anatomy": dynamic(() =>
    import("./vestibular-with-anatomy").then(ready)
  ),
  "vital-signs-demo": dynamic(() => import("./vital-signs-demo").then(ready)),
  "vital-signs-fahrenheit": dynamic(() =>
    import("./vital-signs-fahrenheit").then(ready)
  ),
  "vital-signs-targets": dynamic(() =>
    import("./vital-signs-targets").then(ready)
  ),
  "z-scores-demo": dynamic(() => import("./z-scores-demo").then(ready)),
}

export function ExamplePreview({ name }: { name: string }) {
  const Example = examples[name]
  return Example ? <Example /> : null
}
