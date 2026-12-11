import { describe, it, expect, vi } from 'vitest'
import { generateTemporaryPassword, passwordChangedNow, setOwnerPassword } from './account-password'

describe('generateTemporaryPassword', () => {
  it('formato legível, sem caracteres ambíguos e sem repetir', () => {
    const passwords = Array.from({ length: 200 }, generateTemporaryPassword)
    for (const password of passwords) expect(password).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{4}(-[A-HJ-NP-Za-km-np-z2-9]{4}){2}$/)
    expect(new Set(passwords).size).toBe(200)
  })
})

describe('setOwnerPassword', () => {
  it('atualiza só o dono e o registro de profissional dele; funcionários ficam de fora', async () => {
    const tx = { user: { updateMany: vi.fn() }, verificationToken: { deleteMany: vi.fn() } }

    await setOwnerPassword(tx as never, { id: 'm1', email: 'dono@x.com' }, 'hash', { mustChange: true })

    const { where, data } = tx.user.updateMany.mock.calls[0][0]
    expect(where.OR).toEqual([
      { id: 'm1' },
      { masterId: 'm1', role: 'PROFESSIONAL', email: { equals: 'dono@x.com', mode: 'insensitive' } },
    ])
    expect(data).toMatchObject({ password: 'hash', mustChangePassword: true })
    expect(tx.verificationToken.deleteMany).toHaveBeenCalledOnce()
  })

  it('passwordChangedAt é gravado em segundos inteiros, como o iat do JWT', () => {
    expect(passwordChangedNow().getTime() % 1000).toBe(0)
  })
})
