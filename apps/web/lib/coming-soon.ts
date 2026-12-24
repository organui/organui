// Items still being designed. They stay installable, but the sidebar lists
// them as coming soon and the rest of the site leaves them out. Outside next
// dev their pages redirect to their section's index, so the docs link an
// install prints still lands somewhere.
export const comingSoon: ReadonlySet<string> = new Set([
  "allergy-list",
  "fhir",
  "lab-results",
  "news2-chart",
  "patient-banner",
  "problem-list",
  "vital-signs",
])
export const showComingSoon = process.env.NODE_ENV === "development"

// Items that stay installable, so existing installs keep updating, but are
// left off the site altogether. Their docs links redirect to their section's
// index. Remove a name or category to bring it back.
export const offSite: ReadonlySet<string> = new Set([
  "growth-chart",
  // Organs without an explorer repository, kept off until they match the
  // other organs.
  "appendix",
  "breast",
  "diaphragm",
  "hair",
  "joints",
  "nails",
  "nerves",
  "parathyroid",
  "pineal",
  "pituitary",
  "salivary-glands",
  "vestibular",
])

// Whole categories off the site, to keep it on the organs: the conditions and
// their viewer, the molecular and cellular items, the helpers and the CSS
// utilities.
export const offSiteCategories: readonly string[] = [
  "condition",
  "pathology",
  "molecular",
  "cell",
  "tissue",
  "helper",
  "utility",
]

export function isOffSite(item: {
  name: string
  categories?: readonly string[]
}) {
  return (
    offSite.has(item.name) ||
    offSiteCategories.some((category) => item.categories?.includes(category))
  )
}

// Section pages off the site with them, and where their addresses lead.
export const offSitePages: Record<string, string> = {
  "/docs/components/conditions": "/docs/components/organs",
  "/docs/helpers": "/docs",
  "/docs/utilities": "/docs",
  "/docs/utilities/:name": "/docs",
}

// Pages still served, for the pages that link to them, but left out of the
// nav, the indexes, search, the sitemap and llms.txt.
export const unlistedPages: ReadonlySet<string> = new Set([
  "/docs/base-ui",
  "/docs/forms",
  "/docs/clinical-charts",
  "/blocks",
  "/colors",
  "/charts",
  "/create",
  "/docs/ai-elements",
])
