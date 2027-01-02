"use client"

import * as React from "react"
import { cn } from "cn"

import { gallbladderModel } from "@/components/gallbladder"
import { heartModel } from "@/components/heart"
import { intestinesModel } from "@/components/intestines"
import { kidneysModel } from "@/components/kidneys"
import { OrganViewer, type OrganModel } from "@/components/organ-viewer"
import { thyroidModel } from "@/components/thyroid"

export type Operation = {
  id: string
  title: string
  /** Who it is for, as your hospital writes it on a shared screen. */
  patient: string
  surgeon: string
  /** The planned times, as HH:MM. */
  start: string
  end: string
  /** When it really started, once it has. */
  started?: string
  /** When it really ended, or when the team now expects it to. */
  ends?: string
  /** What the room needs to know. */
  note?: string
  /** The organ shown beside the details, and the part operated on. */
  model: OrganModel
  structureId?: string
  view?: string
}

export type OperatingRoom = {
  name: string
  /** In the order they are planned. */
  operations: readonly Operation[]
}

export type OperatingDay = {
  title: string
  /** The time now, as HH:MM. */
  now: string
  /** The hours the timeline covers. */
  opens: number
  closes: number
  /** Minutes to clean a room between two operations. */
  turnover: number
  rooms: readonly OperatingRoom[]
}

// Fictional operations, so the board reads as a real one before you add yours.
export const exampleOperatingDay: OperatingDay = {
  title: "Friday 15 January",
  now: "11:40",
  opens: 8,
  closes: 18,
  turnover: 20,
  rooms: [
    {
      name: "Room 1",
      operations: [
        {
          id: "thyroid-lobe",
          title: "Thyroid, right half",
          patient: "K. Nakamura, 52",
          surgeon: "Dr Adeyemi",
          start: "08:30",
          end: "10:30",
          started: "08:30",
          ends: "10:20",
          note: "Calcium checked at 18:00 on the ward.",
          model: thyroidModel,
          structureId: "right-lobe",
        },
        {
          id: "parathyroid",
          title: "Parathyroid gland",
          patient: "G. Mwangi, 61",
          surgeon: "Dr Adeyemi",
          start: "11:00",
          end: "12:30",
          started: "11:00",
          ends: "12:30",
          note: "Hormone sample goes to the lab ten minutes after removal.",
          model: thyroidModel,
          structureId: "left-inferior-parathyroid",
          view: "Posterior",
        },
        {
          id: "thyroid-whole",
          title: "Whole thyroid",
          patient: "I. Costa, 44",
          surgeon: "Dr Adeyemi",
          start: "13:30",
          end: "16:00",
          note: "Nerve monitor booked.",
          model: thyroidModel,
          structureId: "isthmus",
        },
      ],
    },
    {
      name: "Room 2",
      operations: [
        {
          id: "bowel",
          title: "Right colon",
          patient: "A. Petrov, 70",
          surgeon: "Dr Lindqvist",
          start: "08:00",
          end: "11:00",
          started: "08:10",
          ends: "12:10",
          note: "Changed from keyhole to open at 10:15. Two units of blood are in the room fridge.",
          model: intestinesModel,
          structureId: "ascending-colon",
        },
        {
          id: "gallbladder",
          title: "Gallbladder",
          patient: "R. Amsel, 38",
          surgeon: "Dr Lindqvist",
          start: "11:30",
          end: "13:00",
          note: "Fasting since midnight.",
          model: gallbladderModel,
          structureId: "gallbladder",
        },
        {
          id: "appendix",
          title: "Appendix",
          patient: "O. Haddad, 24",
          surgeon: "Dr Brennan",
          start: "13:30",
          end: "14:30",
          note: "Added this morning. Needs to happen today.",
          model: intestinesModel,
          structureId: "appendix",
        },
      ],
    },
    {
      name: "Room 3",
      operations: [
        {
          id: "stone",
          title: "Kidney stone, left",
          patient: "E. Moreau, 47",
          surgeon: "Dr Okafor",
          start: "09:00",
          end: "10:30",
          started: "09:05",
          ends: "10:40",
          note: "Stone sent for analysis.",
          model: kidneysModel,
          structureId: "left-kidney",
        },
        {
          id: "ureter",
          title: "Ureter stent",
          patient: "M. Silva, 58",
          surgeon: "Dr Okafor",
          start: "12:00",
          end: "13:00",
          note: "Right side. Allergic to latex.",
          model: kidneysModel,
          structureId: "right-ureter",
        },
      ],
    },
    {
      name: "Room 4",
      operations: [
        {
          id: "valve",
          title: "Aortic valve",
          patient: "J. Larsen, 73",
          surgeon: "Dr Raman",
          start: "08:00",
          end: "13:00",
          started: "08:05",
          ends: "13:10",
          note: "On bypass since 09:20. Intensive care bed 3 is ready.",
          model: heartModel,
          structureId: "ascending-aorta",
        },
      ],
    },
  ],
}

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number)
  return hour! * 60 + minute!
}
const toTime = (value: number) =>
  `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`

type Planned = Operation & {
  room: string
  from: number
  to: number
  /** Minutes later than planned it starts, or ends once it is going. */
  late: number
  state: "done" | "now" | "next"
}

/**
 * When each operation really happens. One that hasn't started waits for the
 * room before it, cleaned, so a delay carries down the day.
 */
export function planDay({ rooms, turnover, now }: OperatingDay): Planned[] {
  const time = toMinutes(now)
  return rooms.flatMap((room) => {
    let free = 0
    return room.operations.map((operation) => {
      const start = toMinutes(operation.start)
      const end = toMinutes(operation.end)
      const from = operation.started
        ? toMinutes(operation.started)
        : Math.max(start, free, time)
      const to = operation.started
        ? toMinutes(operation.ends ?? operation.end)
        : from + end - start
      free = to + turnover
      const state = !operation.started ? "next" : to <= time ? "done" : "now"
      return {
        ...operation,
        room: room.name,
        from,
        to,
        state,
        late: Math.max(0, state === "next" ? from - start : to - end),
      }
    })
  })
}

const stateLabel = { done: "Done", now: "Now", next: "Waiting" }

/** Delays shorter than this aren't worth a room's attention. */
const worthSaying = 15

export function OperatingRooms({
  day = exampleOperatingDay,
}: {
  day?: OperatingDay
}) {
  const operations = planDay(day)
  const running = operations.filter(({ state }) => state === "now")
  const latest = [...running].sort((a, b) => b.late - a.late)[0]
  const delayed = latest && latest.late >= worthSaying ? latest : undefined
  const [chosen, setChosen] = React.useState(
    (delayed ?? running[0] ?? operations[0])?.id
  )
  const details = React.useRef<HTMLElement>(null)
  const operation = operations.find(({ id }) => id === chosen)
  const hours = Array.from(
    { length: day.closes - day.opens + 1 },
    (_, index) => day.opens + index
  )
  const percent = (value: number) =>
    `${((value / 60 - day.opens) / (day.closes - day.opens)) * 100}%`

  return (
    <main className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-5 pt-6 pb-8 sm:px-8 lg:pt-8">
        <h1 className="text-4xl leading-[0.95] font-semibold tracking-tighter text-balance sm:text-5xl lg:text-7xl">
          {delayed
            ? `${delayed.room} is ${delayed.late} minutes late`
            : "Every room is on time"}
        </h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {day.title}, {day.now}
        </p>
      </header>

      <section aria-label="Today's operations" className="px-5 sm:px-8">
        <div
          aria-hidden="true"
          className="relative ml-24 hidden h-7 text-xs text-muted-foreground tabular-nums lg:block"
        >
          {hours.slice(0, -1).map((hour) => (
            <span
              key={hour}
              className="absolute"
              style={{ left: percent(hour * 60) }}
            >
              {toTime(hour * 60)}
            </span>
          ))}
        </div>
        <div className="relative">
          {/* The time now, down through every room and behind its operations. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 left-24 hidden lg:block"
          >
            <span
              className="absolute -top-2 bottom-0 border-l border-destructive"
              style={{ left: percent(toMinutes(day.now)) }}
            />
          </div>
          <ul>
            {day.rooms.map((room) => (
              <li
                key={room.name}
                className="border-t py-4 lg:flex lg:h-20 lg:items-stretch lg:py-0"
              >
                <h2 className="w-24 shrink-0 pb-2 text-sm font-medium lg:self-center lg:pb-0">
                  {room.name}
                </h2>
                <ol className="relative flex-1">
                  {operations
                    .filter((item) => item.room === room.name)
                    .map((item) => (
                      <li
                        key={item.id}
                        className="lg:absolute lg:inset-y-2 lg:left-(--left) lg:w-(--width) lg:pr-0.5"
                        style={
                          {
                            "--left": percent(item.from),
                            "--width": `calc(${percent(item.to)} - ${percent(item.from)})`,
                          } as React.CSSProperties
                        }
                      >
                        <button
                          type="button"
                          aria-pressed={item.id === chosen}
                          onClick={() => {
                            setChosen(item.id)
                            // On a phone the details are below the list.
                            const box = details.current?.getBoundingClientRect()
                            if (box && box.top > window.innerHeight * 0.6)
                              details.current?.scrollIntoView()
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-baseline justify-between gap-4 py-2 text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:h-full lg:flex-col lg:justify-center lg:gap-0.5 lg:overflow-hidden lg:border-l-2 lg:px-3 lg:py-0",
                            item.state === "done" && "text-muted-foreground",
                            item.state === "now" &&
                              "lg:border-foreground lg:bg-muted",
                            item.id === chosen &&
                              "lg:border-foreground lg:bg-foreground lg:text-background"
                          )}
                        >
                          <span
                            className={cn(
                              "max-w-full font-medium lg:truncate lg:text-sm",
                              item.id === chosen &&
                                "underline decoration-2 underline-offset-4 lg:no-underline"
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="shrink-0 text-sm tabular-nums lg:text-xs">
                            {toTime(item.from)}
                            {item.late >= worthSaying && (
                              <span
                                className={cn(
                                  "font-medium text-destructive",
                                  // Red is too faint on the grey of a room in use.
                                  item.state === "now" && "lg:text-foreground",
                                  item.id === chosen && "lg:text-background"
                                )}
                              >
                                {" "}
                                +{item.late} min
                              </span>
                            )}
                            <span className="sr-only">
                              , {stateLabel[item.state]}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {operation && (
        <section
          ref={details}
          aria-labelledby="operation-title"
          className="grid flex-1 border-t lg:grid-cols-2"
        >
          <div className="flex flex-col justify-between gap-10 px-5 py-8 sm:px-8 lg:py-10">
            <div className="flex flex-col gap-4">
              <h2
                id="operation-title"
                className="text-4xl leading-none font-semibold tracking-tighter text-balance lg:text-6xl"
              >
                {operation.title}
              </h2>
              <p className="max-w-md text-lg leading-snug text-pretty">
                {operation.note}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {[
                ["Patient", operation.patient],
                ["Surgeon", operation.surgeon],
                ["Planned", `${operation.start} to ${operation.end}`],
                [
                  operation.state === "done" ? "Took place" : "Now expected",
                  `${toTime(operation.from)} to ${toTime(operation.to)}`,
                ],
              ].map(([term, detail]) => (
                <div key={term}>
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd className="font-medium tabular-nums">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <OrganViewer
            key={operation.id}
            model={operation.model}
            selectedId={operation.structureId}
            defaultView={operation.view}
            controls={false}
            label={`${operation.model.name}, in 3D`}
            className="h-80 rounded-none border-0 bg-transparent lg:h-full lg:min-h-80 [&>p[aria-hidden]]:hidden"
          />
        </section>
      )}
    </main>
  )
}
