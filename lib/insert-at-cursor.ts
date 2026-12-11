export interface Insertion {
  value: string
  /** Posição do cursor logo depois do texto inserido. */
  cursor: number
}

/**
 * Insere `insertion` no lugar da seleção. Se o resultado passar de `maxLength`
 * (unidades UTF-16, a mesma conta do `maxLength` do textarea), nada é inserido:
 * cortar no limite partiria um emoji ou uma `{{variavel}}` ao meio.
 */
export function insertAtCursor(
  value: string,
  insertion: string,
  selectionStart: number,
  selectionEnd: number,
  maxLength: number
): Insertion | null {
  const start = Math.min(Math.max(selectionStart, 0), value.length)
  const end = Math.min(Math.max(selectionEnd, start), value.length)
  const next = value.slice(0, start) + insertion + value.slice(end)
  if (next.length > maxLength) return null
  return { value: next, cursor: start + insertion.length }
}
