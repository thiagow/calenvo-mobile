import { describe, it, expect } from 'vitest'
import { passwordGate } from './password-gate'

describe('passwordGate', () => {
  it('sem a marca, nada é bloqueado', () => {
    expect(passwordGate('/dashboard/agenda', false)).toBe('allow')
    expect(passwordGate('/api/clients', false)).toBe('allow')
  })

  it.each(['/dashboard', '/dashboard/financeiro/caixa'])('redireciona %s', (path) => {
    expect(passwordGate(path, true)).toBe('redirect')
  })

  it.each(['/api/clients', '/api/appointments/1', '/api/saas-admin/stats', '/api/stripe/checkout', '/api/account/other', '/api/cron'])(
    'recusa %s',
    (path) => {
      expect(passwordGate(path, true)).toBe('forbid')
    }
  )

  it.each(['/change-password', '/login', '/api/auth/session', '/api/account/password', '/api/booking/x/create', '/booking/x', '/api/c/t/confirm'])(
    'libera %s',
    (path) => {
      expect(passwordGate(path, true)).toBe('allow')
    }
  )

  it('prefixo parecido não libera (/api/clients não é /api/c)', () => {
    expect(passwordGate('/api/clients', true)).toBe('forbid')
  })
})
