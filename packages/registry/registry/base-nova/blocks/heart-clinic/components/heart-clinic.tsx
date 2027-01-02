"use client"

import * as React from "react"

import { heartModel } from "@/components/heart"
import { OrganViewer } from "@/components/organ-viewer"
import { Button } from "@/components/ui/button"
import { EcgTrace, syntheticEcgStream } from "@/components/ui/ecg-trace"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type ClinicVisitStep = {
  /** When the step starts, as HH:MM. */
  time: string
  title: string
  text: string
  /** Draws a live ECG under this step. */
  ecg?: boolean
}

export type ClinicBooking = {
  day: string
  time: string
  name: string
  phone: string
}

export type Clinic = {
  name: string
  phone: string
  address: string
  hours: string
  /** The first visit, in order. */
  visit: readonly ClinicVisitStep[]
  /** When the visit ends, as HH:MM. */
  visitEnds: string
  /** The price of the first visit, with its currency. */
  price: string
  doctors: readonly { name: string; focus: string }[]
  /** Free first visits, soonest first. */
  openings: readonly { day: string; times: readonly string[] }[]
}

// A fictional clinic, so the page reads as a real one before you add yours.
export const exampleClinic: Clinic = {
  name: "Harlow Heart",
  phone: "020 7946 0182",
  address: "14 Harlow Row, London",
  hours: "Monday to Friday, 8:00 to 18:00",
  visit: [
    {
      time: "09:00",
      title: "You talk first",
      text: "What you feel, when it happens, who in your family has had heart trouble. Your cardiologist listens and takes the notes.",
    },
    {
      time: "09:20",
      title: "ECG",
      text: "Ten small stickers, five minutes lying still. This is the rhythm we read.",
      ecg: true,
    },
    {
      time: "09:30",
      title: "Ultrasound",
      text: "Gel, a dark room and your heart moving on the screen. We say what we see while we look.",
    },
    {
      time: "10:00",
      title: "Your results",
      text: "Same room, same doctor. You leave with a plan in plain words, and your GP gets the letter that day.",
    },
  ],
  visitEnds: "10:15",
  price: "£290",
  doctors: [
    { name: "Dr Miriam Osei", focus: "Palpitations and rhythm" },
    { name: "Dr Tomas Lindgren", focus: "Heart failure and valves" },
    { name: "Dr Priya Raman", focus: "Family risk and prevention" },
  ],
  openings: [
    { day: "Tuesday 12 January", times: ["09:00", "11:30"] },
    { day: "Wednesday 13 January", times: ["08:30", "14:00", "16:15"] },
    { day: "Friday 15 January", times: ["10:00"] },
  ],
}

// The page's own colours, in place of the theme's, in light and dark alike.
const palette = {
  "--background": "oklch(0.25 0.09 18)",
  "--foreground": "oklch(0.96 0.025 75)",
  "--card": "oklch(0.25 0.09 18)",
  "--card-foreground": "oklch(0.96 0.025 75)",
  "--muted": "oklch(0.34 0.1 18)",
  "--muted-foreground": "oklch(0.78 0.065 35)",
  "--primary": "oklch(0.96 0.025 75)",
  "--primary-foreground": "oklch(0.25 0.09 18)",
  "--border": "oklch(0.96 0.025 75 / 22%)",
  "--input": "oklch(0.96 0.025 75 / 40%)",
  "--ring": "oklch(0.78 0.065 35)",
} as React.CSSProperties

const minutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number)
  return hour! * 60 + minute!
}

const huge = "text-5xl leading-[0.95] font-semibold tracking-tighter"
const link =
  "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"

/**
 * A heart clinic's landing page, told as its first visit. Pass your own clinic,
 * and onBook to receive the bookings.
 */
export function HeartClinic({
  clinic = exampleClinic,
  onBook,
}: {
  clinic?: Clinic
  /** Called with the booking when the form is sent. */
  onBook?: (booking: ClinicBooking) => void
}) {
  const { visit, visitEnds, openings } = clinic
  const stream = React.useMemo(() => syntheticEcgStream({ heartRate: 64 }), [])
  const next = openings[0]
  const phone = `tel:${clinic.phone.replaceAll(" ", "")}`

  return (
    <div
      style={palette}
      className="dark bg-background text-foreground scheme-dark"
    >
      <header className="flex items-center justify-between gap-6 px-5 py-5 text-sm sm:px-8">
        <span className="text-base font-semibold tracking-tight">
          {clinic.name}
        </span>
        <nav aria-label="Main" className="flex gap-5 sm:gap-8">
          <a href="#visit" className={`${link} max-sm:hidden`}>
            The visit
          </a>
          <a href="#doctors" className={`${link} max-sm:hidden`}>
            Doctors
          </a>
          <a href={phone} className={`${link} tabular-nums`}>
            {clinic.phone}
          </a>
        </nav>
      </header>
      <main>
        {/* The headline runs around the heart: in at the top, out at the foot. */}
        <section className="relative flex min-h-[calc(100svh-4rem)] flex-col px-5 pb-8 sm:px-8">
          <h1 className="pointer-events-none relative z-10 flex flex-1 flex-col justify-between text-[clamp(3.25rem,11.5vw,12rem)] leading-[0.86] font-semibold tracking-[-0.06em]">
            <span>Your heart, </span>
            <span className="self-end text-right">
              in {minutes(visitEnds) - minutes(visit[0]!.time)} minutes
            </span>
          </h1>
          {/* Wheeling over the heart scrolls the page. */}
          <div
            onWheelCapture={(event) => {
              if (!event.ctrlKey) event.stopPropagation()
            }}
            className="absolute inset-x-0 top-[12%] bottom-[36%] sm:-top-6 sm:bottom-44"
          >
            <OrganViewer
              model={heartModel}
              controls={false}
              // Credited in the footer instead, clear of the headline.
              attribution={false}
              label="The heart, in 3D"
              className="size-full min-h-0 rounded-none border-0 bg-transparent pointer-coarse:[&_canvas]:pointer-events-none [&>p[aria-hidden]]:hidden"
            />
          </div>
          <div className="relative z-10 mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <p className="max-w-sm text-pretty">
              One visit with a cardiologist, an ECG and an ultrasound. You know
              where you stand before you put your coat back on.
            </p>
            {next && (
              <p className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <span className="text-muted-foreground">
                  Next free: {next.day}, {next.times[0]}
                </span>
                <a
                  href="#book"
                  className="rounded-sm font-medium underline decoration-2 underline-offset-[6px] focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Book a visit
                </a>
              </p>
            )}
          </div>
        </section>

        <section
          id="visit"
          aria-labelledby="visit-title"
          className="px-5 pt-28 sm:px-8 lg:pt-44"
        >
          <h2 id="visit-title" className="sr-only">
            The first visit
          </h2>
          <ol>
            {visit.map((step, index) => {
              const end = visit[index + 1]?.time ?? visitEnds
              return (
                <li
                  key={step.time}
                  className="grid gap-x-10 gap-y-4 border-t py-8 lg:grid-cols-12 lg:py-12"
                >
                  <p
                    className={`${huge} text-muted-foreground tabular-nums lg:col-span-3 lg:text-7xl`}
                  >
                    {step.time}
                  </p>
                  <h3 className={`${huge} lg:col-span-5 lg:text-7xl`}>
                    {step.title}
                  </h3>
                  <p className="max-w-md text-lg leading-snug text-pretty lg:col-span-4 lg:pt-1.5">
                    {step.text}{" "}
                    <span className="text-muted-foreground">
                      {minutes(end) - minutes(step.time)} minutes.
                    </span>
                  </p>
                  {step.ecg && (
                    <EcgTrace
                      stream={stream}
                      duration={8}
                      annotations={false}
                      label="Example ECG"
                      className="mt-4 lg:col-span-12"
                    />
                  )}
                </li>
              )
            })}
          </ol>
          <p
            className={`${huge} border-t pt-8 text-balance lg:pt-12 lg:text-7xl`}
          >
            {clinic.price}{" "}
            <span className="text-muted-foreground">
              for all of it. No extras on the day.
            </span>
          </p>
        </section>

        <section
          id="doctors"
          aria-labelledby="doctors-title"
          className="px-5 pt-28 sm:px-8 lg:pt-44"
        >
          <h2 id="doctors-title" className="pb-6 text-lg font-medium">
            Who you will see
          </h2>
          <ul>
            {clinic.doctors.map((doctor) => (
              <li
                key={doctor.name}
                className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 border-t py-6"
              >
                <span className={`${huge} text-4xl sm:text-5xl lg:text-7xl`}>
                  {doctor.name}
                </span>
                <span className="text-lg text-muted-foreground">
                  {doctor.focus}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Booking clinic={clinic} onBook={onBook} />
      </main>
      <footer className="flex flex-wrap justify-between gap-x-10 gap-y-3 border-t px-5 py-6 text-sm text-muted-foreground sm:px-8">
        <p>
          {clinic.address}. {clinic.hours}.
        </p>
        <p>
          A fictional clinic, with a synthetic ECG. 3D heart:{" "}
          <a
            href={heartModel.attribution.source}
            className="underline underline-offset-4 hover:text-foreground"
          >
            {heartModel.attribution.credit}, {heartModel.attribution.license}
          </a>
          .
        </p>
      </footer>
    </div>
  )
}

function Booking({
  clinic,
  onBook,
}: {
  clinic: Clinic
  onBook?: (booking: ClinicBooking) => void
}) {
  const id = React.useId()
  const [slot, setSlot] = React.useState<{ day: string; time: string }>()
  const [booked, setBooked] = React.useState(false)
  const name = React.useRef<HTMLInputElement>(null)

  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className="grid gap-x-10 gap-y-12 px-5 py-28 sm:px-8 lg:grid-cols-12 lg:py-44"
    >
      <div className="flex flex-col gap-6 lg:col-span-5">
        <h2 id="book-title" className={`${huge} text-balance lg:text-7xl`}>
          Pick a time
        </h2>
        <p className="max-w-sm text-pretty text-muted-foreground">
          Chest pain, or trouble breathing right now? Don&apos;t book. Call your
          local emergency number.
        </p>
      </div>
      <form
        className="flex flex-col lg:col-span-7"
        onSubmit={(event) => {
          event.preventDefault()
          if (!slot) return
          const data = new FormData(event.currentTarget)
          onBook?.({
            ...slot,
            name: String(data.get("name")),
            phone: String(data.get("phone")),
          })
          setBooked(true)
        }}
      >
        {clinic.openings.map(({ day, times }) => (
          <fieldset
            key={day}
            disabled={booked}
            className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t py-5"
          >
            <legend className="float-left text-lg">{day}</legend>
            <div className="flex gap-6 sm:gap-8">
              {times.map((time) => (
                <button
                  key={time}
                  type="button"
                  aria-label={`${day}, ${time}`}
                  aria-pressed={slot?.day === day && slot.time === time}
                  onClick={() => {
                    setSlot({ day, time })
                    name.current?.focus()
                  }}
                  className="cursor-pointer rounded-sm text-3xl leading-none font-semibold tracking-tighter text-muted-foreground tabular-nums decoration-2 underline-offset-8 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:pointer-events-none aria-pressed:text-foreground aria-pressed:underline sm:text-4xl"
                >
                  {time}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="grid gap-5 border-t pt-8 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>Your name</Label>
            <Input
              ref={name}
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              required
              disabled={booked}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-phone`}>Phone</Label>
            <Input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              disabled={booked}
            />
          </div>
        </div>
        <div className="flex min-h-10 flex-wrap items-center gap-x-6 gap-y-3 pt-6">
          {!booked && (
            <Button type="submit" size="lg" disabled={!slot}>
              {slot ? `Book ${slot.day}, ${slot.time}` : "Choose a time first"}
            </Button>
          )}
          <p role="status" className="text-lg font-medium">
            {booked && slot && `See you ${slot.day} at ${slot.time}.`}
          </p>
        </div>
      </form>
    </section>
  )
}
