import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

import { CHECKER_BASE } from '../constants'

export function FileNotFound() {
  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Pedido não encontrado</h1>
        <p className="text-sm text-muted-foreground">
          O pedido solicitado não existe, foi removido ou ainda não está disponível para
          visualização.
        </p>
        <Button variant="outline" asChild>
          <Link to={CHECKER_BASE}>Voltar para Checker</Link>
        </Button>
      </div>
    </div>
  )
}
