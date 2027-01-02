"use client"

import * as React from "react"
import { cn } from "cn"

import { cellModel } from "@/components/cell"
import { liverModel } from "@/components/liver"
import { musclesModel } from "@/components/muscles"
import {
  createZoomScene,
  type ZoomScene,
  type ZoomShot,
} from "@/components/zoom-scene"
import { Button } from "@/components/ui/button"

export type ZoomStop = {
  title: string
  text: string
  shot: ZoomShot
}

const exampleStops: [ZoomStop, ...ZoomStop[]] = [
  {
    title: "From your body to your DNA",
    text: "One zoom, {times} times closer. Scroll to go in.",
    shot: {
      at: "body",
      height: 2.05,
      width: 1.4,
      lift: 0.01,
      turn: -14,
      tilt: 2,
      shift: 0.17,
    },
  },
  {
    title: "In under the ribs",
    text: "Your liver is the heaviest organ inside you, at about one and a half kilograms.",
    shot: {
      at: "liver",
      height: 0.34,
      width: 0.27,
      turn: -6,
      tilt: -4,
      shift: 0.17,
    },
  },
  {
    title: "It's a honeycomb",
    text: "Each of these lobules is about a millimetre across. Blood seeps in at the corners and drains out through the middle.",
    shot: {
      at: "lobule",
      height: 1.25e-3,
      width: 1.02e-3,
      turn: 8,
      tilt: -30,
      roll: 12,
      shift: 0.17,
    },
  },
  {
    title: "This is one cell",
    text: "You could line up 40 of them in a millimetre. Your whole body has around 30 trillion cells.",
    shot: {
      at: "cell",
      height: 3.9e-5,
      width: 2.9e-5,
      turn: -6,
      tilt: 24,
      shift: 0.17,
    },
  },
  {
    title: "Your DNA is in the middle",
    text: "The nucleus keeps it apart from the rest of the cell. Those loose threads are all DNA.",
    shot: {
      at: "nucleus",
      height: 1.15e-5,
      width: 9.6e-6,
      turn: 6,
      tilt: 16,
      shift: 0.17,
    },
  },
  {
    title: "Wound up to fit",
    text: "The thread goes around millions of tiny spools made of protein, not quite twice around each one.",
    shot: {
      at: "spools",
      height: 9.5e-8,
      width: 6e-8,
      turn: 10,
      tilt: 8,
      roll: -8,
      shift: 0.14,
    },
  },
  {
    title: "Two metres of this in one cell",
    text: "Pull the DNA from a single cell out straight and it would be taller than you.",
    shot: {
      at: "dna",
      height: 1.25e-8,
      width: 8e-9,
      lift: 0.24,
      turn: -10,
      tilt: 4,
      shift: 0.15,
    },
  },
]

// The page keeps its own colours, in light and dark mode: dark words outside
// the body, pale ones inside it.
const outside = { "--foreground": "#3b0f1e" } as React.CSSProperties
const inside = {
  "--foreground": "#fff4ee",
  "--muted-foreground": "#c9bfe6",
  "--primary": "#fff4ee",
  "--primary-foreground": "#1b0f45",
  "--ring": "#fff4ee",
} as React.CSSProperties

const units = [
  [1, "m"],
  [1e-2, "cm"],
  [1e-3, "mm"],
  [1e-6, "µm"],
  [1e-9, "nm"],
] as const

/** The longest round length that fits, as on a microscope's scale bar. */
function scaleBar(longest: number) {
  const ten = 10 ** Math.floor(Math.log10(longest))
  const length = ([5, 2, 1].find((step) => step * ten <= longest) ?? 1) * ten
  const [size, unit] = units.find(([size]) => length >= size * 0.999) ?? [
    1e-9,
    "nm",
  ]
  return { length, label: `${Number((length / size).toPrecision(1))} ${unit}` }
}

/** 164,000,000 as "160 million". */
function roughly(count: number) {
  return new Intl.NumberFormat("en-GB", {
    notation: "compact",
    compactDisplay: "long",
    maximumSignificantDigits: 2,
  }).format(count)
}

export type BodyToDnaProps = {
  /** Each place the zoom rests, from the outside in. */
  stops?: [ZoomStop, ...ZoomStop[]]
}

/**
 * Scrolling zooms from a whole body into its liver, one of the liver's cells
 * and the DNA inside, without a cut. At the end, one button zooms back out.
 */
export function BodyToDna({ stops = exampleStops }: BodyToDnaProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const bar = React.useRef<HTMLDivElement>(null)
  const barLabel = React.useRef<HTMLSpanElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const sections = React.useRef<(HTMLElement | null)[]>([])
  const words = React.useRef<(HTMLElement | null)[]>([])
  const scene = React.useRef<ZoomScene | null>(null)
  const [state, setState] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  )
  const [flying, setFlying] = React.useState(false)
  const shots = React.useMemo(() => stops.map(({ shot }) => shot), [stops])
  const times = roughly(shots[0]!.height / shots.at(-1)!.height)

  React.useEffect(() => {
    if (!canvas.current) return
    try {
      scene.current = createZoomScene(canvas.current, {
        shots,
        onReady: () => setState("ready"),
        onError: () => setState("failed"),
        onFrame: ({ height, background, position }) => {
          if (!bar.current || !barLabel.current || !canvas.current) return
          const perPixel = height / canvas.current.clientHeight
          const { length, label } = scaleBar(150 * perPixel)
          bar.current.style.width = `${length / perPixel}px`
          if (barLabel.current.textContent !== label)
            barLabel.current.textContent = label
          root.current?.style.setProperty("--depth", background)
          root.current?.style.setProperty(
            "--veil",
            String(Math.min(1, Math.max(0, position - 1)))
          )
          // Words hold still, and give way while the zoom is moving.
          words.current.forEach((element, index) => {
            if (!element) return
            const away = Math.abs(position - index)
            element.style.opacity = String(
              Math.min(1, Math.max(0, 1.1 - away * 5))
            )
          })
          root.current?.toggleAttribute("data-inside", height < 4e-3)
        },
      })
    } catch {
      // No WebGL here. The words still tell the story.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState("failed")
    }
    return () => {
      scene.current?.dispose()
      scene.current = null
    }
  }, [shots])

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
        position += Math.min(1, Math.max(0, (way - 0.12) / 0.7))
      }
      scene.current?.setShot(position)
    }
    follow()
    addEventListener("scroll", follow, { passive: true })
    addEventListener("resize", follow)
    return () => {
      removeEventListener("scroll", follow)
      removeEventListener("resize", follow)
    }
  }, [shots])

  async function zoomOut() {
    if (
      scene.current &&
      state === "ready" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setFlying(true)
      await scene.current.fly(0, 8)
      setFlying(false)
    }
    scrollTo({ top: 0, behavior: "instant" })
    heading.current?.focus({ preventScroll: true })
  }

  return (
    <div
      ref={root}
      style={{ "--depth": "#f1e9df", "--veil": 0 } as React.CSSProperties}
      className="group/zoom relative bg-(--depth)"
    >
      <div className="pointer-events-none sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-1000",
            state === "ready" ? "opacity-100" : "opacity-0"
          )}
        />
        {/* Lets the place's own colour rise behind the words. */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            flying && "opacity-0"
          )}
        >
          <div className="absolute inset-0 bg-(--depth) opacity-(--veil) max-lg:mask-t-from-25% max-lg:mask-t-to-65% lg:mask-r-from-0% lg:mask-r-to-62%" />
        </div>
        <div
          aria-hidden
          className={cn(
            "absolute bottom-6 left-5 flex flex-col gap-1.5 text-[#3b0f1e] transition-[color,opacity] duration-500 group-data-inside/zoom:text-[#fff4ee] sm:left-8 lg:left-[6vw]",
            state !== "ready" && "opacity-0"
          )}
        >
          <span ref={barLabel} className="text-sm font-medium tabular-nums" />
          <div
            ref={bar}
            className="h-1.5 border-x-2 border-b-2 border-current"
          />
        </div>
      </div>

      <main
        inert={flying}
        className={cn(
          "relative z-10 -mt-[100svh] transition-opacity duration-500",
          flying && "opacity-0"
        )}
      >
        {stops.map(({ title, text }, index) => {
          const first = index === 0
          const last = index === stops.length - 1
          const Title = first ? "h1" : "h2"
          return (
            <section
              key={title}
              ref={(node) => {
                sections.current[index] = node
              }}
              style={index < 2 ? outside : inside}
              className={cn(
                "pointer-events-none text-foreground",
                first || last ? "h-[150svh]" : "h-[190svh]"
              )}
            >
              <div
                ref={(node) => {
                  words.current[index] = node
                }}
                className={cn(
                  "sticky top-0 flex h-svh flex-col px-5 pt-8 pb-24 sm:px-8 lg:px-[6vw]",
                  first
                    ? "justify-between lg:pt-[7vh]"
                    : "justify-end lg:justify-center"
                )}
              >
                <div
                  className={cn(
                    "flex flex-col gap-4",
                    first && "flex-1 justify-between"
                  )}
                >
                  <Title
                    ref={first ? heading : undefined}
                    tabIndex={first ? -1 : undefined}
                    className="max-w-[9em] text-[clamp(2.5rem,5.8vw,6.5rem)] leading-[0.94] font-semibold tracking-tighter text-balance outline-none"
                  >
                    {title}
                  </Title>
                  <p className="max-w-[24rem] text-lg leading-snug text-pretty sm:text-xl">
                    {text.replace("{times}", times)}
                  </p>
                </div>
                {last && (
                  <>
                    <Button
                      size="lg"
                      onClick={zoomOut}
                      className="pointer-events-auto mt-6 h-12 self-start rounded-full px-6 text-base"
                    >
                      Zoom all the way out
                    </Button>
                    <p className="pointer-events-auto mt-8 max-w-[26rem] text-xs text-pretty text-muted-foreground">
                      For teaching, not diagnosis. Inside the liver everything
                      is a drawing: sizes are about right and the rest is
                      simplified. Models:{" "}
                      {[musclesModel, liverModel, cellModel].map(
                        ({ name, attribution }, i, all) => (
                          <React.Fragment key={name}>
                            {i > 0 && (i === all.length - 1 ? " and " : ", ")}
                            <a
                              href={attribution.source}
                              className="underline underline-offset-4 hover:text-foreground"
                            >
                              {name.toLowerCase()} ({attribution.license})
                            </a>
                          </React.Fragment>
                        )
                      )}
                      . {musclesModel.attribution.credit}. Adapted by OrganUI.
                    </p>
                  </>
                )}
              </div>
            </section>
          )
        })}
      </main>

      <p role="status" className="sr-only">
        {state === "loading"
          ? "Loading the body"
          : state === "failed"
            ? "The 3D view can't be shown here."
            : ""}
      </p>
    </div>
  )
}
