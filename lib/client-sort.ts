export type ClientSortKey = 'name-asc' | 'name-desc' | 'newest' | 'oldest' | 'most-appointments'

export const CLIENT_SORT_OPTIONS: ReadonlyArray<{ value: ClientSortKey; label: string }> = [
  { value: 'name-asc', label: 'Nome (A-Z)' },
  { value: 'name-desc', label: 'Nome (Z-A)' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'oldest', label: 'Mais antigos' },
  { value: 'most-appointments', label: 'Mais agendamentos' },
]

export const DEFAULT_CLIENT_SORT: ClientSortKey = 'name-asc'

export function isClientSortKey(value: unknown): value is ClientSortKey {
  return CLIENT_SORT_OPTIONS.some((option) => option.value === value)
}

interface Sortable {
  name: string
  createdAt: string
  appointmentsCount: number
}

// Intl.Collator ignora acento e caixa ("Álvaro" fica junto de "Alvaro"), e `numeric`
// põe "Cliente 2" antes de "Cliente 10". `localeCompare` cru não faz isso de forma estável.
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })

const byName = (a: Sortable, b: Sortable) => collator.compare(a.name, b.name)
const byCreated = (a: Sortable, b: Sortable) => Date.parse(a.createdAt) - Date.parse(b.createdAt)

/** Devolve uma cópia ordenada; desempate sempre por nome para a ordem ser determinística. */
export function sortClients<T extends Sortable>(clients: readonly T[], key: ClientSortKey): T[] {
  const list = [...clients]
  switch (key) {
    case 'name-asc':
      return list.sort(byName)
    case 'name-desc':
      return list.sort((a, b) => byName(b, a))
    case 'newest':
      return list.sort((a, b) => byCreated(b, a) || byName(a, b))
    case 'oldest':
      return list.sort((a, b) => byCreated(a, b) || byName(a, b))
    case 'most-appointments':
      return list.sort((a, b) => b.appointmentsCount - a.appointmentsCount || byName(a, b))
  }
}
