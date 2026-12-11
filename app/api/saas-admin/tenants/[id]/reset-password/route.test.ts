import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'

const { db, guard } = vi.hoisted(() => {
  const db = {
    user: { findUnique: vi.fn(), updateMany: vi.fn() },
    verificationToken: { deleteMany: vi.fn() },
    adminAuditLog: { create: vi.fn() },
    $transaction: vi.fn(),
  }
  return { db, guard: vi.fn() }
})

vi.mock('@/lib/db', () => ({ prisma: db }))
vi.mock('@/lib/saas-admin-guard', () => ({ requireSaasAdmin: guard }))
vi.mock('@/lib/rate-limit', () => ({ checkRateLimit: vi.fn(async () => ({ success: true })) }))

const ADMIN_HASH = bcrypt.hashSync('admin-secret', 4)
const OWNER = { id: 'm1', role: 'MASTER', email: 'dono@x.com', name: 'Dono' }

function post(body: unknown, id = 'm1') {
  const req = new NextRequest('http://localhost/x', { method: 'POST', body: JSON.stringify(body) })
  return import('./route').then(({ POST }) => POST(req, { params: { id } }))
}

beforeEach(() => {
  vi.clearAllMocks()
  guard.mockResolvedValue({ user: { id: 'admin-1', role: 'SAAS_ADMIN' } })
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db))
  db.user.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => {
    if (where.id === 'admin-1') return { password: ADMIN_HASH }
    if (where.id === 'm1') return OWNER
    if (where.id === 'pro-1') return { ...OWNER, id: 'pro-1', role: 'PROFESSIONAL' }
    return null
  })
})

describe('POST /api/saas-admin/tenants/[id]/reset-password', () => {
  it.each([
    ['UNAUTHORIZED', 401],
    ['FORBIDDEN', 403],
  ])('%s → %i sem tocar no banco', async (message, status) => {
    guard.mockRejectedValue(new Error(message))

    expect((await post({ password: 'x' })).status).toBe(status)
    expect(db.user.updateMany).not.toHaveBeenCalled()
  })

  it('senha do admin errada → 401', async () => {
    expect((await post({ password: 'errada' })).status).toBe(401)
    expect(db.user.updateMany).not.toHaveBeenCalled()
  })

  it.each(['pro-1', 'nao-existe'])('alvo %s que não é dono → 404', async (id) => {
    expect((await post({ password: 'admin-secret' }, id)).status).toBe(404)
    expect(db.user.updateMany).not.toHaveBeenCalled()
  })

  it('devolve a senha uma vez, grava só o hash e audita sem a senha', async () => {
    const res = await post({ password: 'admin-secret' })
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')

    const { data } = db.user.updateMany.mock.calls[0][0]
    expect(data.mustChangePassword).toBe(true)
    expect(await bcrypt.compare(body.temporaryPassword, data.password)).toBe(true)

    const audit = db.adminAuditLog.create.mock.calls[0][0].data
    expect(audit).toMatchObject({ action: 'TENANT_PASSWORD_RESET', adminId: 'admin-1', targetId: 'm1' })
    expect(JSON.stringify(audit)).not.toContain(body.temporaryPassword)
  })
})
