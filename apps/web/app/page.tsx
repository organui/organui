import type { Metadata } from "next"
import Link from "next/link"
import { organs } from "@/lib/registry"
import { site } from "@/lib/site"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import { HomeIndex } from "@/components/home-index"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: { absolute: site.title },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
  },
}

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main
        id="main"
        className="flex flex-1 flex-col gap-4 overflow-x-clip px-4 pt-2 sm:px-6 sm:pt-4"
      >
        <HomeIndex
          organs={organs.map(({ name, title, href }) => ({
            name,
            title,
            href,
          }))}
        />
        <section className="flex items-center justify-between gap-4">
          <h1 className="text-sm font-medium text-balance sm:text-base">
            Healthcare &amp; life science UI for humans and agents
          </h1>
          <Link
            href="/docs"
            className={cn(buttonVariants({ size: "sm" }), "h-[35px] px-4")}
          >
            Get Started
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
