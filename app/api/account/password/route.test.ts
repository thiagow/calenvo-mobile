import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'

const { db, session } = vi.hoisted(() => ({
  db: {
    user: { findUnique: vi.fn(), updateMany: vi.fn() },
    verificationToken: { deleteMany: vi.fn() },
    $transaction: vi.fn(),
  },
  session: vi.fn(),
}))

vi.mock('next-auth', () => ({ getServerSession: session }))
vi.mock('@/lib/auth-options', () => ({ authOptions: {} }))
vi.mock('@/lib/db', () => ({ prisma: db }))

const TEMP_HASH = bcrypt.hashSync('Temp-orar-1234', 4)
const owner = { id: 'm1', email: 'dono@x.com', password: TEMP_HASH, role: 'MASTER', mustChangePassword: true }

function post(password: string) {
  const req = new NextRequest('http://localhost/x', { method: 'POST', body: JSON.stringify({ password }) })
  return import('./route').then(({ POST }) => POST(req))
}

beforeEach(() => {
  vi.clearAllMocks()
  session.mockResolvedValue({ user: { id: 'm1' } })
  db.user.findUnique.mockResolvedValue(owner)
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db))
})

describe('POST /api/account/password', () => {
  it('sem sessão (ou sessão sem id) → 401', async () => {
    session.mockResolvedValue({ user: { name: 'x' } })

    expect((await post('nova-senha-boa')).status).toBe(401)
    expect(db.user.findUnique).not.toHaveBeenCalled()
  })

  it('conta sem a marca → 403: não é uma troca de senha genérica', async () => {
    db.user.findUnique.mockResolvedValue({ ...owner, mustChangePassword: false })

    expect((await post('nova-senha-boa')).status).toBe(403)
    expect(db.user.updateMany).not.toHaveBeenCalled()
  })

  it.each([
    ['curta', 'abc'],
    ['igual à temporária', 'Temp-orar-1234'],
  ])('senha %s → 400', async (_label, password) => {
    expect((await post(password)).status).toBe(400)
    expect(db.user.updateMany).not.toHaveBeenCalled()
  })

  it('troca e remove a marca', async () => {
    expect((await post('nova-senha-boa')).status).toBe(200)
    expect(db.user.updateMany.mock.calls[0][0].data.mustChangePassword).toBe(false)
  })
})
