import type { CreditoHistoricoItem } from '@/services/credito.service'

import type { StatementMovementType, StatementRecord } from '../types'

function mapMovementType(tipo: string, valor: number): StatementMovementType {
  const normalized = tipo.trim().toLowerCase()

  if (normalized === 'estorno' || normalized === 'refund' || normalized === 'reembolso') {
    return 'refund'
  }

  if (
    normalized === 'ajuste_admin' ||
    normalized === 'add' ||
    normalized === 'addition'
  ) {
    return valor >= 0 ? 'addition' : 'removal'
  }

  if (normalized === 'debito_pedido' || normalized === 'removal') {
    return 'removal'
  }

  return valor >= 0 ? 'addition' : 'removal'
}

export function mapMeCreditsHistory(items: CreditoHistoricoItem[]): StatementRecord[] {
  return items
    .map((item) => {
      const amount = Number(item.valor)
      const signedAmount = Number.isFinite(amount) ? amount : 0
      const type = mapMovementType(String(item.tipo), signedAmount)
      const balanceAfter = Number(item.saldo_depois)

      return {
        id: String(item.id),
        description: item.observacao?.trim() || item.tipo || '—',
        type,
        amount: signedAmount,
        balanceAfter: Number.isFinite(balanceAfter) ? balanceAfter : 0,
        createdAt: new Date(item.created_at),
      }
    })
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
}
