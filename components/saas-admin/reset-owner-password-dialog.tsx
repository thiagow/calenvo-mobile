'use client'

import { useState } from 'react'
import { Check, Copy, KeyRound, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ResetOwnerPasswordDialogProps {
  tenantId: string
  ownerName: string
  ownerEmail: string
}

export function ResetOwnerPasswordDialog({ tenantId, ownerName, ownerEmail }: ResetOwnerPasswordDialogProps) {
  const [open, setOpen] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  // A senha temporária não sobrevive ao fechamento do diálogo.
  const onOpenChange = (next: boolean) => {
    setOpen(next)
    setAdminPassword('')
    setTemporaryPassword(null)
    setError(null)
    setCopied(false)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!adminPassword || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch(`/api/saas-admin/tenants/${tenantId}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return setError(data.error || 'Erro ao resetar a senha')
      setTemporaryPassword(data.temporaryPassword)
      setAdminPassword('')
    } catch {
      setError('Sem conexão. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const copy = async () => {
    if (!temporaryPassword) return
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setCopied(true)
    } catch {
      toast.error('Não foi possível copiar. Selecione a senha manualmente.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <KeyRound className="mr-1 h-4 w-4" />
          Resetar senha do dono
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-w-md"
        // Um clique fora não pode descartar uma senha que não será mostrada de novo.
        onInteractOutside={(e) => temporaryPassword && e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{temporaryPassword ? 'Senha temporária criada' : 'Resetar senha do dono'}</DialogTitle>
          <DialogDescription>
            {temporaryPassword
              ? `Envie para ${ownerName}. Ela não será mostrada novamente.`
              : `A senha atual de ${ownerName} (${ownerEmail}) deixa de valer agora e as sessões abertas são encerradas. No próximo login será obrigatório criar uma nova. Funcionários não são afetados.`}
          </DialogDescription>
        </DialogHeader>

        {temporaryPassword ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 p-3">
              <code className="flex-1 select-all break-all font-mono text-lg tracking-wide">{temporaryPassword}</code>
              <Button type="button" size="icon" variant="ghost" onClick={copy} aria-label="Copiar senha">
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <Button type="button" className="w-full" onClick={() => onOpenChange(false)}>
              Concluir
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-password">Confirme a sua senha de administrador</Label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                disabled={submitting}
              />
              {error && (
                <p role="alert" className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" variant="destructive" className="w-full" disabled={!adminPassword || submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Gerar senha temporária
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
