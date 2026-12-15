"use client"

import { Suspense, use, type ComponentType, type ReactNode } from "react"

// Each example is its own chunk, loaded only where a page renders it. Server
// code reads titles from _examples.tsx and never imports an example, so a
// page's JavaScript holds its own examples and not every demo on the site.
const examples = new Map<string, Promise<ReactNode>>()

function load(name: string) {
  let example = examples.get(name)
  if (!example) {
    example = import(`./${name}.tsx`).then(
      ({ Example }: { Example: ComponentType }) => <Example />
    )
    examples.set(name, example)
  }
  return example
}

function Example({ name }: { name: string }) {
  return use(load(name))
}

export function ExamplePreview({ name }: { name: string }) {
  return (
    <Suspense>
      <Example name={name} />
    </Suspense>
  )
}
