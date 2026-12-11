import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createRequire } from 'node:module'
import path from 'node:path'

// Regressão de segurança: `return null` no callback jwt NÃO encerra a sessão no
// next-auth 4 — a sessão sobrevivia com nome/e-mail e SEM id/role, e rotas que só
// checam `session.user` passavam a filtrar por `userId: undefined` (sem filtro).

const dbUser = vi.hoisted(() => ({ findUnique: vi.fn(), findMany: vi.fn() }))
vi.mock('./db', () => ({ prisma: { user: dbUser } }))
vi.mock('@next-auth/prisma-adapter', () => ({ PrismaAdapter: () => ({}) }))

const IAT = 1_700_000_000

async function runSessionRoute(token: Record<string, unknown>) {
  const { authOptions } = await import('./auth-options')
  // O handler real do next-auth (fora do `exports` do pacote, por isso o caminho absoluto).
  const require = createRequire(import.meta.url)
  const session = require(path.resolve('node_modules/next-auth/core/routes/session.js')).default
  const response = await session({
    options: {
      jwt: { decode: async () => ({ ...token }), encode: async () => 'novo-token' },
      callbacks: authOptions.callbacks,
      events: {},
      logger: { error: () => {} },
      session: { strategy: 'jwt', maxAge: 3600 },
    },
    sessionStore: { value: 'cookie', clean: () => [], chunk: () => [] },
  })
  return response.body as { user?: { id?: string } }
}

beforeEach(() => {
  dbUser.findUnique.mockReset()
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

describe('sessão após troca de senha', () => {
  const token = { id: 'master-1', role: 'MASTER', email: 'dono@x.com', name: 'Dono', iat: IAT }

  it('token anterior à troca de senha → nenhuma sessão', async () => {
    dbUser.findUnique.mockResolvedValue({ passwordChangedAt: new Date((IAT + 60) * 1000), mustChangePassword: false })

    expect(await runSessionRoute(token)).toEqual({})
  })

  it('token emitido depois da troca continua válido', async () => {
    dbUser.findUnique.mockResolvedValue({ passwordChangedAt: new Date((IAT - 60) * 1000), mustChangePassword: false })

    expect((await runSessionRoute(token)).user?.id).toBe('master-1')
  })

  it('usuário que não existe mais → nenhuma sessão', async () => {
    dbUser.findUnique.mockResolvedValue(null)

    expect(await runSessionRoute(token)).toEqual({})
  })

  it('falha transitória do banco não desloga ninguém', async () => {
    dbUser.findUnique.mockRejectedValue(new Error('db down'))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect((await runSessionRoute(token)).user?.id).toBe('master-1')
  })
})
