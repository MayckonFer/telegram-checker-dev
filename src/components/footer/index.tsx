import { Versions } from '@/components/footer/components/version'
import LGPD from '@/assets/selo-footer.png'
import { HoverCard } from '../hover-card'

export function Footer() {
  const dateNow = new Date().getFullYear()

  return (
    <footer className="w-full shrink-0 rounded-none border-t border-white/10 bg-headerbar py-1.5 text-headerbar-foreground shadow-md">
      <div className="container relative mx-auto grid w-full grid-cols-2 items-center px-4">
        <div className="max-w-20">
          <HoverCard
            side="top"
            content="Plataforma desenvolvido de acordo com as diretrizes da nova Lei Geral de Proteção de Dados."
          >
            <img
              src={LGPD}
              alt="LGPD"
              className="w-20 brightness-0 dark:brightness-100"
            />
          </HoverCard>
        </div>

        <div className="absolute left-1/2 flex -translate-x-1/2 transform justify-center">
          <p className="text-center text-xs text-headerbar-muted">
            <strong className="font-semibold text-headerbar-foreground">Telegram Checker</strong> ©{' '}
            {dateNow} Todos os direitos reservados
          </p>
        </div>

        <div className="flex ml-auto">
          <Versions />
        </div>
      </div>
    </footer>
  )
}
