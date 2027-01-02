import Image from "next/image"
import Link from "next/link"
import { InstallButton } from "@/components/install-button"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import {
  docsMetadata,
  registryTemplates,
  templateKinds,
  templatesPage,
} from "@/lib/registry"
import { cn } from "@workspace/ui/lib/utils"

export const metadata = docsMetadata(
  templatesPage.title,
  templatesPage.description,
  templatesPage.href
)

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      {registryTemplates.length ? <Templates /> : <ComingSoon />}
      <SiteFooter />
    </div>
  )
}

function Templates() {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 py-16 md:py-24"
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
        <p className="text-muted-foreground">
          Complete pages built with OrganUI.
        </p>
      </header>
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {registryTemplates.map((template) => (
          <Template key={template.name} template={template} />
        ))}
      </ul>
    </main>
  )
}

// What the templates will be for, in type sized to fill the screen without
// scrolling.
function ComingSoon() {
  return (
    <main
      id="main"
      className="flex flex-1 flex-col justify-between gap-10 px-6 pt-6 pb-4 sm:pt-10"
    >
      <header className="grid grid-cols-[1fr_auto] text-base sm:text-lg">
        <h1 className="font-medium">Templates</h1>
        <p>Coming soon.</p>
        <p className="col-span-2 text-muted-foreground">
          Complete pages built with OrganUI.
        </p>
      </header>
      <ul
        aria-label="Kinds of templates"
        className="text-[length:clamp(3rem,(100svh-20rem)/4.8,13vw)] leading-none font-semibold tracking-[-0.055em]"
      >
        {templateKinds.map(({ id, plural }) => (
          <li key={id} className="border-t pt-[0.06em] pb-[0.14em]">
            {/* Lines the letters up with the rule above them. */}
            <span className="-ms-[0.06em]">{plural}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}

// A picture of the whole page and its title, which open it live, and a button
// that copies its install command.
function Template({
  template: { name, title, kind, view, install },
}: {
  template: (typeof registryTemplates)[number]
}) {
  return (
    <li id={name} className="relative flex min-w-0 scroll-mt-24 flex-col">
      <Link
        href={view}
        target="_blank"
        className="group flex flex-col gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="overflow-hidden rounded-xl border">
          {(["light", "dark"] as const).map((theme) => (
            <Image
              key={theme}
              src={`/blocks/${name}-${theme}.webp`}
              alt=""
              width={1440}
              height={900}
              sizes="(min-width: 1152px) 34rem, (min-width: 768px) 50vw, 100vw"
              className={cn(
                "aspect-[16/10] w-full object-cover object-top",
                theme === "light" ? "dark:hidden" : "hidden dark:block"
              )}
            />
          ))}
        </span>
        <div className="flex gap-2 pe-10 text-sm leading-7">
          <h2 className="font-medium underline-offset-4 group-hover:underline">
            {title}
            <span className="sr-only"> (opens in a new tab)</span>
          </h2>
          <p className="text-muted-foreground">{kind}</p>
        </div>
      </Link>
      <InstallButton
        command={install}
        iconOnly
        className="absolute end-0 bottom-0"
      />
    </li>
  )
}
