"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  dosesOn,
  parseTime,
  type DoseStatus,
  type Medication,
  type ScheduledDose,
} from "@/components/ui/medication-schedule"

// Fictional prescriptions, so the page reads as a real one before you add
// yours.
export const exampleMedicines: readonly Medication[] = [
  {
    id: "levothyroxine",
    name: "Levothyroxine",
    dose: "50 micrograms",
    instructions: "With water, half an hour before breakfast.",
    times: ["07:00"],
  },
  {
    id: "metformin",
    name: "Metformin",
    dose: "500 mg",
    instructions: "With food.",
    times: ["08:00", "18:30"],
  },
  {
    id: "ramipril",
    name: "Ramipril",
    dose: "5 mg",
    instructions: "With or without food.",
    times: ["13:00"],
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    dose: "20 mg",
    instructions: "One tablet with water.",
    times: ["21:00"],
  },
]

const exampleDate = "2027-01-15"

export type MedicinesTodayProps = {
  medicines?: readonly Medication[]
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
  const time = parseTime(now)
  const passed = dose && dose.minutes <= time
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
    <main className="mx-auto grid min-h-svh w-full max-w-[90rem] grid-rows-[auto_1fr_auto] px-5 sm:px-8 lg:px-12">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 text-sm">
        <p className="font-medium">Medicines today</p>
        <p className="text-muted-foreground tabular-nums">
          {new Intl.DateTimeFormat(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          }).format(new Date(`${date}T00:00:00Z`))}
          , {now}
        </p>
      </header>

      <div className="grid content-between gap-12 pt-6 pb-10 sm:pt-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:content-center lg:items-center lg:gap-20 lg:py-6">
        <section
          aria-labelledby="medicines-question"
          className="flex min-h-80 flex-col justify-between gap-8 lg:min-h-[28rem]"
        >
          <div className="flex flex-col gap-5">
            <h1
              id="medicines-question"
              ref={heading}
              tabIndex={-1}
              className="text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[0.95] font-semibold tracking-tighter text-balance outline-none"
            >
              {!dose
                ? "That's everything for today"
                : passed
                  ? `Did you take ${inText(dose)} at ${dose.time}?`
                  : `Next, ${inText(dose)} at ${dose.time}`}
            </h1>
            {dose && (
              <p className="text-lg text-pretty sm:text-xl">
                <span className="font-medium">{dose.medication.dose}.</span>{" "}
                <span className="text-muted-foreground">
                  {dose.medication.instructions}
                </span>
              </p>
            )}
          </div>
          {dose && (
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => mark(dose, "taken")}
                className="h-14 px-8 text-lg max-sm:w-full"
              >
                {passed ? "Yes, I took it" : "I've taken it"}
              </Button>
              <Button
                variant="outline"
                onClick={() => mark(dose, "skipped")}
                className="h-14 px-8 text-lg max-sm:w-full"
              >
                {passed ? "No, I missed it" : "Skip it"}
              </Button>
            </div>
          )}
        </section>

        <section aria-labelledby="medicines-day">
          <h2 id="medicines-day" className="pb-3 text-sm text-muted-foreground">
            {answered} of {doses.length} answered
          </h2>
          <ol className="border-t">
            {doses.map((item) => {
              const done = status[item.key]
              const current = item.key === dose?.key
              return (
                <li
                  key={item.key}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "grid min-h-16 grid-cols-[4rem_1fr_auto] items-baseline gap-3 border-b py-4 text-lg sm:grid-cols-[5rem_1fr_auto]",
                    !current && "text-muted-foreground"
                  )}
                >
                  <span className="tabular-nums">{item.time}</span>
                  <span className={cn(current && "font-semibold")}>
                    {item.medication.name}
                  </span>
                  {done && (
                    <button
                      type="button"
                      aria-label={`${item.medication.name} at ${item.time}: ${done === "taken" ? "taken" : "missed"}. Undo`}
                      onClick={() => mark(item)}
                      className="group cursor-pointer rounded-sm text-base underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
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
      </div>

      <footer className="border-t py-5 text-sm text-pretty">
        <p>{help}</p>
      </footer>
    </main>
  )
}

// Medicine names are written small inside a sentence, unless they are brands
// with capitals of their own.
function inText({ medication: { name } }: ScheduledDose) {
  return /^[A-Z][a-z]+$/.test(name) ? name.toLowerCase() : name
}
