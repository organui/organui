"use client"

import * as React from "react"
import { cn } from "cn"

import { brainModel } from "@/components/brain"
import { heartModel } from "@/components/heart"
import {
  createHeartbeatBody,
  type HeartbeatBody,
  type Shot,
} from "@/components/heartbeat-body"
import { skeletonModel } from "@/components/skeleton"
import { vesselsModel } from "@/components/vessels"
import { Button } from "@/components/ui/button"

export type HeartbeatStop = {
  title: string
  text: string
  shot: Shot
}

const opening: Shot = {
  at: "chest",
  height: 1.2,
  turn: 0,
  tilt: 0,
  shift: 0,
}

const closing: Shot = {
  at: "body",
  height: 2.35,
  turn: 180,
  tilt: 4,
  shift: 0,
}

const exampleStops: HeartbeatStop[] = [
  {
    title: "It starts with a squeeze",
    text: "Your heart pushes out about 70 millilitres of blood. That's five tablespoons, every beat.",
    shot: { at: "heart", height: 0.22, turn: 14, tilt: 2, shift: -0.2 },
  },
  {
    title: "Your brain is up next",
    text: "The pulse gets there in under a tenth of a second. Your brain is 2% of your weight, and it takes about 15% of the blood your heart pumps.",
    shot: { at: "brain", height: 0.44, turn: 62, tilt: 2, shift: 0.2 },
  },
  {
    title: "This is what you felt",
    text: "Not the blood itself, but a wave that runs ahead of it through the artery wall. It reaches your wrist in about a sixth of a second.",
    shot: { at: "wrist", height: 0.34, turn: 14, tilt: 4, shift: -0.2 },
  },
  {
    title: "Last stop, your toes",
    text: "About a quarter of a second after it left your heart. Then it all happens again.",
    shot: { at: "foot", height: 0.4, turn: 58, tilt: 10, shift: 0.2 },
  },
]

// The page keeps its own colours, in light and dark mode.
const palette = {
  "--background": "#000",
  "--foreground": "oklch(0.96 0.02 60)",
  "--muted-foreground": "oklch(0.74 0.03 40)",
  "--border": "oklch(0.32 0.04 25)",
  "--primary": "oklch(0.96 0.02 60)",
  "--primary-foreground": "#000",
  "--ring": "oklch(0.96 0.02 60)",
} as React.CSSProperties

const TAPS_NEEDED = 5
const RESTING = 64

/**
 * The rate of the last taps. The middle gap, so one late tap doesn't matter,
 * and never faster than three flashes a second.
 */
function rateOf(taps: readonly number[]) {
  const gaps = taps
    .slice(1)
    .map((tap, i) => tap - taps[i]!)
    .sort((a, b) => a - b)
  const middle = gaps.length / 2
  const gap = (gaps[Math.floor(middle)]! + gaps[Math.ceil(middle) - 1]!) / 2
  return Math.min(180, Math.max(35, Math.round(60_000 / gap)))
}

/** The two sounds of a beat: the valves closing behind the blood. */
function playBeat(audio: AudioContext) {
  for (const [delay, pitch, loudness] of [
    [0, 58, 0.9],
    [0.3, 78, 0.5],
  ] as const) {
    const at = audio.currentTime + delay
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.frequency.setValueAtTime(pitch * 1.6, at)
    tone.frequency.exponentialRampToValueAtTime(pitch, at + 0.06)
    volume.gain.setValueAtTime(0.0001, at)
    volume.gain.exponentialRampToValueAtTime(loudness, at + 0.015)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.2)
    tone.connect(volume).connect(audio.destination)
    tone.start(at)
    tone.stop(at + 0.22)
  }
}

export type OneHeartbeatProps = {
  stops?: HeartbeatStop[]
  /** Called with the visitor's pulse, in beats a minute, as they tap. */
  onPulse?: (bpm: number) => void
}

/**
 * The visitor taps along with their own pulse, and a whole body beats in time
 * with them. Scrolling follows one beat from the heart to the toes.
 */
export function OneHeartbeat({
  stops = exampleStops,
  onPulse,
}: OneHeartbeatProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const number = React.useRef<HTMLSpanElement>(null)
  const sections = React.useRef<(HTMLElement | null)[]>([])
  const body = React.useRef<HeartbeatBody | null>(null)
  const taps = React.useRef<number[]>([])
  const audio = React.useRef<AudioContext | null>(null)
  const counted = React.useRef({ beats: 0, since: 0, bpm: RESTING })
  const [bpm, setBpm] = React.useState<number | null>(null)
  const [left, setLeft] = React.useState(TAPS_NEEDED)
  const [beats, setBeats] = React.useState(0)
  const [state, setState] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  )
  const [sound, setSound] = React.useState(false)
  const [slow, setSlow] = React.useState(false)
  const rate = bpm ?? RESTING

  const shots = React.useMemo(
    () => [opening, ...stops.map(({ shot }) => shot), closing],
    [stops]
  )

  // Beats the visitor's heart has made here, whatever speed the body runs at.
  const count = React.useCallback((next?: number) => {
    const now = performance.now()
    const { beats, since, bpm } = counted.current
    const total = beats + ((now - since) / 60_000) * bpm
    counted.current = { beats: total, since: now, bpm: next ?? bpm }
    setBeats(Math.round(total))
  }, [])

  React.useEffect(() => {
    if (!canvas.current) return
    counted.current.since = performance.now()
    try {
      body.current = createHeartbeatBody(canvas.current, {
        shots,
        onReady: () => setState("ready"),
        onError: () => setState("failed"),
        onBeat: () => {
          count()
          if (audio.current?.state === "running") playBeat(audio.current)
          number.current?.animate(
            [
              { transform: "scale(1.06)" },
              { transform: "scale(1)", easing: "ease-out" },
            ],
            { duration: 450 }
          )
        },
      })
    } catch {
      // No WebGL here. The words still tell the story.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState("failed")
    }
    return () => {
      body.current?.dispose()
      body.current = null
    }
  }, [shots, count])

  React.useEffect(() => {
    const follow = () => {
      const middle = innerHeight / 2
      const centres = sections.current.flatMap((section) => {
        if (!section) return []
        const { top, height } = section.getBoundingClientRect()
        return [top + height / 2]
      })
      const next = centres.findIndex((centre) => centre > middle)
      let position = next < 0 ? centres.length - 1 : Math.max(0, next - 1)
      if (next > 0) {
        const way =
          (middle - centres[next - 1]!) / (centres[next]! - centres[next - 1]!)
        // Rests at each stop while its words are on screen.
        position += Math.min(1, Math.max(0, (way - 0.22) / 0.56))
      }
      const travelling = position > 0.5 && position < centres.length - 1.5
      body.current?.setShot(position)
      body.current?.setSpeed(travelling ? 0.25 : 1)
      setSlow(travelling)
    }
    follow()
    addEventListener("scroll", follow, { passive: true })
    addEventListener("resize", follow)
    return () => {
      removeEventListener("scroll", follow)
      removeEventListener("resize", follow)
    }
  }, [shots])

  const tap = React.useCallback(() => {
    const now = performance.now()
    // A long gap means they are starting over.
    if (now - (taps.current.at(-1) ?? 0) > 2200) taps.current = []
    taps.current = [...taps.current.slice(-8), now]
    const made = taps.current.length
    setLeft(Math.max(0, TAPS_NEEDED - made))
    if (made < 2) return body.current?.beat(counted.current.bpm)
    const next = rateOf(taps.current)
    body.current?.beat(next)
    if (made < TAPS_NEEDED) return
    count(next)
    setBpm(next)
    onPulse?.(next)
  }, [count, onPulse])

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // A focused button already answers to the space bar.
      if (event.code !== "Space" || event.target !== document.body) return
      if (scrollY > innerHeight / 2) return
      event.preventDefault()
      if (!event.repeat) tap()
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [tap])

  React.useEffect(() => () => void audio.current?.close(), [])

  async function toggleSound() {
    audio.current ??= new AudioContext()
    if (sound) await audio.current.suspend()
    else await audio.current.resume()
    setSound(!sound)
  }

  const tapping = left > 0 && left < TAPS_NEEDED

  return (
    <div
      style={palette}
      className="dark relative bg-background text-foreground scheme-dark"
    >
      <div className="pointer-events-none sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden
          className="absolute inset-0 size-full"
        />
      </div>

      <main className="relative z-10 -mt-[100svh]">
        <p
          className={cn(
            "pointer-events-none fixed right-5 bottom-5 z-20 text-sm text-muted-foreground transition-opacity duration-500 motion-reduce:hidden max-sm:top-5 max-sm:bottom-auto max-sm:left-5 sm:right-8 sm:bottom-7",
            slow ? "opacity-100" : "opacity-0"
          )}
        >
          Slowed down 4 times
        </p>

        <Button
          variant="ghost"
          aria-pressed={sound}
          onClick={toggleSound}
          className="fixed top-3 right-3 z-20 sm:top-5 sm:right-5"
        >
          {sound ? "Sound on" : "Sound off"}
        </Button>

        <section
          ref={(node) => {
            sections.current[0] = node
          }}
          aria-labelledby="heartbeat-title"
          className="relative flex min-h-svh flex-col justify-between"
        >
          <button
            type="button"
            onClick={tap}
            aria-label="Tap in time with your pulse"
            className="absolute inset-0 cursor-pointer touch-manipulation outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
          />
          <h1
            id="heartbeat-title"
            className="pointer-events-none px-5 pt-4 text-[clamp(2.25rem,5.2vw,5.5rem)] leading-[0.95] font-semibold tracking-tighter sm:px-8 sm:pt-7"
          >
            Find your pulse.
            <br />
            Tap along.
          </h1>
          <div className="pointer-events-none flex flex-col-reverse gap-6 from-black/90 to-transparent px-5 pt-20 pb-6 select-none max-sm:bg-linear-to-t max-sm:from-60% sm:px-8 sm:pb-7">
            <p className="max-w-xs text-base text-pretty sm:text-lg">
              {state === "failed"
                ? "The 3D body can't be shown here, but you can still find your pulse."
                : "Two fingers on your wrist or neck. Each time you feel a beat, tap anywhere"}
              {state !== "failed" && (
                <span className="pointer-coarse:hidden"> or press space</span>
              )}
              {state !== "failed" && "."}
            </p>
            {/* Beside the body where there is room, and below it on a phone. */}
            <div className="sm:absolute sm:top-1/2 sm:right-8 sm:-translate-y-1/2 sm:text-right lg:right-[6vw]">
              {(!bpm || tapping) && (
                <div
                  aria-hidden
                  className="flex gap-3 pb-3 sm:justify-end sm:pb-4"
                >
                  {Array.from({ length: TAPS_NEEDED }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "size-4 rounded-full border-2 border-foreground transition-[background-color,scale] duration-200 sm:size-5",
                        index < TAPS_NEEDED - left && "scale-110 bg-foreground"
                      )}
                    />
                  ))}
                </div>
              )}
              <div role="status" className="text-base sm:text-lg">
                {bpm && !tapping ? (
                  <>
                    <span
                      ref={number}
                      className="block origin-left text-[clamp(6rem,15vw,15rem)] leading-[0.8] font-semibold tracking-[-0.06em] tabular-nums sm:origin-right"
                    >
                      {bpm}
                    </span>{" "}
                    <span className="mt-4 block text-xl font-medium sm:mt-6 sm:text-2xl">
                      beats a minute
                    </span>{" "}
                    <span className="block text-muted-foreground">
                      Scroll to follow one
                    </span>
                  </>
                ) : tapping ? (
                  left === 1 ? (
                    "One more"
                  ) : (
                    `${left} more taps`
                  )
                ) : state === "loading" ? (
                  "Loading the body"
                ) : (
                  "Tap five times"
                )}
              </div>
            </div>
          </div>
        </section>

        {stops.map(({ title, text, shot }, index) => (
          <section
            key={title}
            ref={(node) => {
              sections.current[index + 1] = node
            }}
            className={cn(
              "pointer-events-none relative flex min-h-[170svh] items-center px-5 sm:px-8 lg:px-[7vw]",
              shot.shift < 0 && "lg:justify-end"
            )}
          >
            {/* Dims the body behind the words. */}
            <div
              aria-hidden
              className={cn(
                "absolute inset-0 -z-10 from-black/85 to-transparent max-lg:top-1/2 max-lg:bg-linear-to-t max-lg:from-65% max-lg:to-85% lg:w-3/5 lg:from-20% lg:mask-y-from-70% lg:mask-y-to-100%",
                shot.shift < 0
                  ? "lg:left-auto lg:bg-linear-to-l"
                  : "lg:right-auto lg:bg-linear-to-r"
              )}
            />
            <div className="max-w-xl max-lg:translate-y-[26svh] lg:max-w-[34vw]">
              <h2 className="text-[clamp(2.5rem,5.6vw,6rem)] leading-[0.92] font-semibold tracking-tighter text-balance">
                {title}
              </h2>
              <p className="mt-5 max-w-md text-lg leading-snug text-pretty sm:text-xl">
                {text}
              </p>
            </div>
          </section>
        ))}

        <section
          ref={(node) => {
            sections.current[stops.length + 1] = node
          }}
          aria-labelledby="heartbeat-count"
          className="relative flex min-h-svh flex-col justify-between px-5 pt-16 pb-6 sm:px-8 sm:pt-7 sm:pb-7"
        >
          <h2
            id="heartbeat-count"
            className="text-[clamp(2.25rem,5.2vw,5.5rem)] leading-[0.95] font-semibold tracking-tighter"
          >
            <span className="tabular-nums">{beats}</span> beats
            <br />
            since you got here
          </h2>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-sm">
              <p className="text-base text-pretty sm:text-lg">
                At {rate} a minute, your heart will beat about{" "}
                {(Math.round((rate * 1440) / 1000) * 1000).toLocaleString(
                  "en-GB"
                )}{" "}
                times today.
              </p>
              <Button
                className="mt-5 h-12 px-6 text-base"
                onClick={() => {
                  taps.current = []
                  setLeft(TAPS_NEEDED)
                  scrollTo({ top: 0, behavior: "smooth" })
                }}
              >
                Tap again
              </Button>
            </div>
            <p className="max-w-md text-xs text-muted-foreground sm:text-right">
              Not for diagnosis. Drawn from{" "}
              {[vesselsModel, heartModel, skeletonModel, brainModel].map(
                ({ name, attribution }, index, all) => (
                  <React.Fragment key={name}>
                    {index > 0 && (index === all.length - 1 ? " and " : ", ")}
                    <a
                      href={attribution.source}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {name.toLowerCase()} ({attribution.license})
                    </a>
                  </React.Fragment>
                )
              )}
              . {vesselsModel.attribution.credit}
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
