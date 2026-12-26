"use client"

import * as React from "react"
import { cn } from "cn"
import { heartModel } from "@/components/heart"
import {
  OrganViewer,
  type OrganModel,
  type OrganViewerHandle,
} from "@/components/organ-viewer"

export type LessonStep = {
  /** One sentence. It must contain `name`, which becomes the button. */
  text: string
  /** The words in the sentence that point at the model. */
  name: string
  /** The structure those words point at, by ID in the lesson's model. */
  structureId: string
  /** The named view that shows it best; the model's default if left out. */
  view?: string
}

export type LessonQuestion = {
  /** Answered by picking a structure, on the model or by name. */
  question: string
  /** The ID of the right structure. */
  answer: string
  /** Shown once it is found. */
  explanation: string
}

export type Lesson = {
  title: string
  /** One line under the title. */
  introduction: string
  model: OrganModel
  /** In reading order. */
  steps: readonly LessonStep[]
  questions: readonly LessonQuestion[]
}

// Teaching text, not medical advice. Have a clinician review it, and anything
// you replace it with, before patients read it.
export const heartLesson: Lesson = {
  title: "How blood moves through the heart",
  introduction: "Follow one drop. Scroll, or choose any underlined name.",
  model: heartModel,
  steps: [
    {
      text: "A drop of blood, low on oxygen, comes down from the head and arms through the superior vena cava.",
      name: "superior vena cava",
      structureId: "superior-vena-cava",
    },
    {
      text: "It collects in the right atrium.",
      name: "right atrium",
      structureId: "right-atrium",
    },
    {
      text: "A valve opens, and it drops into the right ventricle.",
      name: "right ventricle",
      structureId: "right-ventricle",
    },
    {
      text: "The next beat pushes it up the pulmonary trunk and on to the lungs, where it picks up oxygen.",
      name: "pulmonary trunk",
      structureId: "pulmonary-trunk",
    },
    {
      text: "It comes back to the left atrium, at the back of the heart.",
      name: "left atrium",
      structureId: "left-atrium",
      view: "Posterior",
    },
    {
      text: "Through a second valve, it fills the left ventricle.",
      name: "left ventricle",
      structureId: "left-ventricle",
    },
    {
      text: "One hard squeeze sends it up the ascending aorta.",
      name: "ascending aorta",
      structureId: "ascending-aorta",
    },
    {
      text: "It rounds the aortic arch and leaves for the rest of the body.",
      name: "aortic arch",
      structureId: "aortic-arch",
    },
  ],
  questions: [
    {
      question: "Find the vessel that takes blood to the lungs.",
      answer: "pulmonary-trunk",
      explanation:
        "It leaves the right ventricle, then splits in two, one branch for each lung.",
    },
    {
      question: "Now find where that blood comes back in.",
      answer: "left-atrium",
      explanation: "The veins from the lungs open into the back of it.",
    },
  ],
}

export function AnatomyLesson({ lesson = heartLesson }: { lesson?: Lesson }) {
  const { model, steps, questions } = lesson
  const structures = new Map(model.structures.map((item) => [item.id, item]))
  // The stops down the page: the title, then the steps, then the questions.
  const [stop, setStop] = React.useState(0)
  const step = steps[stop - 1]
  const question = questions[stop - 1 - steps.length]
  // What the reader picked at this stop, in place of what the text points at.
  const [picked, setPicked] = React.useState<string | null>()
  const [answers, setAnswers] = React.useState<Record<number, string>>({})
  const selectedId = question
    ? (answers[stop] ?? null)
    : picked === undefined
      ? (step?.structureId ?? null)
      : picked
  const selected = selectedId ? structures.get(selectedId) : undefined

  const viewer = React.useRef<OrganViewerHandle>(null)
  const stage = React.useRef<HTMLDivElement>(null)
  const stops = React.useRef<(HTMLElement | null)[]>([])
  const current = React.useRef(0)
  // Set while the page scrolls to a chosen stop, so those passed on the way
  // don't light up.
  const travelling = React.useRef(false)

  const arrive = React.useCallback(
    (next: number) => {
      if (next === current.current) return
      current.current = next
      setStop(next)
      setPicked(undefined)
      viewer.current?.setView(steps[next - 1]?.view ?? model.defaultView)
    },
    [model, steps]
  )

  // The height the current stop is read at: the middle of the page, or of the
  // part below the model where the two are stacked.
  const readingLine = () => {
    const box = stage.current?.getBoundingClientRect()
    const stacked = box && box.width > window.innerWidth * 0.75
    return ((stacked ? box.bottom : 0) + window.innerHeight) / 2
  }

  React.useEffect(() => {
    let frame = 0
    const settle = () => {
      travelling.current = false
    }
    const read = () => {
      frame = 0
      if (travelling.current) return
      const line = readingLine()
      let nearest = 0
      let distance = Infinity
      stops.current.forEach((element, index) => {
        if (!element) return
        const { top, bottom } = element.getBoundingClientRect()
        const gap = Math.max(top - line, line - bottom, 0)
        if (gap < distance) [nearest, distance] = [index, gap]
      })
      // At the very top the title is what is being read.
      arrive(window.scrollY < 8 ? 0 : nearest)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("scrollend", settle)
    // A reader who takes over the scroll ends the trip.
    window.addEventListener("wheel", settle, { passive: true })
    window.addEventListener("touchmove", settle, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("scrollend", settle)
      window.removeEventListener("wheel", settle)
      window.removeEventListener("touchmove", settle)
    }
  }, [arrive])

  function go(next: number) {
    arrive(next)
    const box = stops.current[next]?.getBoundingClientRect()
    if (!box) return
    const distance = (box.top + box.bottom) / 2 - readingLine()
    if (Math.abs(distance) < 2) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    travelling.current = !still
    window.scrollBy({ top: distance, behavior: still ? "instant" : "smooth" })
  }

  function answer(position: number, id: string) {
    setAnswers((all) => ({ ...all, [position]: id }))
    go(position)
    // Once found, the model turns to show it best.
    if (id === questions[position - 1 - steps.length]?.answer)
      viewer.current?.setView(
        steps.find((item) => item.structureId === id)?.view ?? model.defaultView
      )
  }

  function pick(id: string | null) {
    if (question) {
      if (id) answer(stop, id)
      return
    }
    // A structure the text reaches takes the reader there.
    const index = steps.findIndex((item) => item.structureId === id)
    if (index >= 0) go(index + 1)
    else setPicked(id)
  }

  const at = (index: number) => (element: HTMLElement | null) => {
    stops.current[index] = element
  }
  const tone = (index: number) =>
    cn(
      "transition-colors duration-500 motion-reduce:transition-none",
      index === stop ? "text-foreground" : "text-muted-foreground/80"
    )

  return (
    <main className="mx-auto grid w-full max-w-[96rem] lg:grid-cols-2">
      {/* Wheeling over the model scrolls the page; pinching still zooms. */}
      <div
        ref={stage}
        onWheelCapture={(event) => {
          if (!event.ctrlKey) event.stopPropagation()
        }}
        className="sticky top-0 z-10 flex h-[44svh] flex-col border-b bg-background lg:order-last lg:h-svh lg:border-b-0"
      >
        <OrganViewer
          ref={viewer}
          model={model}
          defaultView={step?.view ?? model.defaultView}
          selectedId={selectedId}
          onSelectionChange={pick}
          controls={false}
          // Its hint offers scrolling to zoom, which the page keeps.
          className="h-auto min-h-0 flex-1 rounded-none border-0 bg-transparent [&>p[aria-hidden]]:hidden"
        />
        <p className="min-h-10 px-6 pb-3 text-sm text-muted-foreground lg:min-h-24 lg:max-w-md lg:px-12 lg:pb-12">
          {selected && !question && (
            <>
              <span className="font-medium text-foreground">
                {selected.label}
              </span>
              <span className="hidden lg:inline"> {selected.description}</span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-[0.6em] px-6 pt-10 pb-[30svh] text-[2rem] leading-[1.08] font-semibold tracking-tighter sm:text-5xl lg:px-12 lg:pt-[22svh] lg:pb-[40svh] xl:text-6xl xl:leading-[1.04]">
        <header ref={at(0)} className="flex flex-col gap-6 pb-[1em]">
          <h1 className={cn("text-balance", tone(0))}>{lesson.title}</h1>
          <p className="text-base font-normal tracking-normal text-muted-foreground">
            {lesson.introduction}
          </p>
        </header>

        <ol className="flex flex-col gap-[0.6em]">
          {steps.map((item, index) => {
            const [before, after] = item.text.split(item.name)
            const active = index + 1 === stop
            return (
              <li
                key={item.structureId}
                ref={at(index + 1)}
                aria-current={active ? "step" : undefined}
                className={tone(index + 1)}
              >
                {before}
                <button
                  type="button"
                  aria-pressed={selectedId === item.structureId}
                  onClick={() => go(index + 1)}
                  className="inline cursor-pointer rounded-sm text-start tracking-tighter underline decoration-border decoration-2 underline-offset-[0.14em] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:decoration-(--structure) aria-pressed:decoration-4"
                  style={
                    {
                      "--structure": structures.get(item.structureId)?.color,
                    } as React.CSSProperties
                  }
                >
                  {item.name}
                </button>
                {after}
              </li>
            )
          })}
        </ol>

        {questions.map((item, index) => {
          const position = steps.length + 1 + index
          const given = answers[position]
          const found = given === item.answer
          const choice = given ? structures.get(given) : undefined
          return (
            <section
              key={item.question}
              ref={at(position)}
              aria-labelledby={`question-${index}`}
              className="mt-[1.2em] flex flex-col gap-8 border-t pt-[1em]"
            >
              <h2
                id={`question-${index}`}
                className={cn("text-balance", tone(position))}
              >
                {item.question}
              </h2>
              <p
                aria-live="polite"
                className="min-h-14 max-w-md text-base font-normal tracking-normal text-pretty text-muted-foreground"
              >
                {!choice ? (
                  "Pick it on the heart, turning it if you need to, or choose its name."
                ) : (
                  <>
                    <span className="font-medium text-foreground">
                      {found
                        ? `Yes, the ${choice.label.toLowerCase()}.`
                        : `That is the ${choice.label.toLowerCase()}.`}
                    </span>{" "}
                    {found ? item.explanation : choice.description}
                  </>
                )}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-lg leading-tight font-medium tracking-tight sm:text-xl">
                {steps.map(({ structureId }) => (
                  <button
                    key={structureId}
                    type="button"
                    aria-pressed={given === structureId}
                    onClick={() => answer(position, structureId)}
                    className="cursor-pointer rounded-sm py-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:text-foreground"
                  >
                    {structures.get(structureId)?.label}
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
}
