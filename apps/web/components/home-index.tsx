"use client"

import Image from "next/image"
import Link from "next/link"
import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

type Organ = { name: string; title: string; href: string }
type Place = { left: number; top: number; size: number }

// Where the page starts, and where it goes by itself until someone points.
const tour =
  "lungs heart brain skeleton stomach eye intestines liver teeth kidneys spinal-cord skin muscles spleen tongue".split(
    " "
  )

// Beside the name on wide screens, below or above it on narrow ones, so the
// name being read never sits on its own organ.
function placeBeside(stage: DOMRect, name: DOMRect): Place {
  const { width, height } = stage
  const x = name.left - stage.left
  const y = name.top - stage.top + name.height / 2
  if (width < 768) {
    const size = Math.min(width * 0.92, height * 0.54)
    const below = y < height / 2
    const top = below ? y + name.height * 0.4 : y - name.height * 0.4 - size
    return {
      size,
      top: Math.max(0, Math.min(height - size, top)),
      left: Math.max(0, Math.min(width - size, x + name.width / 2 - size / 2)),
    }
  }
  const size = Math.min(height, width * 0.48)
  const gap = width * 0.02
  const right = width - x - name.width
  const left =
    right > x
      ? Math.min(width - size, x + name.width + gap)
      : Math.max(0, x - gap - size)
  return { size, left, top: (height - size) * (y / height) }
}

// The largest type at which every name fits the space. The class on the list
// is close to it, for the moment before this runs.
function fitNames(stage: HTMLElement) {
  const list = stage.querySelector("ul")!
  let low = 12
  let high = 240
  while (high - low > 0.5) {
    const size = (low + high) / 2
    list.style.fontSize = `${size}px`
    if (
      list.offsetHeight <= stage.clientHeight &&
      list.scrollWidth <= stage.clientWidth
    )
      low = size
    else high = size
  }
  list.style.fontSize = `${low}px`
}

/** The site's organs as one block of type, with the active one behind it. */
export function HomeIndex({ organs }: { organs: readonly Organ[] }) {
  const [active, setActive] = React.useState(tour[0]!)
  const [places, setPlaces] = React.useState<Record<string, Place>>({})
  const [loadAll, setLoadAll] = React.useState(false)
  const [fitted, setFitted] = React.useState(0)
  const stage = React.useRef<HTMLDivElement>(null)
  // The tour waits until the page's clock reaches this.
  const resumeAt = React.useRef(0)
  const firstTap = React.useRef(false)

  const select = (name: string, holdUntil = Infinity) => {
    resumeAt.current = holdUntil
    setActive(name)
  }

  React.useLayoutEffect(() => {
    const element = stage.current!
    const fit = () => {
      fitNames(element)
      setFitted((count) => count + 1)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    void document.fonts.ready.then(fit)
    return () => observer.disconnect()
  }, [])

  // Each organ keeps the place it opened in, so the last one fades out where
  // it was while the next fades in.
  React.useLayoutEffect(() => {
    const place = () => {
      const link = stage.current?.querySelector(`[data-organ="${active}"]`)
      if (!stage.current || !link) return
      const next = placeBeside(
        stage.current.getBoundingClientRect(),
        link.getBoundingClientRect()
      )
      setPlaces((current) => ({ ...current, [active]: next }))
    }
    place()
  }, [active, fitted])

  // The other pictures wait until the page itself has loaded.
  React.useEffect(() => {
    const load = () => setLoadAll(true)
    if (document.readyState === "complete") load()
    else window.addEventListener("load", load, { once: true })
    return () => window.removeEventListener("load", load)
  }, [])

  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => {
      if (document.hidden || performance.now() < resumeAt.current) return
      setActive((current) => tour[(tour.indexOf(current) + 1) % tour.length]!)
    }, 2600)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      ref={stage}
      className="@container-size relative min-h-72 flex-1"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const { style } = event.currentTarget
        const shift = (at: number, from: number, length: number) =>
          `${(((at - from) / length - 0.5) * 28).toFixed(1)}px`
        style.setProperty(
          "--shift-x",
          shift(event.clientX, box.left, box.width)
        )
        style.setProperty(
          "--shift-y",
          shift(event.clientY, box.top, box.height)
        )
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 translate-x-(--shift-x,0) translate-y-(--shift-y,0) transition-transform duration-700 ease-out motion-reduce:transform-none"
      >
        {organs.map(({ name }) => {
          const place = places[name]
          if (name !== active && !loadAll) return null
          return (
            <div
              key={name}
              data-active={(name === active && !!place) || undefined}
              style={
                place && {
                  left: place.left,
                  top: place.top,
                  width: place.size,
                  height: place.size,
                }
              }
              className="absolute size-1/2 scale-95 opacity-0 transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none data-active:scale-100 data-active:opacity-100 data-active:duration-500"
            >
              <Image
                src={`/home/${name}.webp`}
                alt=""
                fill
                preload={name === tour[0]}
                sizes="(min-width: 768px) 48vw, 92vw"
                className="object-contain"
              />
            </div>
          )
        })}
      </div>
      <nav aria-label="Organs">
        <ul
          className="relative touch-pan-y text-[length:min(9cqw,8cqh)] leading-[1.08] font-medium tracking-[-0.055em] select-none"
          onPointerDown={(event) => {
            const name = (event.target as Element).closest<HTMLElement>(
              "[data-organ]"
            )?.dataset.organ
            firstTap.current =
              event.pointerType !== "mouse" && !!name && name !== active
          }}
          onPointerMove={(event) => {
            const name = document
              .elementFromPoint(event.clientX, event.clientY)
              ?.closest<HTMLElement>("[data-organ]")?.dataset.organ
            if (name)
              select(
                name,
                event.pointerType === "mouse"
                  ? undefined
                  : event.timeStamp + 6000
              )
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse")
              resumeAt.current = event.timeStamp + 1500
          }}
          onBlur={(event) => {
            resumeAt.current = event.timeStamp + 1500
          }}
        >
          {organs.map(({ name, title, href }) => (
            <React.Fragment key={name}>
              <li className="inline">
                <Link
                  href={href}
                  prefetch={false}
                  draggable={false}
                  data-organ={name}
                  onFocus={(event) => {
                    if (event.target.matches(":focus-visible")) select(name)
                  }}
                  onClick={(event) => {
                    // On touch, the first tap shows the organ and the second
                    // opens its page.
                    if (firstTap.current) event.preventDefault()
                    firstTap.current = false
                    if (event.defaultPrevented)
                      select(name, event.timeStamp + 6000)
                  }}
                  className={cn(
                    "rounded-md whitespace-nowrap transition-colors duration-300 [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-ring",
                    name === active
                      ? "text-foreground duration-75"
                      : "text-neutral-300 dark:text-neutral-700"
                  )}
                >
                  {title}
                </Link>
              </li>{" "}
            </React.Fragment>
          ))}
        </ul>
      </nav>
    </div>
  )
}
