import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'
import { LogoIcon } from '@/components/brand/logo'
import { ChangePasswordForm } from './change-password-form'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Crie sua senha', robots: { index: false, follow: false } }

export default async function ChangePasswordPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { mustChangePassword: true } })
  if (!user?.mustChangePassword) redirect('/dashboard')

  return (
    <div className="dark flex min-h-[100dvh] items-center justify-center bg-[#0A0A0B] px-5 py-10 text-zinc-100">
      <div className="w-full max-w-sm">
        <LogoIcon size={36} gradientId="change-password-logo" />
        <h1 className="mt-6 text-2xl font-medium tracking-tight">Crie sua senha</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          Você entrou com uma senha temporária. Escolha uma só sua para continuar.
        </p>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
