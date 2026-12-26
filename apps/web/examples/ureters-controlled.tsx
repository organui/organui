"use client"

import { useState } from "react"
import { Ureters, uretersModel } from "@workspace/registry/ureters"

export function Example() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = uretersModel.structures.find(({ id }) => id === selectedId)
  return (
    <div className="flex flex-col gap-3">
      <Ureters
        label="Ureters controlled selection example"
        selectedId={selectedId}
        onSelectionChange={setSelectedId}
      />
      <p role="status" className="text-sm text-muted-foreground">
        {selected ? `Selected: ${selected.label}` : "Select a structure in 3D."}
      </p>
    </div>
  )
}
