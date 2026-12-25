"use client"

import * as React from "react"
import { CheckIcon, TerminalIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { copyText } from "@workspace/ui/lib/copy-text"
import { trackEvent } from "@/lib/events"

// Shows a block's or template's install command, and copies it.
export function InstallButton({ command }: { command: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])
  return (
    <Button
      variant="outline"
      size="sm"
      className="max-w-full min-w-0 gap-1.5 font-mono text-xs shadow-none"
      title="Copy the install command"
      onClick={() =>
        copyText(command).then((ok) => {
          setCopied(ok)
          if (ok) trackEvent("copy_block_command", { command })
        })
      }
    >
      {copied ? <CheckIcon /> : <TerminalIcon />}
      <span className="truncate">{command}</span>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}
