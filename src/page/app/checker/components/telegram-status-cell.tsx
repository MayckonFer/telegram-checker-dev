import type { ReactNode } from "react"
import { Megaphone, UserRound, UserX } from "lucide-react"

import telegramIcon from "@/assets/telegram.svg"
import { HoverCard } from "@/components/hover-card"

import {
  TELEGRAM_ACCOUNT_LABELS,
  TELEGRAM_FOUND_LABELS,
  TELEGRAM_LOOKUP_LABELS,
} from "../constants"
import type {
  TelegramAccountTipo,
  TelegramFoundStatus,
  TelegramLookupStatus,
} from "../types"

type TelegramStatusCellProps =
  | { variant: "simple"; status: TelegramLookupStatus }
  | { variant: "mass"; status: TelegramFoundStatus }
  | { variant: "account"; status: TelegramAccountTipo }

function IconMark({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex size-10 items-center justify-center rounded-full bg-[#229ED9]/15 text-[#229ED9] ${className ?? ""}`}
    >
      {children}
    </span>
  )
}

/** Status visual do perfil Telegram. */
export function TelegramStatusCell(props: TelegramStatusCellProps) {
  const tooltip =
    props.variant === "simple"
      ? TELEGRAM_LOOKUP_LABELS[props.status]
      : props.variant === "mass"
        ? props.status === "sim"
          ? "Sim"
          : TELEGRAM_FOUND_LABELS[props.status]
        : TELEGRAM_ACCOUNT_LABELS[props.status]

  let content: ReactNode

  if (props.variant === "simple") {
    content =
      props.status === "found" ? (
        <IconMark>
          <UserRound className="size-5" aria-hidden />
        </IconMark>
      ) : (
        <IconMark className="bg-muted text-muted-foreground">
          <UserX className="size-5" aria-hidden />
        </IconMark>
      )
  } else if (props.variant === "account") {
    content =
      props.status === "page" ? (
        <IconMark>
          <Megaphone className="size-5" aria-hidden />
        </IconMark>
      ) : props.status === "profile" ? (
        <IconMark>
          <UserRound className="size-5" aria-hidden />
        </IconMark>
      ) : (
        <IconMark className="bg-muted text-muted-foreground">
          <UserX className="size-5" aria-hidden />
        </IconMark>
      )
  } else {
    content =
      props.status === "sim" ? (
        <img
          src={telegramIcon}
          alt="Telegram"
          width={40}
          height={40}
          className="size-10"
        />
      ) : (
        <span className="text-muted-foreground">—</span>
      )
  }

  return (
    <HoverCard content={tooltip} side="top" closeDelay={0.5} openDelay={0.5}>
      <span className="inline-flex items-center justify-center">{content}</span>
    </HoverCard>
  )
}
