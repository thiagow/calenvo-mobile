import { describe, it, expect } from 'vitest'
import { sanitizeQuantity, signedStockQuantity } from './stock-quantity'

describe('signedStockQuantity', () => {
  it('ajuste "retirar" vira quantidade negativa', () => {
    expect(signedStockQuantity('5', 'ADJUSTMENT', 'REMOVE')).toBe(-5)
  })

  it('ajuste "adicionar" é positivo', () => {
    expect(signedStockQuantity('5', 'ADJUSTMENT', 'ADD')).toBe(5)
  })

  it('compra ignora o seletor e é sempre positiva', () => {
    expect(signedStockQuantity('3', 'PURCHASE', 'REMOVE')).toBe(3)
  })

  it.each(['', '0', '000', '-2', '1.5', 'abc', '1000001'])('rejeita %j', (raw) => {
    expect(signedStockQuantity(raw, 'ADJUSTMENT', 'REMOVE')).toBeNull()
  })
})

describe('sanitizeQuantity', () => {
  it('mantém só dígitos', () => {
    expect(sanitizeQuantity('-1a2,3')).toBe('123')
  })
})
