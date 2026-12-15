import type { MetadataRoute } from "next"
import {
  componentsIndex,
  guides,
  installationGuides,
  organsPage,
  registryItems,
  utilitiesIndex,
  listedUtilities,
  helpersIndex,
  listedHelpers,
  aiIndex,
  aiItems,
} from "@/lib/registry"
import { site } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  // Every page is rendered at build time, so each deploy updates them all.
  const lastModified = new Date()
  return [
    "/",
    ...guides.map((guide) => guide.href),
    ...installationGuides.map((guide) => guide.href),
    componentsIndex.href,
    organsPage.href,
    "/create",
    ...registryItems.map((item) => item.href),
    aiIndex.href,
    ...aiItems.map((item) => item.href),
    ...(listedHelpers.length ? [helpersIndex.href] : []),
    ...listedHelpers.map((item) => item.href),
    ...(listedUtilities.length ? [utilitiesIndex.href] : []),
    ...listedUtilities.map((item) => item.href),
  ].map((path) => ({
    url: new URL(path, site.url).href,
    lastModified,
  }))
}
