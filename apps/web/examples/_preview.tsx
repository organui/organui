"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"

// Every example by name, each its own chunk. Server code reads titles from
// _examples.tsx and never imports an example, so a page's JavaScript holds
// only the examples it renders, and next/dynamic preloads those with the page.
// tests/examples.test.ts keeps this map in step with _examples.tsx.
const examples: Record<string, ComponentType> = {
  "abdominal-aortic-aneurysm-controlled": dynamic(() =>
    import("./abdominal-aortic-aneurysm-controlled").then(
      (module) => module.Example
    )
  ),
  "abdominal-aortic-aneurysm-demo": dynamic(() =>
    import("./abdominal-aortic-aneurysm-demo").then((module) => module.Example)
  ),
  "abdominal-aortic-aneurysm-without-panel": dynamic(() =>
    import("./abdominal-aortic-aneurysm-without-panel").then(
      (module) => module.Example
    )
  ),
  "acl-rupture-controlled": dynamic(() =>
    import("./acl-rupture-controlled").then((module) => module.Example)
  ),
  "acl-rupture-demo": dynamic(() =>
    import("./acl-rupture-demo").then((module) => module.Example)
  ),
  "acl-rupture-without-panel": dynamic(() =>
    import("./acl-rupture-without-panel").then((module) => module.Example)
  ),
  "acute-angle-closure-glaucoma-controlled": dynamic(() =>
    import("./acute-angle-closure-glaucoma-controlled").then(
      (module) => module.Example
    )
  ),
  "acute-angle-closure-glaucoma-demo": dynamic(() =>
    import("./acute-angle-closure-glaucoma-demo").then(
      (module) => module.Example
    )
  ),
  "acute-angle-closure-glaucoma-without-panel": dynamic(() =>
    import("./acute-angle-closure-glaucoma-without-panel").then(
      (module) => module.Example
    )
  ),
  "acute-appendicitis-controlled": dynamic(() =>
    import("./acute-appendicitis-controlled").then((module) => module.Example)
  ),
  "acute-appendicitis-demo": dynamic(() =>
    import("./acute-appendicitis-demo").then((module) => module.Example)
  ),
  "acute-appendicitis-without-panel": dynamic(() =>
    import("./acute-appendicitis-without-panel").then(
      (module) => module.Example
    )
  ),
  "acute-otitis-media-controlled": dynamic(() =>
    import("./acute-otitis-media-controlled").then((module) => module.Example)
  ),
  "acute-otitis-media-demo": dynamic(() =>
    import("./acute-otitis-media-demo").then((module) => module.Example)
  ),
  "acute-otitis-media-without-panel": dynamic(() =>
    import("./acute-otitis-media-without-panel").then(
      (module) => module.Example
    )
  ),
  "addisons-disease-controlled": dynamic(() =>
    import("./addisons-disease-controlled").then((module) => module.Example)
  ),
  "addisons-disease-demo": dynamic(() =>
    import("./addisons-disease-demo").then((module) => module.Example)
  ),
  "addisons-disease-without-panel": dynamic(() =>
    import("./addisons-disease-without-panel").then((module) => module.Example)
  ),
  "adrenals-controlled": dynamic(() =>
    import("./adrenals-controlled").then((module) => module.Example)
  ),
  "adrenals-controls": dynamic(() =>
    import("./adrenals-controls").then((module) => module.Example)
  ),
  "adrenals-demo": dynamic(() =>
    import("./adrenals-demo").then((module) => module.Example)
  ),
  "adrenals-with-anatomy": dynamic(() =>
    import("./adrenals-with-anatomy").then((module) => module.Example)
  ),
  "age-demo": dynamic(() =>
    import("./age-demo").then((module) => module.Example)
  ),
  "ai-disclaimer-demo": dynamic(() =>
    import("./ai-disclaimer-demo").then((module) => module.Example)
  ),
  "ai-disclaimer-reviewed": dynamic(() =>
    import("./ai-disclaimer-reviewed").then((module) => module.Example)
  ),
  "ai-elements-demo": dynamic(() =>
    import("./ai-elements-demo").then((module) => module.Example)
  ),
  "ai-note-demo": dynamic(() =>
    import("./ai-note-demo").then((module) => module.Example)
  ),
  "allergy-list-banner": dynamic(() =>
    import("./allergy-list-banner").then((module) => module.Example)
  ),
  "allergy-list-demo": dynamic(() =>
    import("./allergy-list-demo").then((module) => module.Example)
  ),
  "allergy-list-states": dynamic(() =>
    import("./allergy-list-states").then((module) => module.Example)
  ),
  "anatomy-tree-demo": dynamic(() =>
    import("./anatomy-tree-demo").then((module) => module.Example)
  ),
  "anatomy-tree-groups": dynamic(() =>
    import("./anatomy-tree-groups").then((module) => module.Example)
  ),
  "anatomy-tree-hidden": dynamic(() =>
    import("./anatomy-tree-hidden").then((module) => module.Example)
  ),
  "anatomy-tree-state": dynamic(() =>
    import("./anatomy-tree-state").then((module) => module.Example)
  ),
  "appendix-controlled": dynamic(() =>
    import("./appendix-controlled").then((module) => module.Example)
  ),
  "appendix-controls": dynamic(() =>
    import("./appendix-controls").then((module) => module.Example)
  ),
  "appendix-demo": dynamic(() =>
    import("./appendix-demo").then((module) => module.Example)
  ),
  "appendix-with-anatomy": dynamic(() =>
    import("./appendix-with-anatomy").then((module) => module.Example)
  ),
  "autoimmune-hepatitis-controlled": dynamic(() =>
    import("./autoimmune-hepatitis-controlled").then((module) => module.Example)
  ),
  "autoimmune-hepatitis-demo": dynamic(() =>
    import("./autoimmune-hepatitis-demo").then((module) => module.Example)
  ),
  "autoimmune-hepatitis-without-panel": dynamic(() =>
    import("./autoimmune-hepatitis-without-panel").then(
      (module) => module.Example
    )
  ),
  "benign-prostatic-hyperplasia-controlled": dynamic(() =>
    import("./benign-prostatic-hyperplasia-controlled").then(
      (module) => module.Example
    )
  ),
  "benign-prostatic-hyperplasia-demo": dynamic(() =>
    import("./benign-prostatic-hyperplasia-demo").then(
      (module) => module.Example
    )
  ),
  "benign-prostatic-hyperplasia-without-panel": dynamic(() =>
    import("./benign-prostatic-hyperplasia-without-panel").then(
      (module) => module.Example
    )
  ),
  "bladder-controlled": dynamic(() =>
    import("./bladder-controlled").then((module) => module.Example)
  ),
  "bladder-controls": dynamic(() =>
    import("./bladder-controls").then((module) => module.Example)
  ),
  "bladder-demo": dynamic(() =>
    import("./bladder-demo").then((module) => module.Example)
  ),
  "bladder-with-anatomy": dynamic(() =>
    import("./bladder-with-anatomy").then((module) => module.Example)
  ),
  "body-map-demo": dynamic(() =>
    import("./body-map-demo").then((module) => module.Example)
  ),
  "body-map-form": dynamic(() =>
    import("./body-map-form").then((module) => module.Example)
  ),
  "body-map-front": dynamic(() =>
    import("./body-map-front").then((module) => module.Example)
  ),
  "body-map-value": dynamic(() =>
    import("./body-map-value").then((module) => module.Example)
  ),
  "body-measurements-demo": dynamic(() =>
    import("./body-measurements-demo").then((module) => module.Example)
  ),
  "brain-controlled": dynamic(() =>
    import("./brain-controlled").then((module) => module.Example)
  ),
  "brain-controls": dynamic(() =>
    import("./brain-controls").then((module) => module.Example)
  ),
  "brain-demo": dynamic(() =>
    import("./brain-demo").then((module) => module.Example)
  ),
  "brain-with-anatomy": dynamic(() =>
    import("./brain-with-anatomy").then((module) => module.Example)
  ),
  "breast-cancer-controlled": dynamic(() =>
    import("./breast-cancer-controlled").then((module) => module.Example)
  ),
  "breast-cancer-demo": dynamic(() =>
    import("./breast-cancer-demo").then((module) => module.Example)
  ),
  "breast-cancer-without-panel": dynamic(() =>
    import("./breast-cancer-without-panel").then((module) => module.Example)
  ),
  "breast-controlled": dynamic(() =>
    import("./breast-controlled").then((module) => module.Example)
  ),
  "breast-controls": dynamic(() =>
    import("./breast-controls").then((module) => module.Example)
  ),
  "breast-demo": dynamic(() =>
    import("./breast-demo").then((module) => module.Example)
  ),
  "breast-with-anatomy": dynamic(() =>
    import("./breast-with-anatomy").then((module) => module.Example)
  ),
  "cell-controlled": dynamic(() =>
    import("./cell-controlled").then((module) => module.Example)
  ),
  "cell-controls": dynamic(() =>
    import("./cell-controls").then((module) => module.Example)
  ),
  "cell-demo": dynamic(() =>
    import("./cell-demo").then((module) => module.Example)
  ),
  "cell-with-anatomy": dynamic(() =>
    import("./cell-with-anatomy").then((module) => module.Example)
  ),
  "clinical-citation-demo": dynamic(() =>
    import("./clinical-citation-demo").then((module) => module.Example)
  ),
  "clinical-sources-demo": dynamic(() =>
    import("./clinical-sources-demo").then((module) => module.Example)
  ),
  "clinical-units-demo": dynamic(() =>
    import("./clinical-units-demo").then((module) => module.Example)
  ),
  "clinician-review-demo": dynamic(() =>
    import("./clinician-review-demo").then((module) => module.Example)
  ),
  "condition-viewer-demo": dynamic(() =>
    import("./condition-viewer-demo").then((module) => module.Example)
  ),
  "crohns-disease-controlled": dynamic(() =>
    import("./crohns-disease-controlled").then((module) => module.Example)
  ),
  "crohns-disease-demo": dynamic(() =>
    import("./crohns-disease-demo").then((module) => module.Example)
  ),
  "crohns-disease-without-panel": dynamic(() =>
    import("./crohns-disease-without-panel").then((module) => module.Example)
  ),
  "dermatome-map-back": dynamic(() =>
    import("./dermatome-map-back").then((module) => module.Example)
  ),
  "dermatome-map-demo": dynamic(() =>
    import("./dermatome-map-demo").then((module) => module.Example)
  ),
  "dermatome-map-results": dynamic(() =>
    import("./dermatome-map-results").then((module) => module.Example)
  ),
  "diaphragm-controlled": dynamic(() =>
    import("./diaphragm-controlled").then((module) => module.Example)
  ),
  "diaphragm-controls": dynamic(() =>
    import("./diaphragm-controls").then((module) => module.Example)
  ),
  "diaphragm-demo": dynamic(() =>
    import("./diaphragm-demo").then((module) => module.Example)
  ),
  "diaphragm-with-anatomy": dynamic(() =>
    import("./diaphragm-with-anatomy").then((module) => module.Example)
  ),
  "differential-list-demo": dynamic(() =>
    import("./differential-list-demo").then((module) => module.Example)
  ),
  "dna-helix-controlled": dynamic(() =>
    import("./dna-helix-controlled").then((module) => module.Example)
  ),
  "dna-helix-demo": dynamic(() =>
    import("./dna-helix-demo").then((module) => module.Example)
  ),
  "dna-helix-sequence": dynamic(() =>
    import("./dna-helix-sequence").then((module) => module.Example)
  ),
  "dna-helix-still": dynamic(() =>
    import("./dna-helix-still").then((module) => module.Example)
  ),
  "dna-helix-strands": dynamic(() =>
    import("./dna-helix-strands").then((module) => module.Example)
  ),
  "ear-controlled": dynamic(() =>
    import("./ear-controlled").then((module) => module.Example)
  ),
  "ear-controls": dynamic(() =>
    import("./ear-controls").then((module) => module.Example)
  ),
  "ear-demo": dynamic(() =>
    import("./ear-demo").then((module) => module.Example)
  ),
  "ear-with-anatomy": dynamic(() =>
    import("./ear-with-anatomy").then((module) => module.Example)
  ),
  "ecg-grid-color": dynamic(() =>
    import("./ecg-grid-color").then((module) => module.Example)
  ),
  "ecg-grid-demo": dynamic(() =>
    import("./ecg-grid-demo").then((module) => module.Example)
  ),
  "ecg-grid-size": dynamic(() =>
    import("./ecg-grid-size").then((module) => module.Example)
  ),
  "ecg-trace-demo": dynamic(() =>
    import("./ecg-trace-demo").then((module) => module.Example)
  ),
  "ecg-trace-paper": dynamic(() =>
    import("./ecg-trace-paper").then((module) => module.Example)
  ),
  "ecg-trace-rate": dynamic(() =>
    import("./ecg-trace-rate").then((module) => module.Example)
  ),
  "ecg-trace-recorded": dynamic(() =>
    import("./ecg-trace-recorded").then((module) => module.Example)
  ),
  "ectopic-pregnancy-controlled": dynamic(() =>
    import("./ectopic-pregnancy-controlled").then((module) => module.Example)
  ),
  "ectopic-pregnancy-demo": dynamic(() =>
    import("./ectopic-pregnancy-demo").then((module) => module.Example)
  ),
  "ectopic-pregnancy-without-panel": dynamic(() =>
    import("./ectopic-pregnancy-without-panel").then((module) => module.Example)
  ),
  "esophagus-controlled": dynamic(() =>
    import("./esophagus-controlled").then((module) => module.Example)
  ),
  "esophagus-controls": dynamic(() =>
    import("./esophagus-controls").then((module) => module.Example)
  ),
  "esophagus-demo": dynamic(() =>
    import("./esophagus-demo").then((module) => module.Example)
  ),
  "esophagus-with-anatomy": dynamic(() =>
    import("./esophagus-with-anatomy").then((module) => module.Example)
  ),
  "eye-controlled": dynamic(() =>
    import("./eye-controlled").then((module) => module.Example)
  ),
  "eye-controls": dynamic(() =>
    import("./eye-controls").then((module) => module.Example)
  ),
  "eye-demo": dynamic(() =>
    import("./eye-demo").then((module) => module.Example)
  ),
  "eye-with-anatomy": dynamic(() =>
    import("./eye-with-anatomy").then((module) => module.Example)
  ),
  "fhir-demo": dynamic(() =>
    import("./fhir-demo").then((module) => module.Example)
  ),
  "form-rhf-demo": dynamic(() =>
    import("./form-rhf-demo").then((module) => module.Example)
  ),
  "gallbladder-controlled": dynamic(() =>
    import("./gallbladder-controlled").then((module) => module.Example)
  ),
  "gallbladder-controls": dynamic(() =>
    import("./gallbladder-controls").then((module) => module.Example)
  ),
  "gallbladder-demo": dynamic(() =>
    import("./gallbladder-demo").then((module) => module.Example)
  ),
  "gallbladder-with-anatomy": dynamic(() =>
    import("./gallbladder-with-anatomy").then((module) => module.Example)
  ),
  "gallstone-disease-controlled": dynamic(() =>
    import("./gallstone-disease-controlled").then((module) => module.Example)
  ),
  "gallstone-disease-demo": dynamic(() =>
    import("./gallstone-disease-demo").then((module) => module.Example)
  ),
  "gallstone-disease-without-panel": dynamic(() =>
    import("./gallstone-disease-without-panel").then((module) => module.Example)
  ),
  "graves-disease-controlled": dynamic(() =>
    import("./graves-disease-controlled").then((module) => module.Example)
  ),
  "graves-disease-demo": dynamic(() =>
    import("./graves-disease-demo").then((module) => module.Example)
  ),
  "graves-disease-without-panel": dynamic(() =>
    import("./graves-disease-without-panel").then((module) => module.Example)
  ),
  "hair-controlled": dynamic(() =>
    import("./hair-controlled").then((module) => module.Example)
  ),
  "hair-controls": dynamic(() =>
    import("./hair-controls").then((module) => module.Example)
  ),
  "hair-demo": dynamic(() =>
    import("./hair-demo").then((module) => module.Example)
  ),
  "hair-with-anatomy": dynamic(() =>
    import("./hair-with-anatomy").then((module) => module.Example)
  ),
  "heart-controlled": dynamic(() =>
    import("./heart-controlled").then((module) => module.Example)
  ),
  "heart-controls": dynamic(() =>
    import("./heart-controls").then((module) => module.Example)
  ),
  "heart-demo": dynamic(() =>
    import("./heart-demo").then((module) => module.Example)
  ),
  "heart-with-anatomy": dynamic(() =>
    import("./heart-with-anatomy").then((module) => module.Example)
  ),
  "heartbeat-demo": dynamic(() =>
    import("./heartbeat-demo").then((module) => module.Example)
  ),
  "hodgkin-lymphoma-controlled": dynamic(() =>
    import("./hodgkin-lymphoma-controlled").then((module) => module.Example)
  ),
  "hodgkin-lymphoma-demo": dynamic(() =>
    import("./hodgkin-lymphoma-demo").then((module) => module.Example)
  ),
  "hodgkin-lymphoma-without-panel": dynamic(() =>
    import("./hodgkin-lymphoma-without-panel").then((module) => module.Example)
  ),
  "intestines-controlled": dynamic(() =>
    import("./intestines-controlled").then((module) => module.Example)
  ),
  "intestines-controls": dynamic(() =>
    import("./intestines-controls").then((module) => module.Example)
  ),
  "intestines-demo": dynamic(() =>
    import("./intestines-demo").then((module) => module.Example)
  ),
  "intestines-with-anatomy": dynamic(() =>
    import("./intestines-with-anatomy").then((module) => module.Example)
  ),
  "ischaemic-stroke-controlled": dynamic(() =>
    import("./ischaemic-stroke-controlled").then((module) => module.Example)
  ),
  "ischaemic-stroke-demo": dynamic(() =>
    import("./ischaemic-stroke-demo").then((module) => module.Example)
  ),
  "ischaemic-stroke-without-panel": dynamic(() =>
    import("./ischaemic-stroke-without-panel").then((module) => module.Example)
  ),
  "joints-controlled": dynamic(() =>
    import("./joints-controlled").then((module) => module.Example)
  ),
  "joints-controls": dynamic(() =>
    import("./joints-controls").then((module) => module.Example)
  ),
  "joints-demo": dynamic(() =>
    import("./joints-demo").then((module) => module.Example)
  ),
  "joints-with-anatomy": dynamic(() =>
    import("./joints-with-anatomy").then((module) => module.Example)
  ),
  "kidney-stones-controlled": dynamic(() =>
    import("./kidney-stones-controlled").then((module) => module.Example)
  ),
  "kidney-stones-demo": dynamic(() =>
    import("./kidney-stones-demo").then((module) => module.Example)
  ),
  "kidney-stones-without-panel": dynamic(() =>
    import("./kidney-stones-without-panel").then((module) => module.Example)
  ),
  "kidneys-controlled": dynamic(() =>
    import("./kidneys-controlled").then((module) => module.Example)
  ),
  "kidneys-controls": dynamic(() =>
    import("./kidneys-controls").then((module) => module.Example)
  ),
  "kidneys-demo": dynamic(() =>
    import("./kidneys-demo").then((module) => module.Example)
  ),
  "kidneys-with-anatomy": dynamic(() =>
    import("./kidneys-with-anatomy").then((module) => module.Example)
  ),
  "lab-results-demo": dynamic(() =>
    import("./lab-results-demo").then((module) => module.Example)
  ),
  "lab-results-flags": dynamic(() =>
    import("./lab-results-flags").then((module) => module.Example)
  ),
  "lab-results-no-trend": dynamic(() =>
    import("./lab-results-no-trend").then((module) => module.Example)
  ),
  "laryngeal-cancer-controlled": dynamic(() =>
    import("./laryngeal-cancer-controlled").then((module) => module.Example)
  ),
  "laryngeal-cancer-demo": dynamic(() =>
    import("./laryngeal-cancer-demo").then((module) => module.Example)
  ),
  "laryngeal-cancer-without-panel": dynamic(() =>
    import("./laryngeal-cancer-without-panel").then((module) => module.Example)
  ),
  "larynx-controlled": dynamic(() =>
    import("./larynx-controlled").then((module) => module.Example)
  ),
  "larynx-controls": dynamic(() =>
    import("./larynx-controls").then((module) => module.Example)
  ),
  "larynx-demo": dynamic(() =>
    import("./larynx-demo").then((module) => module.Example)
  ),
  "larynx-with-anatomy": dynamic(() =>
    import("./larynx-with-anatomy").then((module) => module.Example)
  ),
  "liver-controlled": dynamic(() =>
    import("./liver-controlled").then((module) => module.Example)
  ),
  "liver-controls": dynamic(() =>
    import("./liver-controls").then((module) => module.Example)
  ),
  "liver-demo": dynamic(() =>
    import("./liver-demo").then((module) => module.Example)
  ),
  "liver-lobule-controlled": dynamic(() =>
    import("./liver-lobule-controlled").then((module) => module.Example)
  ),
  "liver-lobule-controls": dynamic(() =>
    import("./liver-lobule-controls").then((module) => module.Example)
  ),
  "liver-lobule-demo": dynamic(() =>
    import("./liver-lobule-demo").then((module) => module.Example)
  ),
  "liver-lobule-with-anatomy": dynamic(() =>
    import("./liver-lobule-with-anatomy").then((module) => module.Example)
  ),
  "liver-with-anatomy": dynamic(() =>
    import("./liver-with-anatomy").then((module) => module.Example)
  ),
  "lobar-pneumonia-controlled": dynamic(() =>
    import("./lobar-pneumonia-controlled").then((module) => module.Example)
  ),
  "lobar-pneumonia-demo": dynamic(() =>
    import("./lobar-pneumonia-demo").then((module) => module.Example)
  ),
  "lobar-pneumonia-without-panel": dynamic(() =>
    import("./lobar-pneumonia-without-panel").then((module) => module.Example)
  ),
  "lumbar-disc-herniation-controlled": dynamic(() =>
    import("./lumbar-disc-herniation-controlled").then(
      (module) => module.Example
    )
  ),
  "lumbar-disc-herniation-demo": dynamic(() =>
    import("./lumbar-disc-herniation-demo").then((module) => module.Example)
  ),
  "lumbar-disc-herniation-without-panel": dynamic(() =>
    import("./lumbar-disc-herniation-without-panel").then(
      (module) => module.Example
    )
  ),
  "lungs-controlled": dynamic(() =>
    import("./lungs-controlled").then((module) => module.Example)
  ),
  "lungs-controls": dynamic(() =>
    import("./lungs-controls").then((module) => module.Example)
  ),
  "lungs-demo": dynamic(() =>
    import("./lungs-demo").then((module) => module.Example)
  ),
  "lungs-with-anatomy": dynamic(() =>
    import("./lungs-with-anatomy").then((module) => module.Example)
  ),
  "lymph-controlled": dynamic(() =>
    import("./lymph-controlled").then((module) => module.Example)
  ),
  "lymph-controls": dynamic(() =>
    import("./lymph-controls").then((module) => module.Example)
  ),
  "lymph-demo": dynamic(() =>
    import("./lymph-demo").then((module) => module.Example)
  ),
  "lymph-with-anatomy": dynamic(() =>
    import("./lymph-with-anatomy").then((module) => module.Example)
  ),
  "medication-schedule-date-picker": dynamic(() =>
    import("./medication-schedule-date-picker").then((module) => module.Example)
  ),
  "medication-schedule-demo": dynamic(() =>
    import("./medication-schedule-demo").then((module) => module.Example)
  ),
  "medication-schedule-interactions": dynamic(() =>
    import("./medication-schedule-interactions").then(
      (module) => module.Example
    )
  ),
  "medication-schedule-read-only": dynamic(() =>
    import("./medication-schedule-read-only").then((module) => module.Example)
  ),
  "medication-schedule-simple": dynamic(() =>
    import("./medication-schedule-simple").then((module) => module.Example)
  ),
  "medication-schedule-tracking": dynamic(() =>
    import("./medication-schedule-tracking").then((module) => module.Example)
  ),
  "melanoma-controlled": dynamic(() =>
    import("./melanoma-controlled").then((module) => module.Example)
  ),
  "melanoma-demo": dynamic(() =>
    import("./melanoma-demo").then((module) => module.Example)
  ),
  "melanoma-without-panel": dynamic(() =>
    import("./melanoma-without-panel").then((module) => module.Example)
  ),
  "molecule-viewer-controls": dynamic(() =>
    import("./molecule-viewer-controls").then((module) => module.Example)
  ),
  "molecule-viewer-demo": dynamic(() =>
    import("./molecule-viewer-demo").then((module) => module.Example)
  ),
  "molecule-viewer-selection": dynamic(() =>
    import("./molecule-viewer-selection").then((module) => module.Example)
  ),
  "molecule-viewer-spacefill": dynamic(() =>
    import("./molecule-viewer-spacefill").then((module) => module.Example)
  ),
  "muscles-controlled": dynamic(() =>
    import("./muscles-controlled").then((module) => module.Example)
  ),
  "muscles-controls": dynamic(() =>
    import("./muscles-controls").then((module) => module.Example)
  ),
  "muscles-demo": dynamic(() =>
    import("./muscles-demo").then((module) => module.Example)
  ),
  "muscles-with-anatomy": dynamic(() =>
    import("./muscles-with-anatomy").then((module) => module.Example)
  ),
  "myasthenia-gravis-controlled": dynamic(() =>
    import("./myasthenia-gravis-controlled").then((module) => module.Example)
  ),
  "myasthenia-gravis-demo": dynamic(() =>
    import("./myasthenia-gravis-demo").then((module) => module.Example)
  ),
  "myasthenia-gravis-without-panel": dynamic(() =>
    import("./myasthenia-gravis-without-panel").then((module) => module.Example)
  ),
  "myocardial-infarction-controlled": dynamic(() =>
    import("./myocardial-infarction-controlled").then(
      (module) => module.Example
    )
  ),
  "myocardial-infarction-demo": dynamic(() =>
    import("./myocardial-infarction-demo").then((module) => module.Example)
  ),
  "myocardial-infarction-without-panel": dynamic(() =>
    import("./myocardial-infarction-without-panel").then(
      (module) => module.Example
    )
  ),
  "nails-controlled": dynamic(() =>
    import("./nails-controlled").then((module) => module.Example)
  ),
  "nails-controls": dynamic(() =>
    import("./nails-controls").then((module) => module.Example)
  ),
  "nails-demo": dynamic(() =>
    import("./nails-demo").then((module) => module.Example)
  ),
  "nails-with-anatomy": dynamic(() =>
    import("./nails-with-anatomy").then((module) => module.Example)
  ),
  "nerves-controlled": dynamic(() =>
    import("./nerves-controlled").then((module) => module.Example)
  ),
  "nerves-controls": dynamic(() =>
    import("./nerves-controls").then((module) => module.Example)
  ),
  "nerves-demo": dynamic(() =>
    import("./nerves-demo").then((module) => module.Example)
  ),
  "nerves-with-anatomy": dynamic(() =>
    import("./nerves-with-anatomy").then((module) => module.Example)
  ),
  "news2-chart-demo": dynamic(() =>
    import("./news2-chart-demo").then((module) => module.Example)
  ),
  "news2-chart-incomplete": dynamic(() =>
    import("./news2-chart-incomplete").then((module) => module.Example)
  ),
  "news2-chart-scale-2": dynamic(() =>
    import("./news2-chart-scale-2").then((module) => module.Example)
  ),
  "nose-controlled": dynamic(() =>
    import("./nose-controlled").then((module) => module.Example)
  ),
  "nose-controls": dynamic(() =>
    import("./nose-controls").then((module) => module.Example)
  ),
  "nose-demo": dynamic(() =>
    import("./nose-demo").then((module) => module.Example)
  ),
  "nose-with-anatomy": dynamic(() =>
    import("./nose-with-anatomy").then((module) => module.Example)
  ),
  "oesophageal-cancer-controlled": dynamic(() =>
    import("./oesophageal-cancer-controlled").then((module) => module.Example)
  ),
  "oesophageal-cancer-demo": dynamic(() =>
    import("./oesophageal-cancer-demo").then((module) => module.Example)
  ),
  "oesophageal-cancer-without-panel": dynamic(() =>
    import("./oesophageal-cancer-without-panel").then(
      (module) => module.Example
    )
  ),
  "organ-viewer-demo": dynamic(() =>
    import("./organ-viewer-demo").then((module) => module.Example)
  ),
  "organ-viewer-models": dynamic(() =>
    import("./organ-viewer-models").then((module) => module.Example)
  ),
  "pancreas-controlled": dynamic(() =>
    import("./pancreas-controlled").then((module) => module.Example)
  ),
  "pancreas-controls": dynamic(() =>
    import("./pancreas-controls").then((module) => module.Example)
  ),
  "pancreas-demo": dynamic(() =>
    import("./pancreas-demo").then((module) => module.Example)
  ),
  "pancreas-with-anatomy": dynamic(() =>
    import("./pancreas-with-anatomy").then((module) => module.Example)
  ),
  "pancreatic-cancer-controlled": dynamic(() =>
    import("./pancreatic-cancer-controlled").then((module) => module.Example)
  ),
  "pancreatic-cancer-demo": dynamic(() =>
    import("./pancreatic-cancer-demo").then((module) => module.Example)
  ),
  "pancreatic-cancer-without-panel": dynamic(() =>
    import("./pancreatic-cancer-without-panel").then((module) => module.Example)
  ),
  "parathyroid-controlled": dynamic(() =>
    import("./parathyroid-controlled").then((module) => module.Example)
  ),
  "parathyroid-controls": dynamic(() =>
    import("./parathyroid-controls").then((module) => module.Example)
  ),
  "parathyroid-demo": dynamic(() =>
    import("./parathyroid-demo").then((module) => module.Example)
  ),
  "parathyroid-with-anatomy": dynamic(() =>
    import("./parathyroid-with-anatomy").then((module) => module.Example)
  ),
  "patient-banner-allergies": dynamic(() =>
    import("./patient-banner-allergies").then((module) => module.Example)
  ),
  "patient-banner-baby": dynamic(() =>
    import("./patient-banner-baby").then((module) => module.Example)
  ),
  "patient-banner-demo": dynamic(() =>
    import("./patient-banner-demo").then((module) => module.Example)
  ),
  "peptic-ulcer-disease-controlled": dynamic(() =>
    import("./peptic-ulcer-disease-controlled").then((module) => module.Example)
  ),
  "peptic-ulcer-disease-demo": dynamic(() =>
    import("./peptic-ulcer-disease-demo").then((module) => module.Example)
  ),
  "peptic-ulcer-disease-without-panel": dynamic(() =>
    import("./peptic-ulcer-disease-without-panel").then(
      (module) => module.Example
    )
  ),
  "pharynx-controlled": dynamic(() =>
    import("./pharynx-controlled").then((module) => module.Example)
  ),
  "pharynx-controls": dynamic(() =>
    import("./pharynx-controls").then((module) => module.Example)
  ),
  "pharynx-demo": dynamic(() =>
    import("./pharynx-demo").then((module) => module.Example)
  ),
  "pharynx-with-anatomy": dynamic(() =>
    import("./pharynx-with-anatomy").then((module) => module.Example)
  ),
  "pineal-controlled": dynamic(() =>
    import("./pineal-controlled").then((module) => module.Example)
  ),
  "pineal-controls": dynamic(() =>
    import("./pineal-controls").then((module) => module.Example)
  ),
  "pineal-demo": dynamic(() =>
    import("./pineal-demo").then((module) => module.Example)
  ),
  "pineal-with-anatomy": dynamic(() =>
    import("./pineal-with-anatomy").then((module) => module.Example)
  ),
  "pituitary-adenoma-controlled": dynamic(() =>
    import("./pituitary-adenoma-controlled").then((module) => module.Example)
  ),
  "pituitary-adenoma-demo": dynamic(() =>
    import("./pituitary-adenoma-demo").then((module) => module.Example)
  ),
  "pituitary-adenoma-without-panel": dynamic(() =>
    import("./pituitary-adenoma-without-panel").then((module) => module.Example)
  ),
  "pituitary-controlled": dynamic(() =>
    import("./pituitary-controlled").then((module) => module.Example)
  ),
  "pituitary-controls": dynamic(() =>
    import("./pituitary-controls").then((module) => module.Example)
  ),
  "pituitary-demo": dynamic(() =>
    import("./pituitary-demo").then((module) => module.Example)
  ),
  "pituitary-with-anatomy": dynamic(() =>
    import("./pituitary-with-anatomy").then((module) => module.Example)
  ),
  "primary-hyperparathyroidism-controlled": dynamic(() =>
    import("./primary-hyperparathyroidism-controlled").then(
      (module) => module.Example
    )
  ),
  "primary-hyperparathyroidism-demo": dynamic(() =>
    import("./primary-hyperparathyroidism-demo").then(
      (module) => module.Example
    )
  ),
  "primary-hyperparathyroidism-without-panel": dynamic(() =>
    import("./primary-hyperparathyroidism-without-panel").then(
      (module) => module.Example
    )
  ),
  "problem-list-demo": dynamic(() =>
    import("./problem-list-demo").then((module) => module.Example)
  ),
  "problem-list-no-codes": dynamic(() =>
    import("./problem-list-no-codes").then((module) => module.Example)
  ),
  "problem-list-text-dates": dynamic(() =>
    import("./problem-list-text-dates").then((module) => module.Example)
  ),
  "prostate-controlled": dynamic(() =>
    import("./prostate-controlled").then((module) => module.Example)
  ),
  "prostate-controls": dynamic(() =>
    import("./prostate-controls").then((module) => module.Example)
  ),
  "prostate-demo": dynamic(() =>
    import("./prostate-demo").then((module) => module.Example)
  ),
  "prostate-with-anatomy": dynamic(() =>
    import("./prostate-with-anatomy").then((module) => module.Example)
  ),
  "reference-ranges-demo": dynamic(() =>
    import("./reference-ranges-demo").then((module) => module.Example)
  ),
  "rheumatoid-arthritis-controlled": dynamic(() =>
    import("./rheumatoid-arthritis-controlled").then((module) => module.Example)
  ),
  "rheumatoid-arthritis-demo": dynamic(() =>
    import("./rheumatoid-arthritis-demo").then((module) => module.Example)
  ),
  "rheumatoid-arthritis-without-panel": dynamic(() =>
    import("./rheumatoid-arthritis-without-panel").then(
      (module) => module.Example
    )
  ),
  "salivary-glands-controlled": dynamic(() =>
    import("./salivary-glands-controlled").then((module) => module.Example)
  ),
  "salivary-glands-controls": dynamic(() =>
    import("./salivary-glands-controls").then((module) => module.Example)
  ),
  "salivary-glands-demo": dynamic(() =>
    import("./salivary-glands-demo").then((module) => module.Example)
  ),
  "salivary-glands-with-anatomy": dynamic(() =>
    import("./salivary-glands-with-anatomy").then((module) => module.Example)
  ),
  "scan-viewer-controlled": dynamic(() =>
    import("./scan-viewer-controlled").then((module) => module.Example)
  ),
  "scan-viewer-controls": dynamic(() =>
    import("./scan-viewer-controls").then((module) => module.Example)
  ),
  "scan-viewer-demo": dynamic(() =>
    import("./scan-viewer-demo").then((module) => module.Example)
  ),
  "scan-viewer-dicom": dynamic(() =>
    import("./scan-viewer-dicom").then((module) => module.Example)
  ),
  "severity-demo": dynamic(() =>
    import("./severity-demo").then((module) => module.Example)
  ),
  "skeleton-controlled": dynamic(() =>
    import("./skeleton-controlled").then((module) => module.Example)
  ),
  "skeleton-controls": dynamic(() =>
    import("./skeleton-controls").then((module) => module.Example)
  ),
  "skeleton-demo": dynamic(() =>
    import("./skeleton-demo").then((module) => module.Example)
  ),
  "skeleton-with-anatomy": dynamic(() =>
    import("./skeleton-with-anatomy").then((module) => module.Example)
  ),
  "skin-controlled": dynamic(() =>
    import("./skin-controlled").then((module) => module.Example)
  ),
  "skin-controls": dynamic(() =>
    import("./skin-controls").then((module) => module.Example)
  ),
  "skin-demo": dynamic(() =>
    import("./skin-demo").then((module) => module.Example)
  ),
  "skin-with-anatomy": dynamic(() =>
    import("./skin-with-anatomy").then((module) => module.Example)
  ),
  "spinal-cord-controlled": dynamic(() =>
    import("./spinal-cord-controlled").then((module) => module.Example)
  ),
  "spinal-cord-controls": dynamic(() =>
    import("./spinal-cord-controls").then((module) => module.Example)
  ),
  "spinal-cord-demo": dynamic(() =>
    import("./spinal-cord-demo").then((module) => module.Example)
  ),
  "spinal-cord-with-anatomy": dynamic(() =>
    import("./spinal-cord-with-anatomy").then((module) => module.Example)
  ),
  "spleen-controlled": dynamic(() =>
    import("./spleen-controlled").then((module) => module.Example)
  ),
  "spleen-controls": dynamic(() =>
    import("./spleen-controls").then((module) => module.Example)
  ),
  "spleen-demo": dynamic(() =>
    import("./spleen-demo").then((module) => module.Example)
  ),
  "spleen-with-anatomy": dynamic(() =>
    import("./spleen-with-anatomy").then((module) => module.Example)
  ),
  "stomach-controlled": dynamic(() =>
    import("./stomach-controlled").then((module) => module.Example)
  ),
  "stomach-controls": dynamic(() =>
    import("./stomach-controls").then((module) => module.Example)
  ),
  "stomach-demo": dynamic(() =>
    import("./stomach-demo").then((module) => module.Example)
  ),
  "stomach-with-anatomy": dynamic(() =>
    import("./stomach-with-anatomy").then((module) => module.Example)
  ),
  "teeth-controlled": dynamic(() =>
    import("./teeth-controlled").then((module) => module.Example)
  ),
  "teeth-controls": dynamic(() =>
    import("./teeth-controls").then((module) => module.Example)
  ),
  "teeth-demo": dynamic(() =>
    import("./teeth-demo").then((module) => module.Example)
  ),
  "teeth-with-anatomy": dynamic(() =>
    import("./teeth-with-anatomy").then((module) => module.Example)
  ),
  "thymus-controlled": dynamic(() =>
    import("./thymus-controlled").then((module) => module.Example)
  ),
  "thymus-controls": dynamic(() =>
    import("./thymus-controls").then((module) => module.Example)
  ),
  "thymus-demo": dynamic(() =>
    import("./thymus-demo").then((module) => module.Example)
  ),
  "thymus-with-anatomy": dynamic(() =>
    import("./thymus-with-anatomy").then((module) => module.Example)
  ),
  "thyroid-controlled": dynamic(() =>
    import("./thyroid-controlled").then((module) => module.Example)
  ),
  "thyroid-controls": dynamic(() =>
    import("./thyroid-controls").then((module) => module.Example)
  ),
  "thyroid-demo": dynamic(() =>
    import("./thyroid-demo").then((module) => module.Example)
  ),
  "thyroid-with-anatomy": dynamic(() =>
    import("./thyroid-with-anatomy").then((module) => module.Example)
  ),
  "tongue-controlled": dynamic(() =>
    import("./tongue-controlled").then((module) => module.Example)
  ),
  "tongue-controls": dynamic(() =>
    import("./tongue-controls").then((module) => module.Example)
  ),
  "tongue-demo": dynamic(() =>
    import("./tongue-demo").then((module) => module.Example)
  ),
  "tongue-with-anatomy": dynamic(() =>
    import("./tongue-with-anatomy").then((module) => module.Example)
  ),
  "uterus-controlled": dynamic(() =>
    import("./uterus-controlled").then((module) => module.Example)
  ),
  "uterus-controls": dynamic(() =>
    import("./uterus-controls").then((module) => module.Example)
  ),
  "uterus-demo": dynamic(() =>
    import("./uterus-demo").then((module) => module.Example)
  ),
  "uterus-with-anatomy": dynamic(() =>
    import("./uterus-with-anatomy").then((module) => module.Example)
  ),
  "vessels-controlled": dynamic(() =>
    import("./vessels-controlled").then((module) => module.Example)
  ),
  "vessels-controls": dynamic(() =>
    import("./vessels-controls").then((module) => module.Example)
  ),
  "vessels-demo": dynamic(() =>
    import("./vessels-demo").then((module) => module.Example)
  ),
  "vessels-with-anatomy": dynamic(() =>
    import("./vessels-with-anatomy").then((module) => module.Example)
  ),
  "vestibular-controlled": dynamic(() =>
    import("./vestibular-controlled").then((module) => module.Example)
  ),
  "vestibular-controls": dynamic(() =>
    import("./vestibular-controls").then((module) => module.Example)
  ),
  "vestibular-demo": dynamic(() =>
    import("./vestibular-demo").then((module) => module.Example)
  ),
  "vestibular-with-anatomy": dynamic(() =>
    import("./vestibular-with-anatomy").then((module) => module.Example)
  ),
  "vital-signs-demo": dynamic(() =>
    import("./vital-signs-demo").then((module) => module.Example)
  ),
  "vital-signs-fahrenheit": dynamic(() =>
    import("./vital-signs-fahrenheit").then((module) => module.Example)
  ),
  "vital-signs-targets": dynamic(() =>
    import("./vital-signs-targets").then((module) => module.Example)
  ),
  "z-scores-demo": dynamic(() =>
    import("./z-scores-demo").then((module) => module.Example)
  ),
}

export function ExamplePreview({ name }: { name: string }) {
  const Example = examples[name]
  return Example ? <Example /> : null
}
