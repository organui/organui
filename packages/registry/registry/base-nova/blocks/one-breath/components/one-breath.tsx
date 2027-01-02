"use client"

import * as React from "react"
import { cn } from "cn"

import {
  createBreathScene,
  type BreathPlace,
  type BreathScene,
} from "@/components/breath-scene"
import { lungsModel } from "@/components/lungs"
import { Button } from "@/components/ui/button"

export type BreathStep = {
  /** Whether this step is a breath in or a breath out. */
  breath: "in" | "out"
  /** What the dots draw by the end of it. */
  place: BreathPlace
  title: string
  text: string
}

const exampleSteps: BreathStep[] = [
  {
    breath: "in",
    place: "lungs",
    title: "Half a litre of air",
    text: "That's one easy breath. A deep one can hold several times more.",
  },
  {
    breath: "out",
    place: "lungs",
    title: "Half a litre of air",
    text: "That's one easy breath. A deep one can hold several times more.",
  },
  {
    breath: "in",
    place: "airways",
    title: "A tree, upside down",
    text: "Your windpipe splits in two. Then each branch splits again, about 23 times.",
  },
  {
    breath: "out",
    place: "airways",
    title: "A tree, upside down",
    text: "Your windpipe splits in two. Then each branch splits again, about 23 times.",
  },
  {
    breath: "in",
    place: "air-sacs",
    title: "480 million air sacs",
    text: "At the end of every branch. Oxygen slips through their walls, and your blood turns bright red.",
  },
  {
    breath: "out",
    place: "earth",
    title: "And off it goes",
    text: "In a year or so, the air you just let out will have spread around the whole world.",
  },
  {
    breath: "in",
    place: "lungs",
    title: "Everyone's air",
    text: "It mixes so well that this breath probably holds a molecule from Julius Caesar's last one.",
  },
  {
    breath: "out",
    place: "lungs",
    title: "Everyone's air",
    text: "It mixes so well that this breath probably holds a molecule from Julius Caesar's last one.",
  },
]

// The page keeps its own colours, in light and dark mode.
const palette = {
  "--background": "#0a1aa8",
  "--foreground": "#fff",
  "--muted-foreground": "#d3ddff",
  "--primary": "#fff",
  "--primary-foreground": "#0a1aa8",
  "--ring": "#fff",
} as React.CSSProperties

const FULL = 0.97
// How full and how empty count as a whole breath.
const ENOUGH = 0.7
const EMPTY = 0.12

type Phase = "waiting" | "in" | "full" | "out" | "short"

const words: Record<Phase, string> = {
  waiting: "Hold to breathe in",
  in: "Breathe in",
  full: "Let go",
  out: "Breathe out",
  short: "Hold a little longer",
}

// When the page breathes for the visitor, there is nothing to hold.
const guidedWords: Partial<Record<Phase, string>> = {
  waiting: "And rest",
  full: "Pause",
}

/** The sound of moving air: noise, tuned higher on the way in. */
function createAirSound() {
  const audio = new AudioContext()
  const noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const source = audio.createBufferSource()
  source.buffer = noise
  source.loop = true
  const tone = audio.createBiquadFilter()
  tone.type = "bandpass"
  tone.Q.value = 0.8
  const volume = audio.createGain()
  volume.gain.value = 0
  source.connect(tone).connect(volume).connect(audio.destination)
  source.start()
  return {
    audio,
    /** Litres don't matter here: 1 is a brisk breath in, -1 a brisk one out. */
    blow(flow: number) {
      const now = audio.currentTime
      const pitch = flow > 0 ? 900 + flow * 700 : 420 - flow * 260
      tone.frequency.setTargetAtTime(pitch, now, 0.12)
      volume.gain.setTargetAtTime(
        Math.min(0.3, Math.abs(flow) * 0.26),
        now,
        0.1
      )
    },
  }
}

export type OneBreathProps = {
  /** The story, one step for each breath in and each breath out. */
  steps?: BreathStep[]
  /** Called after each whole breath, with how many there have been. */
  onBreath?: (breaths: number) => void
}

/**
 * The visitor holds to breathe in and lets go to breathe out. Each breath goes
 * deeper, from the lungs to the air sacs, and then out around the Earth.
 */
export function OneBreath({ steps = exampleSteps, onBreath }: OneBreathProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const sky = React.useRef<HTMLDivElement>(null)
  const held = React.useRef(false)
  const guided = React.useRef(false)
  const restart = React.useRef(() => {})
  const sound = React.useRef<ReturnType<typeof createAirSound> | null>(null)
  const whole = React.useRef(onBreath)
  const [phase, setPhase] = React.useState<Phase>("waiting")
  // Steps begun. The last one begun is the one on screen.
  const [begun, setBegun] = React.useState(0)
  const [breaths, setBreaths] = React.useState(0)
  const [pace, setPace] = React.useState(0)
  const [isGuided, setIsGuided] = React.useState(false)
  const [isSound, setIsSound] = React.useState(false)
  const [state, setState] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  )

  React.useEffect(() => {
    whole.current = onBreath
  }, [onBreath])

  React.useEffect(() => {
    if (!canvas.current) return
    let scene: BreathScene | null = null
    try {
      scene = createBreathScene(canvas.current, {
        onReady: () => setState("ready"),
        onError: () => setState("failed"),
      })
    } catch {
      // No WebGL here. The words and the breathing still work.
      setState("failed")
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const first = steps[0]!.place
    let volume = 0
    let flow = 0
    let from: BreathPlace = first
    let to: BreathPlace = first
    let turned = 1
    // Steps finished. One more may be under way.
    let done = 0
    let count = 0
    let now: Phase = "waiting"
    let guideClock = 0
    let since = 0
    let clock = 0

    const say = (next: Phase) => {
      if (next !== now) setPhase(next)
      now = next
    }
    restart.current = () => {
      done = count = since = 0
      // Whatever is on screen turns back into the first thing.
      if (to !== first) [from, to, turned] = [to, first, 0]
      setBegun(0)
      setBreaths(0)
      setPace(0)
      say("waiting")
    }

    let last = performance.now()
    let frame = 0
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.1, Math.max(0, (time - last) / 1000))
      last = time
      clock += dt

      let inhale = held.current
      if (guided.current) {
        // In for four seconds, a short rest, then out for about six.
        guideClock += dt
        if (guideClock > 10.6) guideClock = 0
        inhale ||= guideClock < 4.4
      } else guideClock = 0

      const goal = inhale
        ? Math.min(0.29, (1.01 - volume) * 2.2)
        : -Math.min(0.34, volume * 0.62 + 0.012)
      flow += (goal - flow) * (1 - Math.exp(-dt * 7))
      volume = Math.min(1, Math.max(0, volume + flow * dt))
      if (volume === 0 && flow < 0) flow = 0

      // After the story, every breath stays with the last thing shown.
      const step = steps[done]
      const isIn = step ? step.breath === "in" : done % 2 === 0
      if (inhale && isIn && now !== "in" && now !== "full") {
        say("in")
        setBegun(done + 1)
        since ||= clock
      } else if (inhale && !isIn && volume > ENOUGH) say("full")
      if (inhale && volume > FULL) say("full")
      if (!inhale && (now === "in" || now === "full")) {
        if (volume >= ENOUGH) {
          // The breath in is finished, and the breath out begins.
          if (isIn) done++
          setBegun(done + 1)
          say("out")
        } else say(isIn ? "short" : "out")
      }
      if (now === "out" && inhale) say("in")
      if (now === "out" && volume < EMPTY) {
        done++
        count++
        setBreaths(count)
        setPace(Math.round((count / Math.max(1, clock - since)) * 60))
        whole.current?.(count)
        say("waiting")
      }

      // The dots turn as the breath moves, so letting go early turns them back.
      const under = steps[done]
      if (under && under.place !== to && turned > 0.999)
        [from, to, turned] = [to, under.place, 0]
      if (turned < 1) {
        const moving = under && under.place === to && now !== "waiting"
        const way = !moving
          ? under && under.place === to
            ? 0
            : 1
          : under.breath === "in"
            ? volume / ENOUGH
            : (1 - volume) / (1 - EMPTY * 1.6)
        const aim = Math.min(1, Math.max(0, way))
        turned += (aim - turned) * (1 - Math.exp(-dt * 5))
        if (aim === 1 && turned > 0.995) turned = 1
      }

      // A slow swell at rest, to show what to do.
      const idle =
        now === "waiting" && !still.matches
          ? (1 - Math.cos(clock * 1.4)) * 0.035 * (1 - volume)
          : 0
      const drawn = Math.min(1, volume + idle)
      scene?.draw(
        {
          from,
          to,
          turned: turned * turned * (3 - 2 * turned),
          volume: drawn * drawn * (3 - 2 * drawn),
        },
        dt
      )
      if (sky.current) sky.current.style.opacity = String(volume)
      sound.current?.blow(flow / 0.3)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      scene?.dispose()
    }
  }, [steps])

  React.useEffect(() => {
    const press = (event: KeyboardEvent) => {
      // A focused button already answers to the space bar.
      if (event.code !== "Space") return
      if (event.target instanceof Element && event.target.closest("button"))
        return
      event.preventDefault()
      held.current = true
    }
    const release = (event: KeyboardEvent) => {
      if (event.code === "Space") held.current = false
    }
    const letGo = () => {
      held.current = false
    }
    addEventListener("keydown", press)
    addEventListener("keyup", release)
    addEventListener("blur", letGo)
    document.addEventListener("visibilitychange", letGo)
    return () => {
      removeEventListener("keydown", press)
      removeEventListener("keyup", release)
      removeEventListener("blur", letGo)
      document.removeEventListener("visibilitychange", letGo)
    }
  }, [])

  React.useEffect(() => () => void sound.current?.audio.close(), [])

  async function toggleSound() {
    sound.current ??= createAirSound()
    if (isSound) await sound.current.audio.suspend()
    else await sound.current.audio.resume()
    setIsSound(!isSound)
  }

  function toggleGuide() {
    guided.current = !isGuided
    setIsGuided(!isGuided)
  }

  const finished = breaths > 0 && begun >= steps.length && phase === "waiting"
  const after = begun > steps.length || finished
  const step = after ? undefined : steps[begun - 1]
  const title = step?.title
  const word = (isGuided && guidedWords[phase]) || words[phase]
  const hold = (next: boolean) => () => {
    held.current = next
  }

  return (
    <main
      style={palette}
      className="dark fixed inset-0 overflow-hidden bg-background text-foreground select-none [-webkit-touch-callout:none]"
    >
      {/* The sky brightens as the lungs fill. */}
      <div
        ref={sky}
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,#3f74ff,#1f4dff_55%,#1638ee)] opacity-0"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 size-full opacity-0"
      />

      <button
        type="button"
        aria-label="Hold to breathe in, let go to breathe out"
        className="absolute inset-0 cursor-pointer touch-none outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-inset"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          held.current = true
        }}
        onPointerUp={hold(false)}
        onPointerCancel={hold(false)}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") held.current = true
        }}
        onKeyUp={hold(false)}
        onBlur={hold(false)}
        onContextMenu={(event) => event.preventDefault()}
      />

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8">
        <h1 className="sr-only">One breath</h1>
        <p role="status">
          <span
            key={word}
            className="block max-w-[9ch] animate-in pt-12 text-[clamp(3.25rem,8.4vw,9rem)] leading-[0.88] font-semibold tracking-[-0.055em] duration-500 fade-in sm:pt-0"
          >
            {word}
          </span>
        </p>

        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div
            key={after ? "after" : (title ?? "before")}
            className="max-w-lg animate-in duration-700 fade-in slide-in-from-bottom-2"
          >
            {after ? (
              <>
                <h2 className="text-3xl leading-none font-semibold tracking-tighter sm:text-5xl">
                  <span className="tabular-nums">{breaths}</span> breaths so far
                </h2>
                <p className="mt-3 text-base leading-snug text-pretty sm:text-lg">
                  About {pace} a minute. You&apos;ll take around 20,000 today.
                  Stay for a few more.
                </p>
              </>
            ) : step ? (
              <>
                <h2 className="text-3xl leading-none font-semibold tracking-tighter sm:text-5xl">
                  {title}
                </h2>
                <p className="mt-3 text-base leading-snug text-pretty sm:text-lg">
                  {step.text}
                </p>
              </>
            ) : (
              <p className="text-base leading-snug text-pretty sm:text-lg">
                {state === "failed"
                  ? "The 3D lungs can't be shown here, but you can still breathe along."
                  : "Press anywhere and breathe with it. Each breath takes you deeper."}
              </p>
            )}
          </div>
          <div
            className={cn(
              "flex items-center gap-4 transition-opacity duration-500",
              (phase === "in" || phase === "full") && "opacity-0"
            )}
          >
            {after && (
              <Button
                className="pointer-events-auto h-11 px-5 text-base"
                onClick={() => restart.current()}
              >
                Start again
              </Button>
            )}
            <p className="max-w-60 text-xs text-muted-foreground">
              Not medical advice. Lungs:{" "}
              <a
                href={lungsModel.attribution.source}
                className="pointer-events-auto underline underline-offset-4"
              >
                BodyParts3D, {lungsModel.attribution.license}
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="absolute top-[max(0.5rem,env(safe-area-inset-top))] right-2 flex sm:top-5 sm:right-5">
        <Button variant="ghost" aria-pressed={isGuided} onClick={toggleGuide}>
          {isGuided ? "I'll do it" : "Breathe for me"}
        </Button>
        <Button variant="ghost" aria-pressed={isSound} onClick={toggleSound}>
          {isSound ? "Sound on" : "Sound off"}
        </Button>
      </div>
    </main>
  )
}
