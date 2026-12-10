import { UserRound, XIcon } from 'lucide-react'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

type AvatarPreviewCellProps = {
  url: string | null | undefined
  alt?: string
  /** Quando não há URL, mostra avatar padrão em vez de "—". */
  showDefault?: boolean
}

function DefaultAvatar({ alt }: { alt: string }) {
  return (
    <span
      className="inline-flex size-10 items-center justify-center rounded-full border-2 border-border bg-[#229ED9]/15 text-[#229ED9]"
      aria-label={alt}
    >
      <UserRound className="size-5" aria-hidden />
    </span>
  )
}

/** Avatar ~40% maior (28px → 40px), com moldura; clique abre modal. */
export function AvatarPreviewCell({
  url,
  alt = 'Avatar',
  showDefault = false,
}: AvatarPreviewCellProps) {
  if (!url) {
    return showDefault ? <DefaultAvatar alt={alt} /> : <span className="text-muted-foreground">—</span>
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex rounded-full border-2 border-border p-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Ver ${alt}`}
        >
          <img
            src={url}
            alt={alt}
            width={40}
            height={40}
            className="size-10 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        </button>
      </DialogTrigger>
      <DialogContent
        className="top-1/2 left-1/2 flex w-auto max-w-[min(90vw,28rem)] -translate-x-1/2 -translate-y-1/2 grid-cols-none flex-col gap-0 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-[min(90vw,28rem)]"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>

        <div className="relative">
          <DialogClose asChild>
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label="Fechar"
              className="absolute -top-3 -right-3 z-10 size-8 rounded-full border border-border bg-background text-foreground shadow-md hover:bg-accent"
            >
              <XIcon className="size-4" />
            </Button>
          </DialogClose>

          <div className="rounded-2xl border-4 border-border bg-card p-2 shadow-lg">
            <img
              src={url}
              alt={alt}
              className="max-h-[70vh] max-w-[min(80vw,24rem)] rounded-xl object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
