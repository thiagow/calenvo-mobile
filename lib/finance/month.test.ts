import { describe, expect, it } from 'vitest'
import { monthWindow, parseMonth } from './month'

describe('parseMonth', () => {
  it('aceita YYYY-MM válido', () => {
    expect(parseMonth('2026-11')).toBe('2026-11')
    expect(parseMonth('2026-01')).toBe('2026-01')
    expect(parseMonth('2026-12')).toBe('2026-12')
  })

  it.each(['2026-13', '2026-00', '2026-1', '26-11', '2026-11-01', '', 'all', '1999-12', '2101-01'])('rejeita %s', (value) => {
    expect(parseMonth(value)).toBeNull()
  })

  it('null/undefined → null', () => {
    expect(parseMonth(null)).toBeNull()
    expect(parseMonth(undefined)).toBeNull()
  })
})

describe('monthWindow', () => {
  it('cobre do primeiro ao último instante do mês no fuso do negócio (São Paulo, UTC-3)', () => {
    const { start, end } = monthWindow('America/Sao_Paulo', '2026-11')
    expect(start.toISOString()).toBe('2026-11-01T03:00:00.000Z')
    expect(end.toISOString()).toBe('2026-12-01T02:59:59.999Z')
  })

  it('fevereiro de ano bissexto termina no dia 29', () => {
    const { end } = monthWindow('America/Sao_Paulo', '2028-02')
    expect(end.toISOString()).toBe('2028-03-01T02:59:59.999Z')
  })

  it('dezembro vira o ano', () => {
    const { start, end } = monthWindow('America/Sao_Paulo', '2026-12')
    expect(start.toISOString()).toBe('2026-12-01T03:00:00.000Z')
    expect(end.toISOString()).toBe('2027-01-01T02:59:59.999Z')
  })

  it('o instante de virada pertence ao mês certo (sem vazar para o vizinho)', () => {
    const nov = monthWindow('America/Sao_Paulo', '2026-11')
    const dec = monthWindow('America/Sao_Paulo', '2026-12')
    expect(nov.end.getTime() + 1).toBe(dec.start.getTime())
  })
})
