export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'
import { setOwnerPassword } from '@/lib/account-password'
import { NEW_PASSWORD_MAX, NEW_PASSWORD_MIN } from '@/lib/password-policy'

const schema = z.object({
  password: z
    .string()
    .min(NEW_PASSWORD_MIN, `A senha deve ter pelo menos ${NEW_PASSWORD_MIN} caracteres`)
    .max(NEW_PASSWORD_MAX, `A senha deve ter no máximo ${NEW_PASSWORD_MAX} caracteres`),
})

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/** Troca obrigatória da senha temporária. Só vale para quem está com a marca. */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as { id?: string } | undefined)?.id
    if (!userId) return fail('Não autenticado', 401)

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, password: true, role: true, mustChangePassword: true },
    })
    if (!user || user.role !== 'MASTER' || !user.mustChangePassword) return fail('Troca de senha não disponível', 403)

    const parsed = schema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return fail(parsed.error.errors[0].message, 400)

    if (await bcrypt.compare(parsed.data.password, user.password)) {
      return fail('Escolha uma senha diferente da temporária', 400)
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    await prisma.$transaction((tx) => setOwnerPassword(tx, user, passwordHash, { mustChange: false }))

    return NextResponse.json({ email: user.email })
  } catch (error) {
    console.error('[account/password] Erro:', error instanceof Error ? error.message : error)
    return fail('Erro ao salvar a nova senha', 500)
  }
}
