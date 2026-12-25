"use client"

import { useState } from "react"
import {
  LymphaticSystem,
  lymphaticSystemModel,
} from "@workspace/registry/lymphatic-system"

export function Example() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = lymphaticSystemModel.structures.find(
    ({ id }) => id === selectedId
  )
  return (
    <div className="flex flex-col gap-3">
      <LymphaticSystem
        label="Lymphatic system controlled selection example"
        selectedId={selectedId}
        onSelectionChange={setSelectedId}
      />
      <p role="status" className="text-sm text-muted-foreground">
        {selected ? `Selected: ${selected.label}` : "Select a structure in 3D."}
      </p>
    </div>
  )
}
