/**
 * Formata valores monetários de crédito/custo em Real (R$).
 * Sempre 2 casas (centavos) — ex.: R$ 0,01 — para UI legível.
 * Não faz conversão de câmbio: só formatação de exibição do saldo/custo da API.
 */
export function moneyFormat(value: number, hideAcronym?: boolean) {
  const amount = Number.isFinite(value) ? value : 0

  return amount.toLocaleString('pt-BR', {
    style: hideAcronym ? 'decimal' : 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
