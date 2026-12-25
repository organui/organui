import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { site } from "@/lib/site"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import liver from "@/public/home/liver.webp"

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
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <SiteHeader />
      <main
        id="main"
        className="relative flex flex-1 flex-col items-center gap-5 pt-5 sm:gap-8 sm:pt-12 lg:block lg:min-h-[30rem] lg:pt-0"
      >
        <section className="flex flex-col items-center gap-5 px-6 text-center sm:gap-6 lg:absolute lg:right-[5vw] lg:bottom-[8%] lg:z-10 lg:items-start lg:p-0 lg:text-left">
          <h1 className="max-w-xl text-[2rem] leading-[1.1] font-semibold tracking-tighter text-balance text-primary sm:text-4xl xl:text-5xl">
            Healthcare &amp; life science UI for humans and agents
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/docs"
              className={cn(buttonVariants({ size: "sm" }), "h-[35px] px-4")}
            >
              Get Started
            </Link>
            <Link
              href="/docs/components/liver"
              className={cn(
                buttonVariants({ size: "sm", variant: "ghost" }),
                "h-[35px] px-4"
              )}
            >
              Explore in 3D
            </Link>
          </div>
        </section>
        {/* The liver tapers to the right, which leaves the lower right corner
            free for the text on wide screens. */}
        <div className="relative min-h-60 w-full flex-1 lg:absolute lg:inset-y-0 lg:left-[4vw] lg:w-[72vw]">
          <Image
            src={liver}
            alt="A human liver seen from the front, with the gallbladder below its lower edge"
            preload
            fill
            sizes="(min-width: 1024px) 72vw, 100vw"
            className="object-contain px-2 lg:object-left lg:px-0"
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
