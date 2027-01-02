"use client"

import * as React from "react"
import { cn } from "cn"

import { heartModel } from "@/components/heart"
import { liverModel } from "@/components/liver"
import { OrganViewer, type OrganModel } from "@/components/organ-viewer"
import { thyroidModel } from "@/components/thyroid"
import { Button } from "@/components/ui/button"
import {
  addDays,
  dosesOn,
  parseTime,
  type DoseStatus,
  type Medication,
  type ScheduledDose,
} from "@/components/ui/medication-schedule"

export type Medicine = Medication & {
  /** What it does, in a sentence the patient would use. */
  purpose?: string
  /** The organ that sentence is about. */
  organ?: { model: OrganModel; view?: string }
}

// Fictional prescriptions, so the page reads as a real one before you add
// yours.
export const exampleMedicines: readonly Medicine[] = [
  {
    id: "levothyroxine",
    name: "Levothyroxine",
    dose: "50 micrograms",
    instructions: "With water, half an hour before breakfast.",
    purpose: "Stands in for the hormone your thyroid is short of.",
    organ: { model: thyroidModel },
    times: ["07:00"],
  },
  {
    id: "metformin",
    name: "Metformin",
    dose: "500 mg",
    instructions: "With food.",
    purpose: "Your liver lets less sugar into your blood.",
    organ: { model: liverModel },
    times: ["08:00", "18:30"],
  },
  {
    id: "ramipril",
    name: "Ramipril",
    dose: "5 mg",
    instructions: "With or without food.",
    purpose:
      "Your blood vessels relax, so your heart has less to push against.",
    organ: { model: heartModel },
    times: ["13:00"],
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    dose: "20 mg",
    instructions: "One tablet with water.",
    purpose: "Your liver makes less cholesterol.",
    organ: { model: liverModel, view: "Anterior" },
    times: ["21:00"],
  },
]

const exampleDate = "2027-01-15"

export type MedicinesTodayProps = {
  medicines?: readonly Medicine[]
  /** Today, as YYYY-MM-DD. */
  date?: string
  /** The time now, as HH:MM. */
  now?: string
  /** What has been taken or skipped so far, by dose key. */
  defaultStatus?: Readonly<Record<string, DoseStatus>>
  /** Called with everything taken or skipped after each change. */
  onStatusChange?: (status: Record<string, DoseStatus>) => void
  /** Used to write the date. */
  locale?: string
  /** Who to ask about a missed dose. */
  help?: string
}

// The page takes the colour of the sky at the time of the dose, in place of the
// theme's colours, in light and dark alike.
const skies = {
  morning: { sky: "oklch(0.83 0.14 62)", dark: false },
  day: { sky: "oklch(0.78 0.13 232)", dark: false },
  evening: { sky: "oklch(0.4 0.17 295)", dark: true },
  night: { sky: "oklch(0.23 0.075 272)", dark: true },
}

function palette(minutes: number) {
  const hour = minutes / 60
  const { sky, dark } =
    skies[
      hour >= 20 || hour < 5
        ? "night"
        : hour < 11
          ? "morning"
          : hour < 17
            ? "day"
            : "evening"
    ]
  const ink = dark ? "oklch(0.98 0.01 250)" : "oklch(0.2 0.05 265)"
  return {
    "--background": sky,
    "--foreground": ink,
    "--muted": `color-mix(in oklab, ${sky} 85%, ${ink})`,
    "--muted-foreground": `color-mix(in oklab, ${sky} 22%, ${ink})`,
    "--primary": ink,
    "--primary-foreground": sky,
    "--border": `color-mix(in oklab, ${sky} 70%, ${ink})`,
    "--input": `color-mix(in oklab, ${sky} 55%, ${ink})`,
    "--ring": ink,
  } as React.CSSProperties
}

/**
 * One patient's medicines for today. The page asks about the first dose that
 * has passed without an answer, then names the next one.
 */
export function MedicinesToday({
  medicines = exampleMedicines,
  date = exampleDate,
  now = "17:50",
  defaultStatus = {
    [`levothyroxine@${exampleDate}T07:00`]: "taken",
    [`metformin@${exampleDate}T08:00`]: "taken",
  },
  onStatusChange,
  locale = "en-GB",
  help = "Ask your pharmacist what to do about a missed dose. Don't take two at once to catch up.",
}: MedicinesTodayProps) {
  const [status, setStatus] =
    React.useState<Readonly<Record<string, DoseStatus>>>(defaultStatus)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const doses = dosesOn(medicines, date)
  const dose = doses.find(({ key }) => !status[key])
  const tomorrow = dosesOn(medicines, addDays(date, 1))[0]
  const time = parseTime(now)
  const passed = dose && dose.minutes <= time
  const medicine = medicines.find(
    ({ id }) => id === (dose ?? tomorrow)?.medication.id
  )
  const answered = doses.length - doses.filter(({ key }) => !status[key]).length

  function mark({ key }: ScheduledDose, value?: DoseStatus) {
    const next = { ...status }
    if (value) next[key] = value
    else delete next[key]
    setStatus(next)
    onStatusChange?.(next)
    // The question changes, so it is read out again.
    heading.current?.focus({ preventScroll: true })
  }

  return (
    <main
      style={palette(dose?.minutes ?? 23 * 60)}
      className="grid min-h-svh grid-rows-[auto_1fr_auto] bg-background text-foreground transition-colors duration-500 motion-reduce:transition-none"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-5 text-sm sm:px-8 lg:px-12">
        <p className="font-medium">Medicines today</p>
        <p className="tabular-nums">
          {new Intl.DateTimeFormat(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          }).format(new Date(`${date}T00:00:00Z`))}
          , {now}
        </p>
      </header>

      <section
        aria-labelledby="medicines-question"
        className="grid content-start gap-x-10 gap-y-6 px-5 pt-4 pb-8 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto] lg:content-stretch lg:px-12 lg:pt-8 lg:pb-12"
      >
        <div className="flex flex-col gap-5">
          <h1
            id="medicines-question"
            ref={heading}
            tabIndex={-1}
            className="text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.92] font-semibold tracking-tighter text-balance outline-none"
          >
            {!dose
              ? "That's everything for today"
              : passed
                ? `Did you take ${inText(dose)} at ${dose.time}?`
                : `Next, ${inText(dose)} at ${dose.time}`}
          </h1>
          {!dose && tomorrow && (
            <p className="text-lg sm:text-xl">
              Tomorrow starts with {inText(tomorrow)} at {tomorrow.time}.
            </p>
          )}
          {dose && (
            <p className="max-w-lg text-lg leading-snug text-pretty sm:text-xl">
              {medicine?.purpose}{" "}
              <span className="font-semibold">
                {dose.medication.dose}. {dose.medication.instructions}
              </span>
            </p>
          )}
        </div>
        {medicine?.organ && (
          // Wheeling over the organ scrolls the page.
          <div
            onWheelCapture={(event) => {
              if (!event.ctrlKey) event.stopPropagation()
            }}
            className="relative h-60 lg:row-span-2 lg:h-auto lg:min-h-96"
          >
            <OrganViewer
              key={medicine.id}
              model={medicine.organ.model}
              defaultView={medicine.organ.view}
              controls={false}
              label={`${medicine.organ.model.name}, in 3D`}
              className="absolute inset-0 h-full rounded-none border-0 bg-transparent pointer-coarse:[&_canvas]:pointer-events-none [&>p[aria-hidden]]:hidden"
            />
          </div>
        )}
        {dose && (
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => mark(dose, "taken")}
              className="h-14 px-8 text-lg max-sm:w-full"
            >
              {passed ? "Yes, I took it" : "I've taken it"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => mark(dose, "skipped")}
              className="h-14 border-foreground px-8 text-lg max-sm:w-full"
            >
              {passed ? "No, I missed it" : "Skip it"}
            </Button>
          </div>
        )}
      </section>

      <div>
        <section aria-labelledby="medicines-day">
          <h2 id="medicines-day" className="sr-only">
            {answered} of {doses.length} answered
          </h2>
          <ol className="border-t lg:grid lg:auto-cols-fr lg:grid-flow-col">
            {doses.map((item) => {
              const done = status[item.key]
              const current = item.key === dose?.key
              return (
                <li
                  key={item.key}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "grid grid-cols-[4rem_1fr_auto] items-baseline gap-x-3 px-5 py-4 not-first:border-t sm:px-8 lg:min-h-28 lg:grid-cols-[1fr_auto] lg:content-between lg:px-5 lg:not-first:border-t-0 lg:not-first:border-l lg:first:pl-12",
                    current && "bg-foreground text-background"
                  )}
                >
                  <span className="tabular-nums">{item.time}</span>
                  <span className="text-lg font-medium lg:order-last lg:col-span-2 lg:text-xl lg:tracking-tight">
                    {item.medication.name}
                  </span>
                  {done && (
                    <button
                      type="button"
                      aria-label={`${item.medication.name} at ${item.time}: ${done === "taken" ? "taken" : "missed"}. Undo`}
                      onClick={() => mark(item)}
                      className="group cursor-pointer rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="group-hover:hidden group-focus-visible:hidden">
                        {done === "taken" ? "Taken" : "Missed"}
                      </span>
                      <span className="hidden group-hover:inline group-focus-visible:inline">
                        Undo
                      </span>
                    </button>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
        <footer className="border-t px-5 py-5 text-sm text-pretty sm:px-8 lg:px-12">
          <p>{help}</p>
        </footer>
      </div>
    </main>
  )
}

// Medicine names are written small inside a sentence, unless they are brands
// with capitals of their own.
function inText({ medication: { name } }: ScheduledDose) {
  return /^[A-Z][a-z]+$/.test(name) ? name.toLowerCase() : name
}
