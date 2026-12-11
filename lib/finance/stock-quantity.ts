// Sem dependências de servidor: usado pela tela de Produtos.

export type StockDirection = 'ADD' | 'REMOVE'

/** Só dígitos: o sinal vem do seletor Adicionar/Retirar (o teclado numérico do iOS não tem "-"). */
export function sanitizeQuantity(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 7)
}

/**
 * Converte o que foi digitado na quantidade assinada que a API espera.
 * Retorna `null` quando não há movimento (vazio, zero ou fora do limite).
 * Entrada por compra é sempre positiva, qualquer que seja o seletor.
 */
export function signedStockQuantity(raw: string, kind: 'PURCHASE' | 'ADJUSTMENT', direction: StockDirection): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  if (value === 0 || value > 1_000_000) return null
  return kind === 'ADJUSTMENT' && direction === 'REMOVE' ? -value : value
}
