"use client"

import * as React from "react"
import { cn } from "cn"

import {
  createBodyPieces,
  DRAPE,
  LAST_STAGE,
  type BodyPiece,
  type BodyPieces,
  type PieceMark,
} from "@/components/body-pieces"
import { Button } from "@/components/ui/button"

// The page keeps its own colours, in light and dark mode.
const palette = {
  "--background": DRAPE,
  "--foreground": "oklch(0.97 0.02 95)",
  "--muted-foreground": "oklch(0.86 0.04 170)",
  "--border": "oklch(0.55 0.06 175)",
  "--primary": "oklch(0.97 0.02 95)",
  "--primary-foreground": "oklch(0.27 0.05 178)",
  "--accent": "oklch(0.5 0.08 176)",
  "--accent-foreground": "oklch(0.97 0.02 95)",
  "--ring": "oklch(0.97 0.02 95)",
} as React.CSSProperties

const title =
  "text-[clamp(3rem,8.4vw,9rem)] leading-[0.9] font-semibold tracking-tighter text-balance"

export type TakeApartProps = {
  /** The body model. Host your own copy to serve it from your own site. */
  src?: string
  /** Called when a visitor picks up a piece. */
  onPick?: (piece: BodyPiece) => void
}

/**
 * A whole body that comes apart as the visitor scrolls: muscles, then bones,
 * then organs, until every piece lies in rows. Then it goes back together.
 */
export function TakeApart({
  src = "https://organui.com/models/body.glb",
  onPick,
}: TakeApartProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const counter = React.useRef<HTMLSpanElement>(null)
  const names = React.useRef<HTMLUListElement>(null)
  const sections = React.useRef<(HTMLElement | null)[]>([])
  const body = React.useRef<BodyPieces | null>(null)
  const [pieces, setPieces] = React.useState<BodyPiece[]>([])
  const [failed, setFailed] = React.useState(false)
  const [picked, setPicked] = React.useState<BodyPiece | null>(null)
  const [counting, setCounting] = React.useState(false)
  const organs = pieces.filter(({ kind }) => kind === "organ")
  const count = (kind: BodyPiece["kind"]) =>
    pieces.filter((piece) => piece.kind === kind).length

  React.useEffect(() => {
    if (!canvas.current) return
    try {
      body.current = createBodyPieces(canvas.current, {
        src,
        onReady: setPieces,
        onError: () => setFailed(true),
        onCount: (off) => {
          if (counter.current) counter.current.textContent = String(off)
        },
        onMarks: (marks: PieceMark[], strength) => {
          if (!names.current) return
          names.current.style.opacity = String(strength)
          marks.forEach(({ x, y }, i) => {
            const name = names.current!.children[i] as HTMLElement | undefined
            if (name) name.style.translate = `calc(${x}px - 50%) ${y}px`
          })
        },
      })
    } catch {
      // No WebGL here. The words still tell the story.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true)
    }
    return () => {
      body.current?.dispose()
      body.current = null
    }
  }, [src])

  React.useEffect(() => {
    const follow = () => {
      const middle = innerHeight / 2
      const centres = sections.current.flatMap((section) => {
        if (!section) return []
        const { top, height } = section.getBoundingClientRect()
        return [top + height / 2]
      })
      const next = centres.findIndex((centre) => centre > middle)
      let stage = next < 0 ? LAST_STAGE : Math.max(0, next - 1)
      if (next > 0) {
        const way =
          (middle - centres[next - 1]!) / (centres[next]! - centres[next - 1]!)
        // Rests at each stage while its words are on screen.
        stage += Math.min(1, Math.max(0, (way - 0.16) / 0.68))
      }
      body.current?.setStage(stage)
      // The names of the organs need the room on a phone.
      const full = innerWidth < 640 ? 2.5 : 3.9
      setCounting(stage > 0.02 && stage < full)
      if (Math.abs(stage - 4) > 0.1) {
        body.current?.putBack()
        setPicked(null)
      }
    }
    follow()
    addEventListener("scroll", follow, { passive: true })
    addEventListener("resize", follow)
    return () => {
      removeEventListener("scroll", follow)
      removeEventListener("resize", follow)
    }
  }, [pieces])

  // Sideways drags turn the body. Up and down still scrolls.
  const drag = React.useRef<{ x: number; moved: number } | null>(null)
  function pick(piece: BodyPiece | null) {
    setPicked(piece)
    if (piece) onPick?.(piece)
  }

  function putBack() {
    body.current?.putBack()
    setPicked(null)
  }

  return (
    <main
      style={palette}
      className="dark relative touch-pan-y bg-background text-foreground scheme-dark select-none"
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, moved: 0 }
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        const step = event.clientX - drag.current.x
        drag.current.x = event.clientX
        drag.current.moved += Math.abs(step)
        body.current?.turnBy(-step * 0.008)
      }}
      onPointerUp={() => {
        // Left for the click that follows, which ignores drags.
        requestAnimationFrame(() => (drag.current = null))
      }}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !picked) return
        putBack()
      }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden
          className="absolute inset-0 size-full"
        />
        <ul
          ref={names}
          aria-label="Organs"
          className="pointer-events-none absolute inset-0 text-[0.6875rem] leading-tight opacity-0 sm:text-sm"
        >
          {organs.map(({ label }) => (
            <li
              key={label}
              className="absolute top-0 left-0 max-w-24 text-center text-balance sm:max-w-36"
            >
              {label}
            </li>
          ))}
        </ul>
        <p
          className={cn(
            "pointer-events-none absolute right-5 bottom-5 text-right text-sm leading-tight transition-opacity duration-500 sm:right-8 sm:bottom-7 sm:text-base",
            counting && pieces.length ? "opacity-100" : "opacity-0"
          )}
        >
          <span
            ref={counter}
            className="block text-3xl font-semibold tracking-tight tabular-nums sm:text-5xl"
          >
            0
          </span>
          of {pieces.length} pieces off
        </p>
      </div>

      <div className="pointer-events-none relative z-10 -mt-[100svh]">
        <section
          ref={(node) => {
            sections.current[0] = node
          }}
          className="flex min-h-svh flex-col justify-between px-5 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-7"
        >
          <h1 className={cn(title, "max-w-[9ch]")}>Take a body apart</h1>
          <p role="status" className="text-base sm:text-lg">
            {failed
              ? "The 3D body can't be shown here."
              : pieces.length
                ? "Scroll to begin. Drag to turn."
                : "Loading the body"}
          </p>
        </section>

        <Words
          ref={(node) => {
            sections.current[1] = node
          }}
          heading="Muscles off first"
        >
          Every move you make is some of these pulling on a bone.
        </Words>
        <Words
          ref={(node) => {
            sections.current[2] = node
          }}
          heading="Then the bones"
        >
          They hold you up. The ribs and skull are there to guard what&apos;s
          inside.
        </Words>
        <Words
          ref={(node) => {
            sections.current[3] = node
          }}
          heading="This is what they guard"
        >
          In the body, these fit together with almost no room to spare.
        </Words>

        <section
          ref={(node) => {
            sections.current[4] = node
          }}
          aria-labelledby="take-apart-laid"
          className="relative my-[40svh] h-[190svh]"
        >
          <div
            className="pointer-events-auto sticky top-0 flex h-svh flex-col justify-between"
            onClick={(event) => {
              if ((drag.current?.moved ?? 0) > 8) return
              const { left, top } = event.currentTarget.getBoundingClientRect()
              pick(
                body.current?.pickAt(
                  event.clientX - left,
                  event.clientY - top
                ) ?? null
              )
            }}
          >
            <h2
              id="take-apart-laid"
              className={cn(
                "px-5 pt-5 text-[clamp(2.25rem,5.4vw,5rem)] leading-[0.92] font-semibold tracking-tighter transition-opacity duration-300 sm:px-8 sm:pt-7",
                picked && "opacity-0"
              )}
            >
              {pieces.length
                ? `One body, ${pieces.length} pieces`
                : "One body, in pieces"}
            </h2>
            <div className="flex items-end justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-7">
              <div role="status" className="max-w-[20ch]">
                {picked ? (
                  <p className="text-[clamp(1.75rem,4.5vw,4rem)] leading-[0.95] font-semibold tracking-tighter text-balance">
                    {picked.label}
                  </p>
                ) : (
                  <p className="text-base sm:text-lg">Tap one to pick it up</p>
                )}
              </div>
              {/* One button, so the keyboard's place is kept. */}
              <Button
                className="h-11 px-5 text-base"
                disabled={!pieces.length}
                onClick={(event) => {
                  event.stopPropagation()
                  if (picked) putBack()
                  else pick(body.current?.pickAny() ?? null)
                }}
              >
                {picked ? "Put it back" : "Pick one for me"}
              </Button>
            </div>
          </div>
        </section>

        <section
          ref={(node) => {
            sections.current[5] = node
          }}
          className="flex min-h-svh flex-col justify-between gap-10 px-5 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-7"
        >
          <div>
            <h2 className={cn(title, "max-w-[9ch]")}>Good as new</h2>
            <Button
              className="pointer-events-auto mt-5 h-12 px-6 text-base sm:mt-8"
              onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
            >
              Take it apart again
            </Button>
          </div>
          <p className="pointer-events-auto max-w-md text-xs text-muted-foreground">
            {pieces.length > 0 &&
              `${count("muscle")} pieces of muscle, ${count("bone")} bones, discs and teeth, and ${count("organ")} organs and parts of organs. `}
            Skin, nerves, blood vessels and some organs are left out. Body
            adapted from{" "}
            <a
              href="https://github.com/organui/organui/blob/master/apps/web/public/models/body.ATTRIBUTION.md"
              className="underline underline-offset-4 hover:text-foreground"
            >
              BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1
              Japan
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  )
}

function Words({
  ref,
  heading,
  children,
}: {
  ref: React.Ref<HTMLElement>
  heading: string
  children: React.ReactNode
}) {
  return (
    <section
      ref={ref}
      className="flex min-h-[210svh] flex-col justify-center px-5 sm:px-8"
    >
      <div className="flex h-svh flex-col gap-3 pt-6 pb-7 sm:justify-between sm:pt-8">
        <h2 className={cn(title, "max-w-[9ch]")}>{heading}</h2>
        <p className="max-w-[30ch] text-base leading-snug text-pretty sm:max-w-[22ch] sm:text-2xl">
          {children}
        </p>
      </div>
    </section>
  )
}
