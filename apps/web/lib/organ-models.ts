import type { OrganModel } from "@workspace/registry/organ-viewer"

// One loader per organ registry item, so pages and previews only download the
// structure data of the organ they show. An organ item missing here has no
// docs page, which the browser suite catches.
// Models hosted on organui.com load from this site's own public/models, so
// previews and local runs show the copy in the same commit.
const local = (model: OrganModel): OrganModel => ({
  ...model,
  src: model.src.replace("https://organui.com/models/", "/models/"),
})

export const organModels: Record<string, () => Promise<OrganModel>> = {
  "abdominal-aortic-aneurysm": () =>
    import("@workspace/registry/abdominal-aortic-aneurysm").then((module) =>
      local(module.abdominalAorticAneurysmModel)
    ),
  "acl-rupture": () =>
    import("@workspace/registry/acl-rupture").then((module) =>
      local(module.aclRuptureModel)
    ),
  "acute-angle-closure-glaucoma": () =>
    import("@workspace/registry/acute-angle-closure-glaucoma").then((module) =>
      local(module.acuteAngleClosureGlaucomaModel)
    ),
  "acute-appendicitis": () =>
    import("@workspace/registry/acute-appendicitis").then((module) =>
      local(module.acuteAppendicitisModel)
    ),
  "acute-otitis-media": () =>
    import("@workspace/registry/acute-otitis-media").then((module) =>
      local(module.acuteOtitisMediaModel)
    ),
  "addisons-disease": () =>
    import("@workspace/registry/addisons-disease").then((module) =>
      local(module.addisonsDiseaseModel)
    ),
  adrenals: () =>
    import("@workspace/registry/adrenals").then(
      (module) => module.adrenalsModel
    ),
  appendix: () =>
    import("@workspace/registry/appendix").then((module) =>
      local(module.appendixModel)
    ),
  "autoimmune-hepatitis": () =>
    import("@workspace/registry/autoimmune-hepatitis").then((module) =>
      local(module.autoimmuneHepatitisModel)
    ),
  "benign-prostatic-hyperplasia": () =>
    import("@workspace/registry/benign-prostatic-hyperplasia").then((module) =>
      local(module.benignProstaticHyperplasiaModel)
    ),
  bladder: () =>
    import("@workspace/registry/bladder").then((module) => module.bladderModel),
  "bone-marrow": () =>
    import("@workspace/registry/bone-marrow").then((module) =>
      local(module.boneMarrowModel)
    ),
  brain: () =>
    import("@workspace/registry/brain").then((module) => module.brainModel),
  breast: () =>
    import("@workspace/registry/breast").then((module) =>
      local(module.breastModel)
    ),
  "breast-cancer": () =>
    import("@workspace/registry/breast-cancer").then((module) =>
      local(module.breastCancerModel)
    ),
  cell: () =>
    import("@workspace/registry/cell").then((module) =>
      local(module.cellModel)
    ),
  "crohns-disease": () =>
    import("@workspace/registry/crohns-disease").then((module) =>
      local(module.crohnsDiseaseModel)
    ),
  diaphragm: () =>
    import("@workspace/registry/diaphragm").then((module) =>
      local(module.diaphragmModel)
    ),
  ear: () =>
    import("@workspace/registry/ear").then((module) => module.earModel),
  "ectopic-pregnancy": () =>
    import("@workspace/registry/ectopic-pregnancy").then((module) =>
      local(module.ectopicPregnancyModel)
    ),
  esophagus: () =>
    import("@workspace/registry/esophagus").then(
      (module) => module.esophagusModel
    ),
  eye: () =>
    import("@workspace/registry/eye").then((module) => module.eyeModel),
  gallbladder: () =>
    import("@workspace/registry/gallbladder").then(
      (module) => module.gallbladderModel
    ),
  "gallstone-disease": () =>
    import("@workspace/registry/gallstone-disease").then((module) =>
      local(module.gallstoneDiseaseModel)
    ),
  "graves-disease": () =>
    import("@workspace/registry/graves-disease").then((module) =>
      local(module.gravesDiseaseModel)
    ),
  hair: () =>
    import("@workspace/registry/hair").then((module) =>
      local(module.hairModel)
    ),
  heart: () =>
    import("@workspace/registry/heart").then((module) => module.heartModel),
  "hodgkin-lymphoma": () =>
    import("@workspace/registry/hodgkin-lymphoma").then((module) =>
      local(module.hodgkinLymphomaModel)
    ),
  intestines: () =>
    import("@workspace/registry/intestines").then(
      (module) => module.intestinesModel
    ),
  "ischaemic-stroke": () =>
    import("@workspace/registry/ischaemic-stroke").then((module) =>
      local(module.ischaemicStrokeModel)
    ),
  joints: () =>
    import("@workspace/registry/joints").then((module) =>
      local(module.jointsModel)
    ),
  "kidney-stones": () =>
    import("@workspace/registry/kidney-stones").then((module) =>
      local(module.kidneyStonesModel)
    ),
  kidneys: () =>
    import("@workspace/registry/kidneys").then((module) => module.kidneysModel),
  "laryngeal-cancer": () =>
    import("@workspace/registry/laryngeal-cancer").then((module) =>
      local(module.laryngealCancerModel)
    ),
  larynx: () =>
    import("@workspace/registry/larynx").then((module) => module.larynxModel),
  liver: () =>
    import("@workspace/registry/liver").then((module) => module.liverModel),
  "liver-lobule": () =>
    import("@workspace/registry/liver-lobule").then((module) =>
      local(module.liverLobuleModel)
    ),
  "lobar-pneumonia": () =>
    import("@workspace/registry/lobar-pneumonia").then((module) =>
      local(module.lobarPneumoniaModel)
    ),
  "lumbar-disc-herniation": () =>
    import("@workspace/registry/lumbar-disc-herniation").then((module) =>
      local(module.lumbarDiscHerniationModel)
    ),
  lungs: () =>
    import("@workspace/registry/lungs").then((module) => module.lungsModel),
  lymph: () =>
    import("@workspace/registry/lymph").then((module) => module.lymphModel),
  "lymphatic-system": () =>
    import("@workspace/registry/lymphatic-system").then((module) =>
      local(module.lymphaticSystemModel)
    ),
  melanoma: () =>
    import("@workspace/registry/melanoma").then((module) =>
      local(module.melanomaModel)
    ),
  muscles: () =>
    import("@workspace/registry/muscles").then((module) => module.musclesModel),
  "myasthenia-gravis": () =>
    import("@workspace/registry/myasthenia-gravis").then((module) =>
      local(module.myastheniaGravisModel)
    ),
  "myocardial-infarction": () =>
    import("@workspace/registry/myocardial-infarction").then((module) =>
      local(module.myocardialInfarctionModel)
    ),
  nails: () =>
    import("@workspace/registry/nails").then((module) =>
      local(module.nailsModel)
    ),
  nerves: () =>
    import("@workspace/registry/nerves").then((module) =>
      local(module.nervesModel)
    ),
  nose: () =>
    import("@workspace/registry/nose").then((module) => module.noseModel),
  "oesophageal-cancer": () =>
    import("@workspace/registry/oesophageal-cancer").then((module) =>
      local(module.oesophagealCancerModel)
    ),
  ovaries: () =>
    import("@workspace/registry/ovaries").then((module) =>
      local(module.ovariesModel)
    ),
  pancreas: () =>
    import("@workspace/registry/pancreas").then(
      (module) => module.pancreasModel
    ),
  "pancreatic-cancer": () =>
    import("@workspace/registry/pancreatic-cancer").then((module) =>
      local(module.pancreaticCancerModel)
    ),
  parathyroid: () =>
    import("@workspace/registry/parathyroid").then((module) =>
      local(module.parathyroidModel)
    ),
  penis: () =>
    import("@workspace/registry/penis").then((module) =>
      local(module.penisModel)
    ),
  "peptic-ulcer-disease": () =>
    import("@workspace/registry/peptic-ulcer-disease").then((module) =>
      local(module.pepticUlcerDiseaseModel)
    ),
  pharynx: () =>
    import("@workspace/registry/pharynx").then((module) => module.pharynxModel),
  pineal: () =>
    import("@workspace/registry/pineal").then((module) =>
      local(module.pinealModel)
    ),
  pituitary: () =>
    import("@workspace/registry/pituitary").then((module) =>
      local(module.pituitaryModel)
    ),
  "pituitary-adenoma": () =>
    import("@workspace/registry/pituitary-adenoma").then((module) =>
      local(module.pituitaryAdenomaModel)
    ),
  placenta: () =>
    import("@workspace/registry/placenta").then((module) =>
      local(module.placentaModel)
    ),
  "primary-hyperparathyroidism": () =>
    import("@workspace/registry/primary-hyperparathyroidism").then((module) =>
      local(module.primaryHyperparathyroidismModel)
    ),
  prostate: () =>
    import("@workspace/registry/prostate").then(
      (module) => module.prostateModel
    ),
  rectum: () =>
    import("@workspace/registry/rectum").then((module) =>
      local(module.rectumModel)
    ),
  "rheumatoid-arthritis": () =>
    import("@workspace/registry/rheumatoid-arthritis").then((module) =>
      local(module.rheumatoidArthritisModel)
    ),
  "salivary-glands": () =>
    import("@workspace/registry/salivary-glands").then((module) =>
      local(module.salivaryGlandsModel)
    ),
  skeleton: () =>
    import("@workspace/registry/skeleton").then(
      (module) => module.skeletonModel
    ),
  skin: () =>
    import("@workspace/registry/skin").then((module) => module.skinModel),
  "spinal-cord": () =>
    import("@workspace/registry/spinal-cord").then(
      (module) => module.spinalCordModel
    ),
  spleen: () =>
    import("@workspace/registry/spleen").then((module) => module.spleenModel),
  stomach: () =>
    import("@workspace/registry/stomach").then((module) => module.stomachModel),
  teeth: () =>
    import("@workspace/registry/teeth").then((module) => module.teethModel),
  testes: () =>
    import("@workspace/registry/testes").then((module) =>
      local(module.testesModel)
    ),
  thymus: () =>
    import("@workspace/registry/thymus").then((module) => module.thymusModel),
  thyroid: () =>
    import("@workspace/registry/thyroid").then((module) => module.thyroidModel),
  tongue: () =>
    import("@workspace/registry/tongue").then((module) => module.tongueModel),
  tonsils: () =>
    import("@workspace/registry/tonsils").then((module) =>
      local(module.tonsilsModel)
    ),
  trachea: () =>
    import("@workspace/registry/trachea").then((module) =>
      local(module.tracheaModel)
    ),
  ureters: () =>
    import("@workspace/registry/ureters").then((module) =>
      local(module.uretersModel)
    ),
  urethra: () =>
    import("@workspace/registry/urethra").then((module) =>
      local(module.urethraModel)
    ),
  uterus: () =>
    import("@workspace/registry/uterus").then((module) => module.uterusModel),
  vessels: () =>
    import("@workspace/registry/vessels").then((module) => module.vesselsModel),
  vestibular: () =>
    import("@workspace/registry/vestibular").then((module) =>
      local(module.vestibularModel)
    ),
}
