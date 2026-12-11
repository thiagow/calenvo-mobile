export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'
import { requireSaasAdmin } from '@/lib/saas-admin-guard'
import { checkRateLimit } from '@/lib/rate-limit'
import { generateTemporaryPassword, setOwnerPassword } from '@/lib/account-password'
import { getClientIp } from '@/lib/client-ip'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/**
 * POST /api/saas-admin/tenants/[id]/reset-password
 * Gera uma senha temporária para o DONO (MASTER) da conta. A senha só existe
 * nesta resposta: não é gravada em texto puro, log nem auditoria.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSaasAdmin()
    const adminId = (session.user as { id?: string }).id
    if (!adminId) return fail('Não autenticado', 401)

    const rate = await checkRateLimit(`admin-password-reset:${adminId}`)
    if (!rate.success) return fail('Muitas tentativas. Aguarde um instante.', 429)

    const body = await req.json().catch(() => null)
    const adminPassword = typeof body?.password === 'string' ? body.password : ''
    if (!adminPassword) return fail('Informe a sua senha para confirmar', 400)

    const admin = await prisma.user.findUnique({ where: { id: adminId }, select: { password: true } })
    if (!admin || !(await bcrypt.compare(adminPassword, admin.password))) return fail('Senha incorreta', 401)

    const owner = await prisma.user.findUnique({
      where: { id: params.id },
      select: { id: true, role: true, email: true, name: true },
    })
    if (!owner || owner.role !== 'MASTER') return fail('Conta não encontrada', 404)

    const temporaryPassword = generateTemporaryPassword()
    const passwordHash = await bcrypt.hash(temporaryPassword, 12)

    await prisma.$transaction(async (tx) => {
      await setOwnerPassword(tx, owner, passwordHash, { mustChange: true })
      await tx.adminAuditLog.create({
        data: {
          action: 'TENANT_PASSWORD_RESET',
          adminId,
          targetId: owner.id,
          details: { tenantEmail: owner.email, tenantName: owner.name },
          ipAddress: getClientIp(req),
        },
      })
    })

    return NextResponse.json(
      { temporaryPassword, email: owner.email },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message === 'UNAUTHORIZED') return fail('Não autenticado', 401)
    if (message === 'FORBIDDEN') return fail('Acesso negado', 403)
    console.error('[saas-admin/reset-password] Erro:', message)
    return fail('Erro ao resetar a senha', 500)
  }
}
