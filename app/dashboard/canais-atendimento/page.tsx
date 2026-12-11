import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { MessageSquare } from 'lucide-react'
import { WhatsAppConnection } from './_components/whatsapp-connection'
import { NotificationSettings } from './_components/notification-settings'
import { MessageTemplates } from './_components/message-templates'
import { BackButton } from '@/components/dashboard/back-button'

interface ExtendedUser { id: string; email: string; role?: string }
interface ExtendedSession { user: ExtendedUser }

export default async function CanaisAtendimentoPage() {
  const session = (await getServerSession(authOptions)) as ExtendedSession | null
  if (!session?.user?.id) redirect('/auth/signin')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true },
  })
  if (!user) redirect('/auth/signin')

  // `omit: { apiKey: true }` — o token da instância Uazapi nunca deve
  // trafegar pro client component (Server Component → props serializa no
  // payload RSC enviado ao navegador).
  const whatsAppConfig = await prisma.whatsAppConfig.findUnique({
    where: { userId: user.id },
    omit: { apiKey: true },
  })

  return (
    <div className="space-y-4">
      <BackButton />
      {/* Conexão WhatsApp — sempre visível */}
      <WhatsAppConnection config={whatsAppConfig} />

      {/* Configurações — só se conectado */}
      {whatsAppConfig?.isConnected ? (
        <div className="space-y-4">
          {/* Notificações */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <MessageSquare className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Notificações por WhatsApp</p>
                <p className="text-xs text-muted-foreground">Mensagens automáticas de confirmação e lembrete</p>
              </div>
            </div>
            <NotificationSettings config={whatsAppConfig} disabled={!whatsAppConfig.isConnected} />
          </div>
        </div>
      ) : (
        <Card className="border border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8 gap-2 text-center">
            <MessageSquare className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              Conecte seu WhatsApp acima para liberar as Notificações
            </p>
          </CardContent>
        </Card>
      )}

      {/* Modelos do lembrete de retorno — edição só do MASTER (a API também bloqueia) */}
      {session.user.role === 'MASTER' && <MessageTemplates />}
    </div>
  )
}
