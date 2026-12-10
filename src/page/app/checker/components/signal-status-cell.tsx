import { UserRound, UserX } from "lucide-react"

import { HoverCard } from "@/components/hover-card"

import { SIGNAL_LOOKUP_LABELS } from "../constants"
import type { SignalLookupStatus } from "../types"

type SignalStatusCellProps = {
  status: SignalLookupStatus
}

export function SignalStatusCell({ status }: SignalStatusCellProps) {
  const tooltip = SIGNAL_LOOKUP_LABELS[status]
  const found = status === "found"

  return (
    <HoverCard content={tooltip} side="top" closeDelay={0.5} openDelay={0.5}>
      <span className="inline-flex items-center justify-center">
        {found ? (
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#3A76F0]/15 text-[#3A76F0]">
            <UserRound className="size-5" aria-hidden />
          </span>
        ) : (
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <UserX className="size-5" aria-hidden />
          </span>
        )}
      </span>
    </HoverCard>
  )
}
