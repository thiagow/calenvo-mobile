import { addCalendarDays, tenantCalendarDayWindow } from '@/lib/timezone'

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/

/** "YYYY-MM" válido (ano 2000 a 2100) ou null. */
export function parseMonth(value: string | null | undefined): string | null {
  const match = value ? MONTH.exec(value) : null
  if (!match) return null
  const year = Number(match[1])
  return year >= 2000 && year <= 2100 ? value! : null
}

/**
 * Intervalo do mês ("YYYY-MM") no fuso do negócio, do primeiro instante do dia 1
 * ao último do último dia. Usado para filtrar contas pelo mês de vencimento.
 */
export function monthWindow(timeZone: string, month: string): { start: Date; end: Date } {
  const [year, mon] = month.split('-').map(Number)
  const first = `${month}-01`
  const nextMonthFirst = mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, '0')}-01`
  const lastDay = addCalendarDays(nextMonthFirst, -1)
  return { start: tenantCalendarDayWindow(timeZone, first).start, end: tenantCalendarDayWindow(timeZone, lastDay).end }
}
