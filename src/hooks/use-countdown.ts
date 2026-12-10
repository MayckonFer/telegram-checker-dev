import { useEffect, useState } from 'react'
import { isValid, parseISO } from 'date-fns'

export type CountdownParts = {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
  isExpired: boolean
}

function parseTargetDate(value?: string | Date | null): Date | null {
  if (value == null || value === '') return null

  if (value instanceof Date) {
    return isValid(value) ? value : null
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day, 23, 59, 59, 999)
  }

  const parsed = parseISO(value)
  return isValid(parsed) ? parsed : null
}

function getCountdownParts(target: Date | null, now = Date.now()): CountdownParts {
  if (!target) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isExpired: true,
    }
  }

  const totalMs = target.getTime() - now

  if (totalMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isExpired: true,
    }
  }

  const totalSeconds = Math.floor(totalMs / 1000)
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds, totalMs, isExpired: false }
}

export function useCountdown(expiresAt?: string | Date | null): CountdownParts & {
  hasTarget: boolean
} {
  const target = parseTargetDate(expiresAt)
  const [parts, setParts] = useState(() => getCountdownParts(target))

  useEffect(() => {
    const nextTarget = parseTargetDate(expiresAt)
    setParts(getCountdownParts(nextTarget))

    if (!nextTarget) return

    const id = window.setInterval(() => {
      setParts(getCountdownParts(nextTarget))
    }, 1000)

    return () => window.clearInterval(id)
  }, [expiresAt])

  return {
    ...parts,
    hasTarget: Boolean(target),
  }
}

export function pad2(value: number) {
  return String(value).padStart(2, '0')
}
