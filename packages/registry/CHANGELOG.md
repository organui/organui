# @workspace/registry

## 0.9.0

### Minor Changes

- 338e330: Add eight templates, whole pages to start from: `heart-clinic` and `lung-study` (landing pages), `ward-board` and `operating-rooms` (dashboards), `anatomy-lesson` and `anatomy-quiz` (education), and `symptom-check-in` and `medicines-today` (patient apps).

## 0.8.0

### Minor Changes

- 8c225a3: 10 new organs: `ovaries` (with the fallopian tubes), `testes`, `trachea` (with the main bronchi), `penis`, `ureters`, `urethra`, `rectum`, `tonsils`, `placenta` and `bone-marrow`. They are built from HuBMAP, Z-Anatomy and BodyParts3D models, and each keeps its source's licence.
- 29db530: `organ-tour`, a guided walk through organ models. Each chapter shows a model with its size in life and captions that highlight one structure at a time, and moves at the reader's pace. A question closes the chapter, and the summary names the chapters to go over again. It takes any organ model.

### Patch Changes

- 5930ca8: Improve the lighting, framing and controls of all 52 organs in Base UI and Radix. New views reveal structures such as the heart chambers and bronchial tree, and focused close-ups fade the surrounding anatomy. Existing view names still work with `defaultView` and `setView`.

  `Nerves` opens on the brachial plexus. Use `defaultView="Anterior"` for the full body. At each stage of a condition, only spared structures inherit transparency from the organ. A scale can still supply its own `translucentIds`.

## 0.7.0

### Minor Changes

- eccf752: `organ-viewer` reads meshopt-compressed models (`EXT_meshopt_compression`), loading three's bundled decoder only when a model downloads. The `pharynx` model is the first to use it: 7.1 MB down to 1.3 MB. Update `organ-viewer` together with `pharynx`: an older viewer shows "setMeshoptDecoder must be called before loading compressed files" for the new model.

### Patch Changes

- 4a80786: `esophagus` shows its esophagus all the way down: the left atrium, aortic arch, trachea and main bronchi in front of it are now see-through, and the named views frame the esophagus instead of the nerves and aorta. Two close views are new: "Behind the heart" and "Gastroesophageal junction".
- e6f8bfa: The other 28 organ models are now meshopt-compressed too, 89.7 MB down to 19.8 MB in total with the same structures and picture. They need the `organ-viewer` from this release: update `organ-viewer` together with any organ you reinstall.
- 3bdb2a5: `muscles` gets seven region views that fade the rest of the body: "Head and neck", "Chest and abdomen", "Back", "Arms", "Hips", "Thighs" and "Lower legs and feet". `spinal-cord` gets "Cord and nerves" and "Cauda equina", which fade the spine to show what it hides, and close views of the "Cervical", "Thoracic" and "Lumbar and sacrum" regions. The `larynx` "Vocal cords" view now looks from above and behind, as a laryngoscope does, and fades the walls of the larynx around the cords and the muscles that move them; `laryngeal-cancer` opens in it.
- 3f72422: `tongue` frames the tongue, its muscles and the floor of the mouth in its named views, instead of the nerves that climb toward the skull, so the tongue fills the stage. The salivary glands over its side are now see-through, and a new "Nerves and vessels" view shows the whole model.

## 0.6.0

### Minor Changes

- Conditions: `condition-viewer` and 28 conditions built on it, such as `myocardial-infarction` and `ischaemic-stroke`, with stages, timelines and a clinical review against current guidelines. They're off organui.com for now while the site focuses on the organs, so they aren't listed here one by one.

- 32be25c: `allergy-list` shows a patient's allergies and intolerances with reaction, severity and verification, and reads differently when allergies were not recorded and when none are known. `allergySummary` turns it into the patient banner's allergies.
- 5b37022: Two more charts in clinical forms: a NEWS2 early warning score, scored from raw observations, as a radar of each parameter's points with the risk level, and medication adherence as the proportion of days covered against the 80% threshold. The heart-rate chart marks events on its timeline. Vaccine coverage now draws each ring on a 0–100% scale, where before the highest value filled its ring, and marks the 95% target.

  Six charts are redrawn in clinical forms under the same names: admissions against the range of the past three years, the outpatient did-not-attend rate against a target, ED visits seen within four hours against a target, blood donations against the population's ABO mix as two rings, length of stay for the top diagnoses against a benchmark as a dumbbell chart, and a month of doses as a ring, each dose on time, late or missed.

- 21439ee: More components are built from shadcn's parts. The medication schedule lists doses as an Item, joins its day arrows in a ButtonGroup, shows read-only dose status as a Badge and warns of major interactions in a destructive Alert. The scan viewer's window and pan tools are one ToggleGroup, and the dermatome map's selection panel is an Item. The molecule viewer shows its status and PDB link behind an info button, in a Popover, and now installs it. The molecule viewer and DNA helix announce their summary to screen readers.

  The patient banner lays its details out in labelled columns, on two lines when it is wide. The allergy list no longer strikes through resolved allergies. The NEWS2 chart boxes only a score of 3, shows each day once, gives every column the same width and keeps its sticky column the colour of the surface it sits on. Vital signs drop the box around each reading. The ECG trace labels only QRS when the P and T labels would run into each other. The DNA helix draws each base in its strands as one tinted tile. The dermatome map takes each region's colour from `--dermatome-cervical`, `--dermatome-thoracic`, `--dermatome-lumbar` and `--dermatome-sacral`, so themes can set them. The clinician review never clips who reviewed and when. `ClinicalCitationProps` is exported.

- 32be25c: `dashboard-02` is one patient's record on a ward: the patient banner, NEWS2 over time, the latest labs, and allergies and problems, every date in the banner's unambiguous form, with a fictional patient to replace with your records, such as from the `fhir` helper.
- a634774: Vessels divide the descending aorta at the diaphragm into `thoracic-aorta` and `abdominal-aorta`, and the pancreas divides at its neck into `pancreatic-head` and `pancreatic-body-and-tail`, so the abdominal aortic aneurysm and pancreatic cancer light up only the part they affect. The `descending-aorta` and `pancreas` structure ids are gone: rename them in your own findings, selections and visibility maps.
- 32be25c: The `fhir` helper turns FHIR R4 Patient, AllergyIntolerance, Condition and Observation resources, or a Bundle of them, into the props of the patient banner, allergy list, problem list and lab results table, leaving out records entered in error or refuted and keeping "no known allergy" apart from not recorded.
- 158b60a: The larynx gains a "Vocal cords" view, looking straight down on the glottis.

- 32be25c: `news2-chart` lays observations out over time and scores each set with NEWS2, the Royal College of Physicians' National Early Warning Score: every parameter's points, SpO₂ scale 1 or 2, the total, and the risk and monitoring it calls for, with no total for an incomplete set. `news2Score` gives the score on its own.
- 6dbe803: Organ viewer: the camera flies between named views, the structure under a mouse pointer lights up and is named beside it, views can set `focus: true` to fade everything outside their structures, and see-through structures draw as one clean layer. Breast, gallbladder, nose and pineal items draw covering tissue see-through; the parathyroid side views frame each thyroid lobe.
- 32be25c: `patient-banner` shows who a clinical screen is about, laid out as the NHS patient banner sets it: the family name in capitals, date of birth as "12-Jan-1958" with the age in days, months or years, sex, labelled identifiers, alerts, and allergies that read differently when not recorded, none known or recorded. `formatNhsNumber` and `isValidNhsNumber` space an NHS number 3-3-4 and check its modulus 11 digit.
- e28f495: The organ viewer, molecule viewer and DNA helix fade what is not selected towards the stage's own colour, read from the theme, so faded parts recede in dark mode rather than turning pale, and they repaint when the theme changes. The organ viewer and DNA helix are 28rem tall by default, as the molecule and scan viewers are.

  The molecule viewer shows shadcn's spinner while a structure loads, and now installs it, and offers Try again after a WebGL failure whatever the source. It no longer suggests checking the connection for a structure passed as text, and the organ viewer no longer suggests it for a model that lacks its structures. Status lines use the same text size in every viewer. The three viewers take every prop of their root element and mark it with `data-slot`.

- 9713072: The AI disclaimer follows the review through every decision: a review can carry the status ClinicianReview records, so content sent back or rejected says so, rather than reading as never reviewed. ClinicianReview draws an icon for each status, and no longer says "by unknown" when no reviewer is recorded.

  The AI note lists only the records it cites, and marks claims without a source with a theme colour rather than a fixed amber. Clinical sources show each record's whole title with its kind and date beside it, rather than cutting it off. The differential list opens its evidence with the same chevron as the other disclosures and marks findings for and against with a plus and a minus.

  The AI disclaimer, AI note, clinician review, differential list and clinical sources take every prop of their root element and mark it with `data-slot`; the clinical citation takes a `className` for its chip.

- 5d3e63d: Patient charts read more like the record. Oxygen, glucose and insulin tooltips say when each reading was taken, and heart rate, HbA1c, glucose and census draw monotone lines, which never pass beyond the values measured. HbA1c keeps the year on its axis, and insulin's tooltip names the day. Target badges say "At target", "Above target" or "Below target" throughout, and directional footers carry a trend icon. Every footer that shows fictional data says so.

  Medication adherence draws its 80% threshold dashed and muted, as vaccine coverage does. Lab turnaround labels its axis in minutes and its readout over the last 30 days, with the 90% goal in its badge. Hazard ratios keep two decimals. Vaccinations and bed occupancy have legends. Several labels are clinically clearer: the lab panel, the ED four-hour standard (admitted, transferred or discharged), "Lack of appetite" among the symptoms, "Pain relief" on the outcomes radar, and the period and unit on census, blood pressure and vaccinations.

  The dashboard block's noon ibuprofen dose is no longer labelled as needed.

- 9ee4103: The clinical readouts follow shadcn's component pattern: vital signs, the lab results table, the ECG trace, the medication schedule and the growth chart take every prop of their root element, such as `id` and `aria-*`, and mark it with `data-slot`.

  Vital signs keep red for nothing but critical values, as the lab results table does: a high or low reading is bold with an arrow, and the readings sit two to a row, or all in one row when they fit. The medication schedule draws an icon for each interaction's severity and colours separation warnings by it, labels its timeline on the gridlines so the hours never overlap, and lays out by its own width rather than the screen's. The ECG calibration pulse is 0.2 s wide at any paper speed. The growth chart fits narrow screens before it measures itself and says when a measurement falls outside the standard. An empty lab results table says so.

- b557129: The anatomy tree, body map, dermatome map and scan viewer take every prop of their root element, such as `id` and `aria-*`, and mark it with `data-slot`, as the clinical readouts do.

  The anatomy tree expands with a chevron, as shadcn's sidebar does, rather than a plus or minus sign. A hovered row is lighter than the selected one, and each row's visibility is a quiet button that adds an eye icon once the tree has room for it. The dermatome map titles each figure above it, as the body map does. The body map names the region under keyboard focus, not only the one under the pointer.

- 5070063: Charts read like shadcn's: each card ends with a headline and a muted line of context, with a trend icon where the data has a trend. Three full-width charts open the area, bar and line pages: ED arrivals as daily counts with a 7-day average, a surge threshold and events; lab turnaround for urgent bloods against a 60-minute target; and resting heart rate through cardiac rehab, with its milestones. Nine tooltip charts show each way to configure shadcn's chart tooltip, on a week of basal and bolus insulin doses.

  Patient charts read like a monitor: heart rate, oxygen, glucose, HbA1c, blood pressure and insulin show the latest value and unit in the header, with a status badge, and heart rate and glucose shade their reference range, HbA1c and blood pressure draw their targets, and census draws its staffed beds. These charts now install shadcn's badge.

  Six charts in forms clinicians and researchers read: an ambulatory glucose profile with percentile bands, 24-hour blood pressure as range bars with the overnight dip, continuous glucose monitor time in range, a lab panel with each result on its reference range and high and low flags, a Kaplan–Meier survival curve with censoring and numbers at risk, and a forest plot of hazard ratios.

- 32be25c: `problem-list` shows a patient's conditions grouped as active and past, major problems first, with coded terms such as SNOMED CT and onset and resolution dates; a year or "Childhood" reads as written.
- 21439ee: The image viewer is now the scan viewer: install `@organui/scan-viewer`, and import `ScanViewer`, `ScanViewerProps`, `ScanViewerHandle` and `ScanViewerTool` from `components/ui/scan-viewer`. `ImageSlice`, `ImageWindow` and the DICOM and phantom helpers keep their names. The old registry URLs and docs page redirect to the new ones, so `shadcn add` on the old name still installs, as the scan viewer.
- 368d2cf: An organ model's new `translucentIds`, and a condition scale's, draw structures see-through until one is selected, so what lies inside them shows.
- 5f07c05: More items build on shadcn's own parts. ClinicianReview shows its status as a Badge with an icon beside the title, as lab results and the charts show theirs, and now installs shadcn's badge. The differential list opens its evidence with Trace's collapsible, the same disclosure as the clinical sources, and installs trace instead of collapsible. The dermatome map's level chips are styled as shadcn's outline Toggle, keeping their listbox keyboard behaviour, and it installs toggle. An empty lab results table is as tall as shadcn's data table's empty row.

### Patch Changes

- 1119769: Organ viewers show the model credit behind a small info button in the corner, instead of a line of text under the model. The credit and licence link open in a popover. The organ viewer now installs shadcn's popover.
- 32be25c: `dashboard-01` shows its alerts, such as an allergy, as outlined badges with a warning icon. The red badge fell below WCAG AA contrast, and red is kept for critical values.
- a5c28ff: The dashboard-01 block's page provides its `<main>` landmark, as the explorer blocks' pages do, so `PatientDashboard` also fits inside an app layout that already has one.
- 8736818: Refresh the registry's build and test dependencies to their latest minor and patch releases (Base UI 1.10, recharts 3.11.3, radix-ui 1.9.1, lucide-react 1.96). The ranges the items install for consumers are unchanged.
- 6dbe803: Lateral views name the side they look from: the eye and prostate open "Right lateral", the nose and thymus "Left lateral", and the kidneys' "Patient left" and "Patient right" become "Left lateral" and "Right lateral", matching the other organs. Conditions that open those views use the new names. Kidney structures describe the anatomy rather than the source mesh, and the thyroid isthmus now sits over the second to fourth tracheal rings.
- ca252da: OrganViewer's reset view now also clears the selection, by calling `onSelectionChange(null)` when a structure is selected. `onSelectionChange` now accepts `string | null`.
- 8250e2f: Build and test the registry with shadcn 4.24.1, and pin it in the install commands. The docs now say that shadcn's React Aria and UI SDK styles aren't supported yet.
- 52f8864: The 3D items (`organ-viewer` and the items built on it) now install `three@^0.188.0` and `@types/three@^0.188.0`.

## 0.5.0

### Minor Changes

- 7461b36: Every item installs on shadcn's Radix styles as well as Base UI: a `{style}`
  registry URL (`https://organui.com/r/styles/{style}/{name}.json`) serves
  Radix projects a Radix build, with Radix copies of the anatomy tree, the
  organ, molecule and image viewers, the DNA helix and the blocks' components.

  New items:

  - AI Elements, built on shadcn's components: AI disclaimer, clinical
    citation (Hover Card and Button), clinical sources (Trace), differential
    list and clinician review (Item), and AI note.
  - Helpers: age, z-scores, reference ranges, clinical units and body
    measurements. The growth chart and lab results table now install the
    ones they use.
  - Utilities: one item adds the heartbeat, ECG grid and severity classes to
    the CSS file, as shadcn's utilities come together.

  Blocks: Dashboard 01, one patient at a glance with vital signs, a live ECG,
  lab results and the day's medicines.

  Charts: 21 charts of health data (area, bar, line, pie, radar and radial)
  built on shadcn's chart and card, each installable like shadcn's charts.

  Every component documents each prop with a doc comment, which the docs
  show as its API Reference.

  Blocks carry the height /blocks frames them at, in `meta.iframeHeight`.
