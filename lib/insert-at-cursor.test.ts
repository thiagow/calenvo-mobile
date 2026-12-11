import { describe, it, expect } from 'vitest'
import { insertAtCursor } from './insert-at-cursor'

describe('insertAtCursor', () => {
  it('insere no meio e devolve o cursor depois do texto', () => {
    expect(insertAtCursor('Olá !', '😊', 4, 4, 100)).toEqual({ value: 'Olá 😊!', cursor: 6 })
  })

  it('insere no fim', () => {
    expect(insertAtCursor('Oi', ' ✨', 2, 2, 100)?.value).toBe('Oi ✨')
  })

  it('substitui a seleção', () => {
    expect(insertAtCursor('Oi nome!', '{{nome_cliente}}', 3, 7, 100)?.value).toBe('Oi {{nome_cliente}}!')
  })

  it('não insere se passar do limite, em vez de cortar o emoji ao meio', () => {
    expect(insertAtCursor('abcd', '😊', 4, 4, 5)).toBeNull()
    expect(insertAtCursor('abc', '😊', 3, 3, 5)?.value).toBe('abc😊')
  })

  it('corrige posições fora do texto', () => {
    expect(insertAtCursor('ab', 'c', 99, 99, 10)?.value).toBe('abc')
  })
})
