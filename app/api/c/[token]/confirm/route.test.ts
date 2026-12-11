import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// Regressão: exceções fora do try/catch (ex.: rate limiter) faziam a rota responder
// 500 sem body; a página /c/[token] interpretava isso como "Verifique sua conexão".
// Contrato: toda resposta desta rota é JSON com `ok`.

const { checkRateLimit, confirmByToken } = vi.hoisted(() => ({
  checkRateLimit: vi.fn(),
  confirmByToken: vi.fn(),
}))

vi.mock('@/lib/rate-limit', () => ({ checkRateLimit }))
vi.mock('@/lib/confirmation-service', () => ({ confirmByToken }))

const VALID_TOKEN = 'AbCdEfGhIjKlMnOpQrStUv' // 22 chars base64url

function post(token: string) {
  const req = new NextRequest(`http://localhost/api/c/${token}/confirm`, { method: 'POST' })
  return import('./route').then(({ POST }) => POST(req, { params: { token } }))
}

beforeEach(() => {
  checkRateLimit.mockReset().mockResolvedValue({ success: true, limit: 30, remaining: 29, reset: 0 })
  confirmByToken.mockReset().mockResolvedValue({ ok: true, view: { state: 'CONFIRMED' } })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('POST /api/c/[token]/confirm', () => {
  it('caminho feliz devolve o resultado do serviço', async () => {
    const res = await post(VALID_TOKEN)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, view: { state: 'CONFIRMED' } })
  })

  it('token com shape inválido → 404 JSON', async () => {
    const res = await post('curto')

    expect(res.status).toBe(404)
    expect(await res.json()).toMatchObject({ ok: false })
    expect(confirmByToken).not.toHaveBeenCalled()
  })

  it('rate limiter lançando exceção → 500 JSON (nunca body vazio)', async () => {
    checkRateLimit.mockRejectedValue(new Error('upstash down'))

    const res = await post(VALID_TOKEN)

    expect(res.status).toBe(500)
    expect(res.headers.get('content-type')).toContain('application/json')
    expect(await res.json()).toMatchObject({ ok: false, error: expect.any(String) })
  })

  it('serviço lançando exceção → 500 JSON com ok=false', async () => {
    confirmByToken.mockRejectedValue(new Error('db down'))

    const res = await post(VALID_TOKEN)

    expect(res.status).toBe(500)
    expect(await res.json()).toMatchObject({ ok: false, error: expect.any(String) })
  })

  it('limite excedido → 429 JSON', async () => {
    checkRateLimit.mockResolvedValueOnce({ success: false, limit: 30, remaining: 0, reset: 0 })

    const res = await post(VALID_TOKEN)

    expect(res.status).toBe(429)
    expect(await res.json()).toMatchObject({ ok: false })
  })
})
