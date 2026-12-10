import { removeCaracteres } from '@/utils/remove-caracteres.util'

export function getCnpjBase(value: string | null | undefined): string {
  return removeCaracteres(value ?? '').slice(0, 8)
}

export function formatCnpjBase(value: string | null | undefined): string {
  const digits = removeCaracteres(value ?? '')

  if (digits.length !== 8) {
    return value ?? '—'
  }

  return digits.replace(/^(\d{2})(\d{3})(\d{3})$/, '$1.$2.$3')
}

export function formatCnpj(value: string | null | undefined): string {
  const digits = removeCaracteres(value ?? '')

  if (!digits) {
    return '—'
  }

  if (digits.length === 8) {
    return formatCnpjBase(digits)
  }

  if (digits.length !== 14) {
    return '—'
  }

  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

export function formatCpf(value: string | null | undefined): string {
  const digits = removeCaracteres(value ?? '')

  if (!digits) {
    return '—'
  }

  if (digits.length !== 11) {
    return hasMaskedDocument(value) ? String(value).trim() : '—'
  }

  return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
}

function hasMaskedDocument(value: string | null | undefined): boolean {
  return Boolean(value?.trim())
}
