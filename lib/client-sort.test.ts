import { describe, expect, it } from 'vitest'
import { isClientSortKey, sortClients } from './client-sort'

const c = (name: string, createdAt: string, appointmentsCount = 0) => ({ name, createdAt, appointmentsCount })

const data = [
  c('Zélia', '2026-03-01T00:00:00Z', 2),
  c('Álvaro', '2026-01-01T00:00:00Z', 5),
  c('bruno', '2026-02-01T00:00:00Z', 5),
  c('Cliente 10', '2026-02-01T00:00:00Z', 0),
  c('Cliente 2', '2026-04-01T00:00:00Z', 0),
]

const names = (list: { name: string }[]) => list.map((x) => x.name)

describe('sortClients', () => {
  it('name-asc ignora acento e caixa e ordena números naturalmente', () => {
    expect(names(sortClients(data, 'name-asc'))).toEqual(['Álvaro', 'bruno', 'Cliente 2', 'Cliente 10', 'Zélia'])
  })

  it('name-desc inverte', () => {
    expect(names(sortClients(data, 'name-desc'))).toEqual(['Zélia', 'Cliente 10', 'Cliente 2', 'bruno', 'Álvaro'])
  })

  it('newest/oldest usam createdAt, desempatando por nome', () => {
    expect(names(sortClients(data, 'newest'))).toEqual(['Cliente 2', 'Zélia', 'bruno', 'Cliente 10', 'Álvaro'])
    expect(names(sortClients(data, 'oldest'))).toEqual(['Álvaro', 'bruno', 'Cliente 10', 'Zélia', 'Cliente 2'])
  })

  it('most-appointments desempata por nome', () => {
    expect(names(sortClients(data, 'most-appointments'))).toEqual(['Álvaro', 'bruno', 'Zélia', 'Cliente 2', 'Cliente 10'])
  })

  it('não muta a entrada', () => {
    const copy = [...data]
    sortClients(data, 'name-desc')
    expect(data).toEqual(copy)
  })
})

describe('isClientSortKey', () => {
  it('valida chaves conhecidas', () => {
    expect(isClientSortKey('newest')).toBe(true)
    expect(isClientSortKey('x')).toBe(false)
    expect(isClientSortKey(null)).toBe(false)
  })
})
