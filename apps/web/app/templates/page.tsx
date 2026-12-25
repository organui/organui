import Image from "next/image"
import Link from "next/link"
import { InstallButton } from "@/components/install-button"
import { PageHeader } from "@/components/page-header"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import {
  docsMetadata,
  organsPage,
  registryTemplates,
  templatesPage,
} from "@/lib/registry"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

export const metadata = docsMetadata(
  templatesPage.title,
  templatesPage.description,
  templatesPage.href
)

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col">
        <PageHeader title="Templates" description={templatesPage.description} />
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 pb-16 lg:px-8">
          {registryTemplates.length ? (
            <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
              {registryTemplates.map((template) => (
                <Template key={template.name} template={template} />
              ))}
            </ul>
          ) : (
            <Empty className="flex-none">
              <EmptyHeader>
                <EmptyTitle>The first templates are on the way</EmptyTitle>
                <EmptyDescription>
                  Until then, start from the components they are built with.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href={organsPage.href}
                  className={buttonVariants({ size: "sm" })}
                >
                  Browse Organs
                </Link>
              </EmptyContent>
            </Empty>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

// A picture of the whole page, which opens it live, and its install command.
function Template({
  template: { name, title, description, view, install },
}: {
  template: (typeof registryTemplates)[number]
}) {
  return (
    <li id={name} className="flex min-w-0 scroll-mt-24 flex-col gap-4">
      <Link
        href={view}
        target="_blank"
        className="group flex flex-col gap-4 rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="overflow-hidden rounded-xl border">
          {(["light", "dark"] as const).map((theme) => (
            <Image
              key={theme}
              src={`/blocks/${name}-${theme}.webp`}
              alt=""
              width={1440}
              height={900}
              sizes="(min-width: 1400px) 42rem, (min-width: 768px) 50vw, 100vw"
              className={
                theme === "light"
                  ? "w-full dark:hidden"
                  : "hidden w-full dark:block"
              }
            />
          ))}
        </span>
        <h2 className="font-medium underline-offset-4 group-hover:underline">
          {title}
          <span className="sr-only"> (opens in a new tab)</span>
        </h2>
      </Link>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="flex">
        <InstallButton command={install} />
      </div>
    </li>
  )
}
