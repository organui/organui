"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { EcgTrace, syntheticEcgStream } from "@/components/ui/ecg-trace"
import {
  News2Chart,
  news2ParameterLabels,
  news2Parameters,
  news2Score,
  type News2Observation,
  type News2Parameter,
  type News2Risk,
  type Spo2Scale,
} from "@/components/ui/news2-chart"
import { IconPlaceholder } from "@/icons/icon-placeholder"

export type WardPatient = {
  id: string
  name: string
  age: number
  bed: string
  /** Why the patient is in hospital. */
  reason: string
  /** What the team has planned next. */
  plan: string
  /** Sets of observations, in any order. The newest one is scored. */
  observations: readonly News2Observation[]
  /** The SpO₂ scale the patient is prescribed. Defaults to 1. */
  spo2Scale?: Spo2Scale
}

export type Ward = {
  name: string
  /** The time the board is read at, an ISO 8601 date-time. */
  now: string
  patients: readonly WardPatient[]
}

// Minutes to the next set of observations, from the Royal College of
// Physicians' NEWS2 guidance. High risk is monitored continuously.
const intervals: Record<Exclude<News2Risk, "high">, number> = {
  low: 4 * 60,
  "low-medium": 60,
  medium: 60,
}

// A fixed locale and time zone render the same on the server and the client.
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})

/** The parameters that score more than in the set before, worst first. */
function worsened(
  latest: News2Observation,
  previous: News2Observation | undefined,
  scale: Spo2Scale
) {
  if (!previous) return []
  const now = news2Score(latest, scale).points
  const before = news2Score(previous, scale).points
  const rise = (parameter: News2Parameter) =>
    (now[parameter] ?? 0) - (before[parameter] ?? 0)
  return news2Parameters
    .filter((parameter) => rise(parameter) > 0)
    .sort((a, b) => rise(b) - rise(a))
}

function describeChange(
  parameter: News2Parameter,
  latest: News2Observation,
  previous: News2Observation
) {
  if (parameter === "onOxygen") return "Started on oxygen"
  if (parameter === "consciousness")
    return latest.consciousness === "confusion"
      ? "Newly confused"
      : "Less responsive"
  const [from, to] = [previous[parameter]!, latest[parameter]!]
  const digits = parameter === "temperature" ? 1 : 0
  return `${news2ParameterLabels[parameter]} ${from.toFixed(digits)} to ${to.toFixed(digits)}`
}

/** Scores a patient's newest observations and says when the next are due. */
function assess(patient: WardPatient, now: string) {
  const [latest, previous] = [...patient.observations].sort(
    (a, b) => Date.parse(b.time) - Date.parse(a.time)
  )
  const scale = patient.spo2Scale ?? 1
  const score = latest && news2Score(latest, scale)
  const total = score?.total ?? null
  const risk = score?.risk ?? null
  const changes =
    latest && previous
      ? worsened(latest, previous, scale).map((parameter) =>
          describeChange(parameter, latest, previous)
        )
      : []
  const before = previous ? news2Score(previous, scale).total : null
  let due = "Observations needed now"
  let overdue = true
  if (latest && risk === "high") {
    due = "Continuous monitoring"
    overdue = false
  } else if (latest && risk) {
    const interval = total === 0 ? 12 * 60 : intervals[risk as "low"]
    const time = Date.parse(latest.time) + interval * 60_000
    const late = Math.round((Date.parse(now) - time) / 60_000)
    overdue = late > 0
    due = overdue
      ? `Observations ${late} min late`
      : `Next observations ${clock.format(time)}`
  }
  return {
    patient,
    latest,
    total,
    risk,
    due,
    overdue,
    change:
      changes.slice(0, 2).join(", ") ||
      (before !== null && total !== null && total < before
        ? `Improving, score down from ${before}`
        : "Steady"),
  }
}

type Assessment = ReturnType<typeof assess>

const urgency: Record<News2Risk, number> = {
  low: 0,
  "low-medium": 1,
  medium: 2,
  high: 3,
}

/**
 * Highest risk first, then highest score: one parameter scoring 3 needs an
 * urgent review, so it outranks a low risk with the same total. A missing
 * score comes before everyone.
 */
function byNeed(a: Assessment, b: Assessment) {
  return (
    (b.risk ? urgency[b.risk] : 4) - (a.risk ? urgency[a.risk] : 4) ||
    (b.total ?? Infinity) - (a.total ?? Infinity) ||
    Number(b.overdue) - Number(a.overdue) ||
    a.patient.bed.localeCompare(b.patient.bed, "en", { numeric: true })
  )
}

/**
 * A ward's patients in the order to see them, with one patient's details
 * beside the list. Replace exampleWard with your own records.
 */
export function WardBoard({ ward = exampleWard }: { ward?: Ward }) {
  const list = React.useMemo(
    () => ward.patients.map((p) => assess(p, ward.now)).sort(byNeed),
    [ward]
  )
  // Nobody is chosen at first: wide screens show the first patient, and
  // phones the list.
  const [chosen, setChosen] = React.useState<string | null>(null)
  const shown = list.find(({ patient }) => patient.id === chosen) ?? list[0]
  const heading = React.useRef<HTMLHeadingElement>(null)
  const detail = React.useRef<HTMLElement>(null)
  const rows = React.useRef(new Map<string, HTMLButtonElement>())
  const focusNext = React.useRef<"details" | "list" | null>(null)
  const last = React.useRef<string | null>(null)

  // On a phone the details replace the list, so the focus moves with them.
  React.useEffect(() => {
    if (focusNext.current === "details") {
      detail.current?.scrollTo(0, 0)
      // The row is hidden only when the details have replaced the list.
      if (chosen && !rows.current.get(chosen)?.offsetParent) {
        window.scrollTo(0, 0)
        heading.current?.focus()
      }
    } else if (focusNext.current === "list" && last.current)
      rows.current.get(last.current)?.focus()
    focusNext.current = null
  }, [chosen])

  function choose(id: string) {
    last.current = id
    focusNext.current = "details"
    setChosen(id)
  }

  return (
    <main className="bg-background text-foreground lg:grid lg:h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div
        className={cn(
          "flex min-w-0 flex-col px-5 pt-8 pb-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pt-10",
          chosen && "max-lg:hidden"
        )}
      >
        <header className="flex flex-col gap-3 pb-8">
          <h1 className="text-5xl leading-none font-semibold tracking-tighter text-balance xl:text-6xl">
            {list[0] ? `See ${list[0].patient.name} first` : "No patients"}
          </h1>
          <p className="text-muted-foreground">
            {ward.name}, {day.format(Date.parse(ward.now))},{" "}
            {clock.format(Date.parse(ward.now))}
          </p>
        </header>
        <ol aria-label="Patients by NEWS2 score" className="flex flex-col">
          {list.map((entry) => (
            <li key={entry.patient.id} className="border-t">
              <Row
                entry={entry}
                current={entry === shown}
                onClick={() => choose(entry.patient.id)}
                ref={(node) => {
                  if (node) rows.current.set(entry.patient.id, node)
                  else rows.current.delete(entry.patient.id)
                }}
              />
            </li>
          ))}
        </ol>
        <p className="mt-auto border-t pt-6 text-sm text-muted-foreground">
          Fictional patients and a synthetic ECG. Not for clinical use.
        </p>
      </div>
      {shown && (
        <section
          ref={detail}
          aria-labelledby="ward-patient"
          className={cn(
            "min-w-0 px-5 pt-5 pb-10 sm:px-8 lg:overflow-y-auto lg:border-l lg:px-10 lg:pt-10",
            !chosen && "max-lg:hidden"
          )}
        >
          {/* The list's heading is hidden with it on phones. */}
          <h1 className="sr-only lg:hidden">{ward.name}</h1>
          <Button
            variant="ghost"
            className="mb-6 -ml-2.5 lg:hidden"
            onClick={() => {
              focusNext.current = "list"
              setChosen(null)
            }}
          >
            <IconPlaceholder
              lucide="ChevronLeftIcon"
              tabler="IconChevronLeft"
              hugeicons="ArrowLeft01Icon"
              phosphor="CaretLeftIcon"
              remixicon="RiArrowLeftSLine"
              aria-hidden="true"
              data-icon="inline-start"
            />
            All patients
          </Button>
          <Details key={shown.patient.id} entry={shown} heading={heading} />
        </section>
      )}
    </main>
  )
}

function Row({
  entry: { patient, total, risk, change, due, overdue },
  current,
  ref,
  ...props
}: {
  entry: Assessment
  current: boolean
  ref: React.Ref<HTMLButtonElement>
  onClick: () => void
}) {
  const calm = risk === "low" && !overdue
  return (
    <button
      ref={ref}
      type="button"
      aria-current={current || undefined}
      className="group grid w-full grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-x-3 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid-cols-[4.75rem_minmax(0,1fr)]"
      {...props}
    >
      <span
        className={cn(
          "text-5xl leading-none font-semibold tracking-tighter sm:text-6xl",
          risk === "high" && "text-destructive",
          risk === "low" && "text-muted-foreground"
        )}
      >
        <span className="sr-only">NEWS2 </span>
        {total ?? "?"}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-4">
          <span
            className={cn(
              "text-xl font-semibold tracking-tight underline-offset-4 group-hover:underline",
              calm && "font-medium",
              current &&
                "lg:underline lg:decoration-2 lg:underline-offset-[6px]"
            )}
          >
            {patient.name}
          </span>
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
            Bed {patient.bed}
          </span>
        </span>
        <span className="flex flex-col justify-between gap-x-4 text-sm sm:flex-row sm:items-baseline">
          <span className={cn(calm && "text-muted-foreground")}>{change}</span>
          <span
            className={cn(
              "tabular-nums",
              overdue ? "font-medium" : "text-muted-foreground"
            )}
          >
            {due}
          </span>
        </span>
      </span>
    </button>
  )
}

function Details({
  entry: { patient, latest, due },
  heading,
}: {
  entry: Assessment
  heading: React.Ref<HTMLHeadingElement>
}) {
  const heartRate = latest?.pulse
  const stream = React.useMemo(
    () => (heartRate ? syntheticEcgStream({ heartRate }) : undefined),
    [heartRate]
  )
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <h2
          id="ward-patient"
          ref={heading}
          tabIndex={-1}
          className="text-4xl leading-none font-semibold tracking-tighter outline-none"
        >
          {patient.name}
        </h2>
        <p className="text-muted-foreground">
          {patient.age} years old, bed {patient.bed}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3">
          {[
            ["In for", patient.reason],
            ["Plan", patient.plan],
            ["Next", due],
          ].map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-muted-foreground">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>
      <News2Chart
        observations={patient.observations}
        spo2Scale={patient.spo2Scale}
      />
      {stream && <EcgTrace stream={stream} label={`ECG, ${patient.name}`} />}
    </div>
  )
}

const at = (time: string) => `2026-12-18T${time}:00Z`

// Fictional patients, so the page shows something before you connect your own
// records. Not clinical guidance.
export const exampleWard: Ward = {
  name: "Ward 4 East",
  now: at("14:20"),
  patients: [
    {
      id: "amsel",
      name: "Ruth Amsel",
      age: 78,
      bed: "6",
      reason: "Pneumonia, admitted yesterday",
      plan: "Senior review now, blood cultures and lactate",
      observations: [
        {
          time: at("14:00"),
          respirationRate: 26,
          spo2: 92,
          onOxygen: true,
          systolic: 98,
          pulse: 114,
          consciousness: "alert",
          temperature: 38.7,
        },
        {
          time: at("13:00"),
          respirationRate: 22,
          spo2: 94,
          onOxygen: true,
          systolic: 108,
          pulse: 104,
          consciousness: "alert",
          temperature: 38.4,
        },
        {
          time: at("10:00"),
          respirationRate: 20,
          spo2: 95,
          onOxygen: false,
          systolic: 116,
          pulse: 96,
          consciousness: "alert",
          temperature: 38.1,
        },
        {
          time: at("06:00"),
          respirationRate: 19,
          spo2: 96,
          onOxygen: false,
          systolic: 122,
          pulse: 88,
          consciousness: "alert",
          temperature: 37.8,
        },
      ],
    },
    {
      id: "haddad",
      name: "Omar Haddad",
      age: 66,
      bed: "2",
      reason: "Bowel resection, two days after surgery",
      plan: "Surgical review, check the drain and repeat bloods",
      observations: [
        {
          time: at("13:05"),
          respirationRate: 22,
          spo2: 95,
          onOxygen: false,
          systolic: 104,
          pulse: 112,
          consciousness: "alert",
          temperature: 37.9,
        },
        {
          time: at("09:00"),
          respirationRate: 18,
          spo2: 96,
          onOxygen: false,
          systolic: 118,
          pulse: 92,
          consciousness: "alert",
          temperature: 37.4,
        },
        {
          time: at("05:00"),
          respirationRate: 16,
          spo2: 97,
          onOxygen: false,
          systolic: 124,
          pulse: 84,
          consciousness: "alert",
          temperature: 37.1,
        },
      ],
    },
    {
      id: "lindqvist",
      name: "Elsa Lindqvist",
      age: 84,
      bed: "11",
      reason: "Hip fracture, first day after surgery",
      plan: "Delirium screen, pain and bladder check",
      observations: [
        {
          time: at("13:40"),
          respirationRate: 17,
          spo2: 96,
          onOxygen: false,
          systolic: 134,
          pulse: 86,
          consciousness: "confusion",
          temperature: 37.2,
        },
        {
          time: at("09:30"),
          respirationRate: 16,
          spo2: 97,
          onOxygen: false,
          systolic: 138,
          pulse: 80,
          consciousness: "alert",
          temperature: 36.9,
        },
        {
          time: at("05:30"),
          respirationRate: 16,
          spo2: 97,
          onOxygen: false,
          systolic: 136,
          pulse: 78,
          consciousness: "alert",
          temperature: 36.8,
        },
      ],
    },
    {
      id: "brennan",
      name: "Michael Brennan",
      age: 71,
      bed: "4",
      reason: "COPD flare-up, target saturation 88 to 92%",
      plan: "Nebulisers every 4 hours, wean oxygen",
      spo2Scale: 2,
      observations: [
        {
          time: at("12:30"),
          respirationRate: 20,
          spo2: 90,
          onOxygen: true,
          systolic: 128,
          pulse: 92,
          consciousness: "alert",
          temperature: 36.9,
        },
        {
          time: at("08:30"),
          respirationRate: 23,
          spo2: 89,
          onOxygen: true,
          systolic: 132,
          pulse: 98,
          consciousness: "alert",
          temperature: 37.0,
        },
        {
          time: at("04:30"),
          respirationRate: 24,
          spo2: 87,
          onOxygen: true,
          systolic: 136,
          pulse: 102,
          consciousness: "alert",
          temperature: 37.1,
        },
      ],
    },
    {
      id: "costa",
      name: "Inês Costa",
      age: 39,
      bed: "9",
      reason: "Kidney infection",
      plan: "Switch to oral antibiotics this evening",
      observations: [
        {
          time: at("10:10"),
          respirationRate: 16,
          spo2: 98,
          onOxygen: false,
          systolic: 114,
          pulse: 94,
          consciousness: "alert",
          temperature: 37.6,
        },
        {
          time: at("06:10"),
          respirationRate: 18,
          spo2: 98,
          onOxygen: false,
          systolic: 110,
          pulse: 102,
          consciousness: "alert",
          temperature: 38.3,
        },
      ],
    },
    {
      id: "nakamura",
      name: "Kenji Nakamura",
      age: 58,
      bed: "1",
      reason: "Chest pain, heart attack ruled out",
      plan: "Home today after the echo report",
      observations: [
        {
          time: at("11:00"),
          respirationRate: 14,
          spo2: 98,
          onOxygen: false,
          systolic: 126,
          pulse: 68,
          consciousness: "alert",
          temperature: 36.6,
        },
        {
          time: at("07:00"),
          respirationRate: 14,
          spo2: 98,
          onOxygen: false,
          systolic: 130,
          pulse: 72,
          consciousness: "alert",
          temperature: 36.7,
        },
      ],
    },
    {
      id: "mwangi",
      name: "Grace Mwangi",
      age: 47,
      bed: "8",
      reason: "Gallbladder removal this morning",
      plan: "Eat, walk, then home tomorrow",
      observations: [
        {
          time: at("13:30"),
          respirationRate: 15,
          spo2: 95,
          onOxygen: false,
          systolic: 118,
          pulse: 76,
          consciousness: "alert",
          temperature: 36.4,
        },
        {
          time: at("11:30"),
          respirationRate: 14,
          spo2: 97,
          onOxygen: false,
          systolic: 112,
          pulse: 74,
          consciousness: "alert",
          temperature: 36.2,
        },
      ],
    },
    {
      id: "petrov",
      name: "Anton Petrov",
      age: 63,
      bed: "12",
      reason: "Leg cellulitis, day four",
      plan: "Mark the edge of the redness, review tomorrow",
      observations: [
        {
          time: at("12:00"),
          respirationRate: 15,
          spo2: 97,
          onOxygen: false,
          systolic: 138,
          pulse: 74,
          consciousness: "alert",
          temperature: 36.8,
        },
        {
          time: at("08:00"),
          respirationRate: 15,
          spo2: 97,
          onOxygen: false,
          systolic: 140,
          pulse: 78,
          consciousness: "alert",
          temperature: 37.0,
        },
      ],
    },
  ],
}
