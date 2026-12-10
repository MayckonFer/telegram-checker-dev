import { BrandLogo } from '@/components/brand-logo'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function Versions() {
  const nameLink = 'Versão 1.0'

  return (
    <div className="flex items-center gap-3">
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            className="group flex cursor-pointer items-center gap-4 rounded-md px-2 py-1 transition-colors duration-200 perspective-[1000px] hover:bg-primary/10"
          >
            <span
              data-hover={nameLink}
              className="relative inline-block origin-[center_top] transform-3d text-xs font-bold text-headerbar-muted transition-transform duration-200 group-hover:text-primary group-hover:transform-[rotateX(90deg)_translateY(-22px)]"
            >
              {nameLink}
              <span
                className="absolute top-full left-0 h-full w-full origin-[center_top] transform-[rotateX(-90deg)] text-center text-headerbar-muted transition-colors duration-200 content-[attr(data-hover)] group-hover:text-primary"
                aria-hidden="true"
              >
                {nameLink}
              </span>
            </span>
          </button>
        </DialogTrigger>

        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
          <div className="flex items-center gap-4 border-b border-border/80 px-6 py-5">
            <BrandLogo className="h-9 shrink-0" />
            <DialogHeader className="gap-1 space-y-0 pr-8 text-left">
              <DialogTitle className="text-base">Novidades</DialogTitle>
              <DialogDescription>{new Date().toLocaleDateString('pt-BR')}</DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-4 px-6 py-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Aqui temos listadas as versões desta plataforma, assim como suas respectivas
              descrições de atualizações
            </p>

            <Accordion
              type="single"
              collapsible
              className="w-full rounded-lg border border-border/80 px-3"
              defaultValue="item-1"
            >
              <AccordionItem value="item-1" className="border-0">
                <AccordionTrigger className="py-3 hover:no-underline">
                  Versão 1.0
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-3 pb-4 text-balance">
                  <span className="text-xs text-muted-foreground">
                    {new Date().toLocaleDateString('pt-BR')}
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">
                    Início da nova versão do Telegram Checker.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
