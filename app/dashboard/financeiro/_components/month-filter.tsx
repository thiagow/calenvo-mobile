'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

/** Mês corrente no relógio do navegador, como "YYYY-MM". */
export function currentMonth(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** Soma `delta` meses a um "YYYY-MM" (aceita negativos e vira o ano). */
export function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number)
  const index = year * 12 + (mon - 1) + delta
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

interface MonthFilterProps {
  /** "YYYY-MM", ou null para todos os meses. */
  value: string | null
  onChange: (value: string | null) => void
}

/**
 * Filtro de mês/ano de vencimento: setas para o mês anterior/seguinte, seleção
 * direta de mês e ano e atalho entre "todos os meses" e o mês atual.
 */
export function MonthFilter({ value, onChange }: MonthFilterProps) {
  const now = currentMonth()
  const base = value ?? now
  const [year, mon] = base.split('-').map(Number)
  const thisYear = Number(now.slice(0, 4))
  const first = Math.min(thisYear - 2, year)
  const years = Array.from({ length: Math.max(thisYear + 2, year) - first + 1 }, (_, i) => first + i)
  const disabled = value === null

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Mês de vencimento">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-11 w-11 flex-shrink-0"
        aria-label="Mês anterior"
        disabled={disabled}
        onClick={() => onChange(shiftMonth(base, -1))}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </Button>

      <Select value={String(mon)} disabled={disabled} onValueChange={(m) => onChange(`${year}-${m.padStart(2, '0')}`)}>
        <SelectTrigger className="h-11 min-w-[9.5rem] flex-1 sm:flex-none" aria-label="Mês">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTH_NAMES.map((name, index) => (
            <SelectItem key={name} value={String(index + 1)}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={String(year)} disabled={disabled} onValueChange={(y) => onChange(`${y}-${String(mon).padStart(2, '0')}`)}>
        <SelectTrigger className="h-11 w-24 flex-shrink-0" aria-label="Ano">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-11 w-11 flex-shrink-0"
        aria-label="Próximo mês"
        disabled={disabled}
        onClick={() => onChange(shiftMonth(base, 1))}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="min-h-11 px-3 text-muted-foreground"
        onClick={() => onChange(value === null ? now : null)}
      >
        {value === null ? 'Voltar ao mês atual' : 'Todos os meses'}
      </Button>
    </div>
  )
}
