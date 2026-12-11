import crypto from 'crypto'
import type { Prisma } from '@prisma/client'

// Sem 0/O, 1/l/I: a senha é ditada ou digitada à mão pelo cliente.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'

/** `xxxx-xxxx-xxxx`, cerca de 70 bits. */
export function generateTemporaryPassword(): string {
  const group = () => Array.from({ length: 4 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('')
  return [group(), group(), group()].join('-')
}

/**
 * Truncado em segundos porque o `iat` do JWT também é: sem isso, um login feito
 * no mesmo segundo da troca já nasceria revogado.
 */
export function passwordChangedNow(): Date {
  return new Date(Math.floor(Date.now() / 1000) * 1000)
}

/**
 * Troca a senha do dono da conta: o MASTER e o seu próprio registro de
 * profissional (mesmo e-mail). Funcionários nunca são tocados.
 */
export async function setOwnerPassword(
  tx: Prisma.TransactionClient,
  owner: { id: string; email: string },
  passwordHash: string,
  { mustChange }: { mustChange: boolean }
): Promise<void> {
  await tx.user.updateMany({
    where: {
      OR: [
        { id: owner.id },
        { masterId: owner.id, role: 'PROFESSIONAL', email: { equals: owner.email, mode: 'insensitive' } },
      ],
    },
    data: { password: passwordHash, passwordChangedAt: passwordChangedNow(), mustChangePassword: mustChange },
  })
  // Um link de "esqueci minha senha" pendente não pode desfazer a troca.
  await tx.verificationToken.deleteMany({ where: { identifier: { equals: owner.email, mode: 'insensitive' } } })
}
