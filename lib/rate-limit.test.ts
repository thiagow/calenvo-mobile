import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

const limitMock = vi.fn()

vi.mock('@upstash/redis', () => ({
  Redis: class {
    constructor(_opts: unknown) {}
  },
}))

vi.mock('@upstash/ratelimit', () => {
  class Ratelimit {
    static slidingWindow = vi.fn(() => ({}))
    limit = limitMock
    constructor(_opts: unknown) {}
  }
  return { Ratelimit }
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

// Regressão para o P0 do widget de chat: sem Upstash configurado, uma rota
// pública não autenticada deve falhar FECHADO (bloquear), nunca aberto —
// tráfego sem limite ali vira fatura de OpenAI da plataforma. A API
// autenticada continua fail-open (comportamento histórico, deliberado).
describe('checkRateLimit sem Upstash configurado', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
  })

  it('failClosed: true bloqueia a requisição', async () => {
    const { checkRateLimit } = await import('@/lib/rate-limit')
    const result = await checkRateLimit('widget:test-tenant', { failClosed: true })
    expect(result.success).toBe(false)
  })

  it('sem failClosed (rota autenticada) deixa passar', async () => {
    const { checkRateLimit } = await import('@/lib/rate-limit')
    const result = await checkRateLimit('api-token:test')
    expect(result.success).toBe(true)
  })
})

// Regressão: quando o Upstash falhava (cota, banco arquivado, token inválido),
// limiter.limit() lançava, a rota pública de confirmação respondia 500 sem body e
// o cliente via "Verifique sua conexão". A falha do Upstash agora respeita failClosed
// e nunca derruba a request.
describe('checkRateLimit com Upstash configurado mas indisponível', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://example.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-token')
    limitMock.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('repassa o resultado do Upstash quando ele responde', async () => {
    limitMock.mockResolvedValue({ success: false, limit: 30, remaining: 0, reset: 123, pending: Promise.resolve() })
    const { checkRateLimit } = await import('@/lib/rate-limit')

    const result = await checkRateLimit('k', { tier: 'public' })

    expect(result).toEqual({ success: false, limit: 30, remaining: 0, reset: 123 })
  })

  it('Upstash lança erro → deixa passar quando failClosed é false', async () => {
    limitMock.mockRejectedValue(new Error('ERR max requests limit exceeded'))
    const { checkRateLimit } = await import('@/lib/rate-limit')

    const result = await checkRateLimit('k', { tier: 'public', failClosed: false })

    expect(result.success).toBe(true)
  })

  it('Upstash lança erro → bloqueia quando failClosed é true', async () => {
    limitMock.mockRejectedValue(new Error('fetch failed'))
    const { checkRateLimit } = await import('@/lib/rate-limit')

    const result = await checkRateLimit('k', { failClosed: true })

    expect(result.success).toBe(false)
  })

  it('Upstash travado → desiste no timeout e deixa passar (fail-open)', async () => {
    vi.useFakeTimers()
    limitMock.mockReturnValue(new Promise(() => {}))
    const { checkRateLimit } = await import('@/lib/rate-limit')

    const pending = checkRateLimit('k', { tier: 'public' })
    await vi.advanceTimersByTimeAsync(1600)

    await expect(pending).resolves.toMatchObject({ success: true })
  })
})
