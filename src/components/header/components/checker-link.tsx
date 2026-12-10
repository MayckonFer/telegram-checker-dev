import { Check } from 'lucide-react'

import { LinksHeader } from '@/components/header/components/links'
import { CHECKER_BASE } from '@/page/app/checker/constants'

export function CheckerHeaderLink() {
  return <LinksHeader nameLink="Checker" route={CHECKER_BASE} icon={Check} />
}
