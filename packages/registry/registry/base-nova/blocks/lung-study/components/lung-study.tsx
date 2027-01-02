"use client"

import * as React from "react"

import { lungsModel } from "@/components/lungs"
import { OrganViewer } from "@/components/organ-viewer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type StudyQuestion = {
  id: string
  question: string
  /** The answer that lets someone join. */
  needs: "yes" | "no"
  /** Said when the other answer is given. */
  otherwise: string
}

export type Study = {
  name: string
  /** What the study wants to find out, in a sentence or two. */
  purpose: string
  email: string
  /** The study in numbers, such as 3 visits. */
  facts: readonly { value: string; label: string }[]
  questions: readonly StudyQuestion[]
  visits: readonly { when: string; title: string; text: string }[]
  /** What a volunteer should know before saying yes. */
  risks: readonly string[]
}

// A fictional study, so the page reads as a real one before you add yours.
export const exampleStudy: Study = {
  name: "The Tidewater Study",
  purpose:
    "We want to know if ten minutes of slow breathing a day changes how much air healthy lungs can move. Nobody has measured it for long enough.",
  email: "hello@tidewater.example",
  facts: [
    { value: "3", label: "visits to our lab in Bristol" },
    { value: "6", label: "weeks from first to last" },
    { value: "£240", label: "for your time, plus travel" },
  ],
  questions: [
    {
      id: "age",
      question: "Are you between 18 and 65?",
      needs: "yes",
      otherwise: "This study is only for people between 18 and 65.",
    },
    {
      id: "smoking",
      question: "Do you smoke or vape?",
      needs: "no",
      otherwise:
        "Smoke and vapour change the numbers we measure, so we can't include you in this one.",
    },
    {
      id: "infection",
      question: "Have you had a chest infection in the last month?",
      needs: "no",
      otherwise:
        "Your lungs need a month to recover first. Come back after that.",
    },
  ],
  visits: [
    {
      when: "Day 1",
      title: "Breathe out, hard",
      text: "You blow into a tube as fast as you can, three times. We write down how much air comes out. It takes an hour, mostly talking.",
    },
    {
      when: "Week 3",
      title: "The same again",
      text: "By now you have done ten minutes of slow breathing every evening, or nothing at all. A coin decides which.",
    },
    {
      when: "Week 6",
      title: "Last breath out",
      text: "One more test, then we show you all three results side by side. They are yours to keep.",
    },
  ],
  risks: [
    "Blowing hard can make you dizzy for a minute. You sit down for it.",
    "You may end up in the group that does nothing. We need you just as much.",
    "You can stop at any time without giving a reason.",
  ],
}

const huge = "font-semibold tracking-tighter text-balance"
const row = "border-t px-5 sm:px-8"

/**
 * A page that recruits volunteers for a study, with the questions that decide
 * who can join. Pass your own study, and onJoin to receive the volunteers.
 */
export function LungStudy({
  study = exampleStudy,
  onJoin,
}: {
  study?: Study
  /** Called with the email address of someone who can join. */
  onJoin?: (email: string) => void
}) {
  return (
    // The page is always dark, whatever the site's theme.
    <div className="dark bg-background text-foreground scheme-dark">
      <header className="flex items-center justify-between gap-6 px-5 py-5 text-sm sm:px-8">
        <span className="text-base font-semibold tracking-tight">
          {study.name}
        </span>
        <a
          href="#join"
          className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Can I join?
        </a>
      </header>
      <main>
        <section className="flex min-h-[calc(100svh-4rem)] flex-col">
          {/* Wheeling over the lungs scrolls the page. */}
          <div
            onWheelCapture={(event) => {
              if (!event.ctrlKey) event.stopPropagation()
            }}
            className="relative min-h-80 flex-1"
          >
            <OrganViewer
              model={lungsModel}
              controls={false}
              label="The lungs, in 3D"
              className="absolute inset-0 h-full rounded-none border-0 bg-transparent pointer-coarse:[&_canvas]:pointer-events-none [&>p[aria-hidden]]:hidden"
            />
          </div>
          <h1 className="px-5 text-center text-[clamp(3.5rem,11.4vw,13rem)] leading-[0.86] font-semibold tracking-[-0.06em] text-balance sm:px-8">
            Lend us your lungs
          </h1>
          <p className="mx-auto max-w-xl px-5 pt-8 pb-10 text-center text-lg leading-snug text-pretty sm:px-8">
            {study.purpose}
          </p>
        </section>

        <ul className="grid sm:grid-cols-3">
          {study.facts.map(({ value, label }) => (
            <li
              key={label}
              className={`${row} flex flex-col gap-2 py-8 sm:py-12 sm:not-first:border-l`}
            >
              <span className={`${huge} text-7xl leading-none lg:text-9xl`}>
                {value}
              </span>
              <span className="text-lg text-muted-foreground">{label}</span>
            </li>
          ))}
        </ul>

        <Join study={study} onJoin={onJoin} />

        <section aria-labelledby="visits-title">
          <h2
            id="visits-title"
            className={`${huge} ${row} py-10 text-5xl leading-[0.95] lg:py-16 lg:text-8xl`}
          >
            What you would do
          </h2>
          <ol>
            {study.visits.map(({ when, title, text }) => (
              <li
                key={when}
                className={`${row} grid gap-x-10 gap-y-3 py-8 lg:grid-cols-12 lg:py-10`}
              >
                <p className="text-lg text-muted-foreground lg:col-span-2">
                  {when}
                </p>
                <h3
                  className={`${huge} text-3xl leading-none lg:col-span-5 lg:text-5xl`}
                >
                  {title}
                </h3>
                <p className="max-w-lg text-lg leading-snug text-pretty lg:col-span-5">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="risks-title"
          className={`${row} grid gap-x-10 gap-y-8 py-20 lg:grid-cols-12 lg:py-32`}
        >
          <h2 id="risks-title" className="text-lg lg:col-span-2">
            Before you say yes
          </h2>
          <ul
            className={`${huge} flex flex-col gap-6 text-3xl leading-[1.05] lg:col-span-10 lg:text-5xl`}
          >
            {study.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </section>
      </main>
      <footer
        className={`${row} flex flex-wrap justify-between gap-x-10 gap-y-3 py-6 text-sm text-muted-foreground`}
      >
        <p>{study.email}</p>
        <p>A fictional study. Nobody is being recruited.</p>
      </footer>
    </div>
  )
}

function Join({
  study,
  onJoin,
}: {
  study: Study
  onJoin?: (email: string) => void
}) {
  const id = React.useId()
  const [answers, setAnswers] = React.useState<Record<string, "yes" | "no">>({})
  const [joined, setJoined] = React.useState(false)
  const blocked = study.questions.find(
    ({ id, needs }) => answers[id] && answers[id] !== needs
  )
  const left = study.questions.filter(({ id }) => !answers[id]).length
  const canJoin = !blocked && left === 0

  return (
    <section id="join" aria-labelledby={`${id}-title`}>
      <h2
        id={`${id}-title`}
        className={`${huge} ${row} py-10 text-5xl leading-[0.95] lg:py-16 lg:text-8xl`}
      >
        Can I join?
      </h2>
      {study.questions.map((item) => (
        <fieldset
          key={item.id}
          disabled={joined}
          className={`${row} flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 py-6`}
        >
          <legend className="float-left text-2xl tracking-tight lg:text-3xl">
            {item.question}
          </legend>
          <div className="flex gap-8">
            {(["yes", "no"] as const).map((answer) => (
              <button
                key={answer}
                type="button"
                aria-pressed={answers[item.id] === answer}
                onClick={() => setAnswers({ ...answers, [item.id]: answer })}
                className="cursor-pointer rounded-sm text-3xl leading-none font-semibold tracking-tighter text-muted-foreground capitalize decoration-2 underline-offset-8 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:pointer-events-none aria-pressed:text-foreground aria-pressed:underline lg:text-4xl"
              >
                {answer}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {/* As tall as the form, so answering doesn't move the page. */}
      <div
        className={`${row} grid min-h-56 content-start gap-x-10 gap-y-6 pt-8 pb-20 lg:min-h-64 lg:grid-cols-2 lg:pb-32`}
      >
        <p
          role="status"
          className="max-w-lg text-2xl leading-tight tracking-tight text-pretty lg:text-3xl"
        >
          {joined
            ? "Thank you. We'll write to you within two days."
            : blocked
              ? blocked.otherwise
              : canJoin
                ? "You can. Leave your email and we'll send you the details."
                : left === study.questions.length
                  ? `${left} short questions, and you will know.`
                  : `${left} to go.`}
        </p>
        {canJoin && !joined && (
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              onJoin?.(String(data.get("email")))
              setJoined(true)
            }}
          >
            <div className="flex min-w-56 flex-1 flex-col gap-2">
              <Label htmlFor={`${id}-email`}>Email</Label>
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                className="h-11"
              />
            </div>
            <Button type="submit" className="h-11 px-6">
              Join the study
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}
