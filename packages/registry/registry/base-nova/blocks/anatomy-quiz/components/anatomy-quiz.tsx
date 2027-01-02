"use client"

import * as React from "react"
import { cn } from "cn"

import { brainModel } from "@/components/brain"
import {
  OrganViewer,
  type OrganModel,
  type OrganViewerHandle,
} from "@/components/organ-viewer"
import { Button } from "@/components/ui/button"

export type QuizQuestion = {
  /** The structure lit up on the model. */
  structureId: string
  /** The named view that shows it best. */
  view: string
  /** The names to choose from, in the order shown. */
  options: readonly string[]
  answer: string
  /** One sentence, shown once it is answered. */
  explanation: string
  /** Structures taken away for this question, because they are in front. */
  hiddenIds?: readonly string[]
}

export type Quiz = {
  title: string
  model: OrganModel
  questions: readonly QuizQuestion[]
}

// Teaching text. Have someone who teaches anatomy review it, and anything you
// replace it with.
export const brainQuiz: Quiz = {
  title: "The brain",
  model: brainModel,
  questions: [
    {
      structureId: "left-frontal",
      view: "Left lateral",
      options: [
        "Parietal lobe",
        "Frontal lobe",
        "Temporal lobe",
        "Occipital lobe",
      ],
      answer: "Frontal lobe",
      explanation:
        "It plans and decides, and it moves the other side of the body.",
    },
    {
      structureId: "cerebellum",
      view: "Posterior",
      options: ["Cerebellum", "Pons", "Occipital lobe", "Medulla"],
      answer: "Cerebellum",
      explanation: "It keeps movement smooth and balanced.",
    },
    {
      structureId: "right-temporal",
      view: "Right lateral",
      options: [
        "Frontal lobe",
        "Occipital lobe",
        "Parietal lobe",
        "Temporal lobe",
      ],
      answer: "Temporal lobe",
      explanation: "It deals with hearing and with much of memory.",
    },
    {
      structureId: "pons",
      view: "Inferior",
      options: ["Medulla", "Midbrain", "Pons", "Cerebellum"],
      answer: "Pons",
      explanation:
        "It links the cerebellum to the rest of the brain and helps to set the pace of breathing.",
    },
    {
      structureId: "left-occipital",
      view: "Posterior",
      options: [
        "Occipital lobe",
        "Cerebellum",
        "Parietal lobe",
        "Temporal lobe",
      ],
      answer: "Occipital lobe",
      explanation: "Nearly all of it is for seeing.",
    },
    {
      structureId: "medulla",
      view: "Inferior",
      options: ["Pons", "Medulla", "Midbrain", "Temporal lobe"],
      answer: "Medulla",
      explanation:
        "It keeps the heart and lungs going without you thinking about it.",
    },
    {
      structureId: "right-parietal",
      view: "Superior",
      options: [
        "Frontal lobe",
        "Temporal lobe",
        "Parietal lobe",
        "Occipital lobe",
      ],
      answer: "Parietal lobe",
      explanation: "It feels touch and keeps track of where the body is.",
    },
    {
      structureId: "left-lateral-ventricle",
      view: "Left lateral",
      options: [
        "Hippocampus",
        "Fourth ventricle",
        "Third ventricle",
        "Lateral ventricle",
      ],
      answer: "Lateral ventricle",
      explanation:
        "It is a space filled with the fluid that cushions the brain.",
      hiddenIds: [
        "left-frontal",
        "left-parietal",
        "left-temporal",
        "left-occipital",
        "left-hippocampus",
      ],
    },
  ],
}

// The page's own colours, in place of the theme's, in light and dark alike.
const palette = {
  "--background": "oklch(0.75 0.15 12)",
  "--foreground": "oklch(0.19 0.06 275)",
  "--muted": "oklch(0.82 0.1 12)",
  "--muted-foreground": "oklch(0.34 0.09 330)",
  "--primary": "oklch(0.19 0.06 275)",
  "--primary-foreground": "oklch(0.98 0.01 12)",
  "--border": "oklch(0.19 0.06 275 / 25%)",
  "--ring": "oklch(0.19 0.06 275)",
} as React.CSSProperties
// The model is cast in plaster, with only the part in question in colour.
const plaster = "#efe9df"
const lit = "#2b3fe0"
const missed = "#1b1a2e"

/** A lit structure and four names, one question at a time. */
export function AnatomyQuiz({
  quiz = brainQuiz,
  onFinish,
}: {
  quiz?: Quiz
  /** Called with the number of right answers after the last question. */
  onFinish?: (score: number) => void
}) {
  const { questions } = quiz
  const [position, setPosition] = React.useState(0)
  const [answers, setAnswers] = React.useState<readonly string[]>([])
  const viewer = React.useRef<OrganViewerHandle>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const next = React.useRef<HTMLButtonElement>(null)
  // The structure being looked at again, from the results.
  const [review, setReview] = React.useState<string | null>(null)
  const question = questions[position]
  const given = answers[position]
  const score = questions.filter(
    ({ answer }, index) => answers[index] === answer
  ).length

  // The results colour every part that came up: lit if right, dark if missed.
  // The model also names what it is pointed at, which would give answers away.
  const model = React.useMemo<OrganModel>(() => {
    const colors = new Map(
      question || review
        ? [[question?.structureId ?? review, lit]]
        : questions.map(({ structureId, answer }, index) => [
            structureId,
            answers[index] === answer ? lit : missed,
          ])
    )
    return {
      ...quiz.model,
      structures: quiz.model.structures.map((structure) => ({
        ...structure,
        label: question ? "What is it?" : structure.label,
        color: colors.get(structure.id) ?? plaster,
      })),
    }
  }, [quiz.model, questions, question, review, answers])
  const shown =
    question ?? questions.find(({ structureId }) => structureId === review)
  const visibility = Object.fromEntries(
    (shown?.hiddenIds ?? []).map((id) => [id, false])
  )

  // Answering puts focus on Next, so Enter carries on.
  React.useEffect(() => {
    if (given) next.current?.focus({ preventScroll: true })
  }, [given])

  function go(to: number) {
    setReview(null)
    setPosition(to)
    viewer.current?.setView(questions[to]?.view ?? quiz.model.defaultView)
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  return (
    <main
      style={palette}
      className="flex min-h-svh flex-col bg-background text-foreground"
      onKeyDown={(event) => {
        const option = question?.options[Number(event.key) - 1]
        if (!option || given || event.ctrlKey || event.metaKey || event.altKey)
          return
        setAnswers([...answers, option])
      }}
    >
      <header className="flex items-baseline justify-between gap-6 px-5 pt-5 text-sm sm:px-8">
        <p className="font-medium">{quiz.title}</p>
        <p className="text-muted-foreground tabular-nums">
          {question ? `${position + 1} of ${questions.length}` : "All answered"}
        </p>
      </header>

      <div className="relative min-h-64 flex-1">
        <OrganViewer
          ref={viewer}
          model={model}
          defaultView={questions[0]?.view}
          visibility={visibility}
          controls={false}
          label={`${quiz.model.name}, in 3D`}
          className="absolute inset-0 h-full rounded-none border-0 bg-transparent [&>p[aria-hidden]]:hidden"
        />
      </div>

      {question ? (
        <section aria-labelledby="quiz-question">
          <div className="flex min-h-28 flex-wrap items-end justify-between gap-x-10 gap-y-4 px-5 pb-6 sm:px-8">
            <h1
              id="quiz-question"
              ref={heading}
              tabIndex={-1}
              className="text-4xl leading-none font-semibold tracking-tighter outline-none sm:text-5xl lg:text-7xl"
            >
              What is this?
            </h1>
            <div className="flex min-h-11 flex-1 items-center justify-end gap-6 max-sm:min-w-full max-sm:justify-between">
              <p role="status" className="max-w-md text-pretty">
                {given && (
                  <>
                    <span className="font-semibold">
                      {given === question.answer
                        ? "Yes."
                        : `No, the ${question.answer.toLowerCase()}.`}
                    </span>{" "}
                    {question.explanation}
                  </>
                )}
              </p>
              {given && (
                <Button
                  ref={next}
                  className="h-11 px-6"
                  onClick={() => {
                    if (position + 1 === questions.length) onFinish?.(score)
                    go(position + 1)
                  }}
                >
                  {position + 1 === questions.length ? "Finish" : "Next"}
                </Button>
              )}
            </div>
          </div>
          <ol className="grid border-t sm:grid-cols-2 lg:grid-cols-4">
            {question.options.map((option, index) => (
              <li
                key={option}
                className="border-b sm:odd:border-r lg:border-b-0 lg:not-last:border-r"
              >
                <button
                  type="button"
                  aria-disabled={!!given}
                  aria-pressed={given === option}
                  onClick={() => {
                    if (!given) setAnswers([...answers, option])
                  }}
                  className={cn(
                    "flex w-full items-baseline gap-3 px-5 py-4 text-start text-xl font-medium tracking-tight transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-8 lg:py-8 lg:text-2xl",
                    !given &&
                      "cursor-pointer hover:bg-foreground hover:text-background",
                    given && option !== question.answer
                      ? "text-muted-foreground"
                      : given && "bg-foreground text-background",
                    given === option &&
                      option !== question.answer &&
                      "line-through decoration-2"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="text-sm font-normal tabular-nums opacity-70"
                  >
                    {index + 1}
                  </span>
                  {option}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section
          aria-labelledby="quiz-question"
          className="grid gap-x-10 gap-y-8 px-5 pb-8 sm:px-8 lg:grid-cols-2 lg:items-end"
        >
          <div className="flex flex-col items-start gap-6">
            <h1
              id="quiz-question"
              ref={heading}
              tabIndex={-1}
              className="text-6xl leading-[0.9] font-semibold tracking-tighter outline-none lg:text-9xl"
            >
              {score} of {questions.length}
            </h1>
            <Button
              className="h-11 px-6"
              onClick={() => {
                setAnswers([])
                go(0)
              }}
            >
              Start again
            </Button>
          </div>
          <ol className="grid grid-cols-2 gap-x-8">
            {questions.map(({ structureId, view, answer }, index) => (
              <li key={structureId} className="border-t">
                <button
                  type="button"
                  aria-pressed={review === structureId}
                  onClick={() => {
                    setReview(structureId)
                    viewer.current?.setView(view)
                  }}
                  className="w-full cursor-pointer py-2.5 text-start decoration-2 underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:underline"
                >
                  <span className="font-medium">{answer}</span>{" "}
                  <span className="text-sm text-muted-foreground">
                    {answers[index] === answer ? "right" : "missed"}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  )
}
