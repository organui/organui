"use client"

import * as React from "react"
import { cn } from "cn"

import { BodyMap, bodyMapRegions } from "@/components/ui/body-map"
import { Button } from "@/components/ui/button"

export type SymptomCheckInAnswers = {
  /** Body map region ids, in the order they were chosen. */
  regions: string[]
  /** Pain right now, from 0 (none) to 10 (the worst imaginable). */
  severity: number
  /** The id of the answer to when it started. */
  since: string
  /** The ids of what makes it worse. */
  worse: string[]
  /** The answers as the patient's own sentence. */
  sentence: string
}

export type SymptomCheckInProps = {
  /** Who the patient is about to see. */
  clinician?: string
  /** When the appointment is, as the patient would say it. */
  time?: string
  /** What to call in an emergency, such as "112" or "911". */
  emergencyNumber?: string
  /**
   * Receives the answers and adds a Send button at the end. Without it, the
   * answers stay on the page for the patient to show.
   */
  onSubmit?: (answers: SymptomCheckInAnswers) => void
}

type Option = {
  id: string
  label: string
  /** How the answer reads inside the sentence. */
  phrase: string
}

const sinceOptions: Option[] = [
  { id: "today", label: "Today", phrase: "since today" },
  { id: "yesterday", label: "Yesterday", phrase: "since yesterday" },
  { id: "days", label: "A few days ago", phrase: "for a few days" },
  { id: "week", label: "Last week", phrase: "since last week" },
  { id: "month", label: "Last month", phrase: "since last month" },
  { id: "months", label: "Several months ago", phrase: "for several months" },
  { id: "years", label: "More than a year ago", phrase: "for over a year" },
]

const worseOptions: Option[] = [
  { id: "stairs", label: "Stairs", phrase: "on stairs" },
  { id: "walking", label: "Walking", phrase: "when walking" },
  { id: "standing", label: "Standing up", phrase: "when standing up" },
  { id: "lifting", label: "Lifting", phrase: "when lifting" },
  { id: "sitting", label: "Sitting still", phrase: "when sitting still" },
  { id: "lying", label: "Lying down", phrase: "when lying down" },
  { id: "night", label: "Night time", phrase: "at night" },
  { id: "eating", label: "Eating", phrase: "after eating" },
]
// Clears the other answers, and they clear it.
const nothing: Option = {
  id: "nothing",
  label: "Nothing in particular",
  phrase: "with no clear trigger",
}

const steps = ["where", "severity", "since", "worse"] as const
type Step = (typeof steps)[number]

const questions: Record<Step | "done", string> = {
  where: "Where does it hurt?",
  severity: "How bad is it right now?",
  since: "When did it start?",
  worse: "What makes it worse?",
  done: "Ready for your visit",
}

type Draft = {
  regions: string[]
  severity: number | null
  since: string | null
  worse: string[]
}

const blank: Draft = { regions: [], severity: null, since: null, worse: [] }

const regionLabels = new Map(bodyMapRegions.map(({ id, label }) => [id, label]))

function list(items: readonly string[]) {
  return items.length < 2
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

// "Left knee" reads as "my left knee", "Back of head" as "the back of my
// head" and "Left chest" as "the left side of my chest".
function inMyWords(label: string) {
  const text = label.charAt(0).toLowerCase() + label.slice(1)
  const part = /^(back|front|top) of (.+)$/.exec(text)
  if (part) return `the ${part[1]} of my ${part[2]}`
  const side = /^(left|right) (chest)$/.exec(text)
  if (side) return `the ${side[1]} side of my ${side[2]}`
  return `my ${text}`
}

function phrases(draft: Draft): Record<Step, string | null> {
  const places = draft.regions.map((id) => inMyWords(regionLabels.get(id)!))
  // A long list would drown the sentence; the summary names every place.
  const shown =
    places.length > 3
      ? [...places.slice(0, 2), `${places.length - 2} other places`]
      : places
  const where = list(shown)
  const worse = [...worseOptions, nothing]
    .filter(({ id }) => draft.worse.includes(id))
    .map(({ phrase }) => phrase)
  return {
    where: where ? where.charAt(0).toUpperCase() + where.slice(1) : null,
    severity: draft.severity === null ? null : `${draft.severity} out of 10`,
    since: sinceOptions.find(({ id }) => id === draft.since)?.phrase ?? null,
    worse: worse.length ? list(worse) : null,
  }
}

// The words between the answers.
function joins(draft: Draft): Record<Step, [before: string, after: string]> {
  const plural = draft.regions.length > 1 || draft.regions[0] === "head"
  return {
    where: ["", plural ? " hurt, " : " hurts, "],
    severity: ["about ", ", "],
    since: ["", ", "],
    worse: [draft.worse.includes(nothing.id) ? "" : "mostly ", "."],
  }
}

// What comes before a blank, where the answer brings its own first word.
const openings: Record<Step, string> = {
  where: "My ",
  severity: "about ",
  since: "since ",
  worse: "mostly ",
}

function sentence(draft: Draft) {
  const answer = phrases(draft)
  const join = joins(draft)
  return steps
    .map((step) => `${join[step][0]}${answer[step]}${join[step][1]}`)
    .join("")
}

// The page's own colours, in light and dark alike. It starts yellow and runs
// hotter with the pain.
function palette(severity: number | null) {
  const heat = (severity ?? 0) / 10
  const ink = "oklch(0.2 0.04 50)"
  return {
    "--background": `oklch(${0.87 - 0.14 * heat} ${0.17 + 0.015 * heat} ${92 - 56 * heat})`,
    "--foreground": ink,
    "--muted": "oklch(0.2 0.04 50 / 8%)",
    "--muted-foreground": "oklch(0.35 0.06 50)",
    "--primary": ink,
    "--primary-foreground": "oklch(0.98 0.02 92)",
    "--border": "oklch(0.2 0.04 50 / 25%)",
    "--input": "oklch(0.2 0.04 50 / 40%)",
    "--ring": ink,
    // The words of the sentence that are not the patient's.
    "--unsaid": "oklch(0.47 0.09 60)",
  } as React.CSSProperties
}

export function SymptomCheckIn({
  clinician = "Dr Lena Moreau",
  time = "Tuesday at 10:20",
  emergencyNumber = "your local emergency number",
  onSubmit,
}: SymptomCheckInProps) {
  const [draft, setDraft] = React.useState<Draft>(blank)
  const [step, setStep] = React.useState<Step | "done">("where")
  const heading = React.useRef<HTMLHeadingElement>(null)
  const moved = React.useRef(false)
  const answer = phrases(draft)
  const finished = steps.every((name) => answer[name] !== null)

  // The new question takes focus, so a keyboard or screen reader follows it.
  React.useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  function go(to: Step | "done") {
    moved.current = true
    setStep(to)
  }

  // On to the first question without an answer, so changing one answer at the
  // end leads straight back there.
  function advance(next: Draft) {
    setDraft(next)
    const open = phrases(next)
    go(steps.find((name) => open[name] === null) ?? "done")
  }

  return (
    <main
      style={palette(draft.severity)}
      className="grid min-h-svh grid-rows-[auto_1fr_auto] bg-background px-5 text-foreground transition-colors duration-700 motion-reduce:transition-none sm:px-8 lg:px-12"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 text-sm">
        <p className="font-medium">Check-in</p>
        <p className="text-muted-foreground">
          {clinician}, {time}
        </p>
      </header>

      <div className="grid content-start gap-10 pt-4 pb-10 sm:pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:content-center lg:items-center lg:gap-20 lg:py-6">
        <Sentence draft={draft} step={step} onEdit={go} />
        <section
          aria-labelledby="check-in-question"
          className="flex min-w-0 flex-col gap-6"
        >
          <h2
            id="check-in-question"
            ref={heading}
            tabIndex={-1}
            className="text-xl font-semibold tracking-tight outline-none"
          >
            {questions[step]}
          </h2>

          {step === "where" && (
            <>
              {/* The sentence already names the places, so the map's own list
                  is hidden and its count is left to screen readers. */}
              <BodyMap
                value={draft.regions}
                onValueChange={(regions) => setDraft({ ...draft, regions })}
                label={questions.where}
                className="[--primary:oklch(0.6_0.24_27)] [&_[role=checkbox][aria-checked=false]]:fill-foreground [&_[role=checkbox][aria-checked=false]]:hover:fill-foreground/70 [&_[role=status]]:sr-only [&_svg]:max-w-52 lg:[&_svg]:max-w-[min(17rem,25svh)] [&_ul]:hidden"
              />
              <Next
                disabled={draft.regions.length === 0}
                onClick={() => advance(draft)}
              />
            </>
          )}

          {step === "severity" && (
            <Severity
              value={draft.severity}
              onChange={(severity) => advance({ ...draft, severity })}
            />
          )}

          {step === "since" && (
            <Choices
              options={sinceOptions}
              value={draft.since ? [draft.since] : []}
              onChoose={(since) => advance({ ...draft, since })}
            />
          )}

          {step === "worse" && (
            <>
              <Choices
                columns
                options={[...worseOptions, nothing]}
                value={draft.worse}
                onChoose={(id) =>
                  setDraft({
                    ...draft,
                    worse: draft.worse.includes(id)
                      ? draft.worse.filter((item) => item !== id)
                      : id === nothing.id
                        ? [id]
                        : [
                            ...draft.worse.filter(
                              (item) => item !== nothing.id
                            ),
                            id,
                          ],
                  })
                }
              />
              <Next
                disabled={draft.worse.length === 0}
                onClick={() => advance(draft)}
              />
            </>
          )}

          {step === "done" && finished && (
            <Summary
              draft={draft}
              clinician={clinician}
              onRestart={() => {
                setDraft(blank)
                go("where")
              }}
              onSubmit={
                onSubmit &&
                (() =>
                  onSubmit({
                    regions: draft.regions,
                    severity: draft.severity!,
                    since: draft.since!,
                    worse: draft.worse,
                    sentence: sentence(draft),
                  }))
              }
            />
          )}
        </section>
      </div>

      <footer className="border-t py-5 text-sm text-pretty">
        <p>
          <strong className="font-semibold">
            Don&apos;t wait for your appointment
          </strong>{" "}
          if you have chest pain, trouble breathing, sudden weakness on one side
          or bleeding that won&apos;t stop. Call {emergencyNumber} now.
        </p>
      </footer>
    </main>
  )
}

/** The patient's sentence: their words stand out, and each can be changed. */
function Sentence({
  draft,
  step,
  onEdit,
}: {
  draft: Draft
  step: Step | "done"
  onEdit: (step: Step) => void
}) {
  const answer = phrases(draft)
  const join = joins(draft)
  return (
    <h1 className="text-[2.125rem] leading-[1.12] font-semibold tracking-tighter text-pretty text-(--unsaid) sm:text-5xl lg:text-6xl xl:text-7xl xl:leading-[1.08]">
      {steps.map((name) => {
        const [before, after] = join[name]
        const text = answer[name]
        const current = step === name
        return (
          // Each answer keeps its own line, so the sentence holds still as it
          // fills in.
          <span key={name} className="block">
            {text ? before : openings[name]}
            {text ? (
              <button
                type="button"
                aria-label={`${text}. Change`}
                aria-current={current ? "step" : undefined}
                onClick={() => onEdit(name)}
                className={cn(
                  "inline cursor-pointer rounded-sm text-start text-foreground underline decoration-transparent decoration-2 underline-offset-[0.14em] transition-colors outline-none hover:decoration-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50",
                  current && "decoration-foreground hover:decoration-foreground"
                )}
              >
                {text}
              </button>
            ) : (
              <span
                className={cn(
                  "inline-block w-[2.6em] border-b-2 border-foreground/30",
                  current && "border-foreground"
                )}
              >
                <span className="sr-only">blank</span>&nbsp;
              </span>
            )}
            {after}
          </span>
        )
      })}
    </h1>
  )
}

function Next({
  disabled,
  onClick,
}: {
  disabled: boolean
  onClick: () => void
}) {
  return (
    <div className="sticky bottom-0 -mx-5 bg-background px-5 py-3 sm:static sm:mx-0 sm:p-0">
      <Button
        disabled={disabled}
        onClick={onClick}
        className="h-12 w-full text-base sm:w-40"
      >
        Next
      </Button>
    </div>
  )
}

function Severity({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Pain from 0 to 10"
        className="grid grid-cols-4 border-t border-l"
      >
        {Array.from({ length: 11 }, (_, number) => (
          <button
            key={number}
            type="button"
            aria-pressed={value === number}
            aria-label={
              number === 0
                ? "0, no pain"
                : number === 10
                  ? "10, the worst pain imaginable"
                  : String(number)
            }
            onClick={() => onChange(number)}
            className={cn(
              "relative h-20 cursor-pointer border-r border-b text-3xl font-semibold tracking-tighter tabular-nums transition-colors outline-none hover:bg-foreground hover:text-background focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-foreground aria-pressed:text-background lg:h-28 lg:text-5xl",
              number === 10 && "col-span-2"
            )}
          >
            {number}
          </button>
        ))}
      </div>
      <p className="flex justify-between text-sm text-muted-foreground">
        <span>0 is no pain</span>
        <span>10 is the worst you can imagine</span>
      </p>
    </div>
  )
}

function Choices({
  options,
  value,
  onChoose,
  columns = false,
}: {
  options: readonly Option[]
  value: readonly string[]
  onChoose: (id: string) => void
  columns?: boolean
}) {
  return (
    <ul
      className={cn(
        "border-t",
        columns && "grid grid-cols-2 gap-x-6 sm:gap-x-10"
      )}
    >
      {options.map(({ id, label }) => (
        <li
          key={id}
          className={cn("border-b", id === nothing.id && "col-span-2")}
        >
          <button
            type="button"
            aria-pressed={value.includes(id)}
            onClick={() => onChoose(id)}
            className="w-full cursor-pointer py-3.5 text-start text-xl font-medium tracking-tight text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:font-semibold aria-pressed:text-foreground lg:text-2xl"
          >
            {label}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Summary({
  draft,
  clinician,
  onRestart,
  onSubmit,
}: {
  draft: Draft
  clinician: string
  onRestart: () => void
  onSubmit?: () => void
}) {
  const rows = [
    ["Where", draft.regions.map((id) => regionLabels.get(id)).join(", ")],
    ["Pain now", `${draft.severity} out of 10`],
    ["Started", sinceOptions.find(({ id }) => id === draft.since)?.label],
    [
      "Worse with",
      [...worseOptions, nothing]
        .filter(({ id }) => draft.worse.includes(id))
        .map(({ label }) => label)
        .join(", "),
    ],
  ]
  return (
    <>
      <dl className="border-t">
        {rows.map(([term, detail]) => (
          <div
            key={term}
            className="grid grid-cols-[7rem_1fr] gap-4 border-b py-4 sm:text-lg"
          >
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="font-medium">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="text-pretty text-muted-foreground">
        {onSubmit
          ? `Send this to ${clinician} before your visit.`
          : `Show this to ${clinician} when you go in.`}{" "}
        Select any of your words in the sentence to change them.
      </p>
      <div className="flex flex-wrap gap-3">
        {onSubmit && (
          <Button onClick={onSubmit} className="h-12 px-8 text-base">
            Send
          </Button>
        )}
        <Button
          variant="outline"
          onClick={onRestart}
          className="h-12 px-6 text-base"
        >
          Start again
        </Button>
      </div>
    </>
  )
}
