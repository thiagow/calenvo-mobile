'use client'

import { useState } from 'react'
import { signIn, signOut } from 'next-auth/react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NEW_PASSWORD_MIN } from '@/lib/password-policy'

const inputClass = 'min-h-12 border-white/10 bg-[#141416] text-zinc-100'

export function ChangePasswordForm() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (password.length < NEW_PASSWORD_MIN) return setError(`A senha deve ter pelo menos ${NEW_PASSWORD_MIN} caracteres`)
    if (password !== confirmation) return setError('As senhas não coincidem')

    setSaving(true)
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Não foi possível salvar a senha')
        setSaving(false)
        return
      }
      // A troca revoga a sessão atual; entra de novo já com a senha nova.
      const login = await signIn('credentials', { email: data.email, password, redirect: false })
      // Navegação completa: o middleware precisa ler o cookie novo.
      window.location.assign(login?.ok ? '/dashboard' : '/login')
    } catch {
      setError('Sem conexão. Verifique sua rede e tente novamente.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="new-password">Nova senha</Label>
        <div className="relative">
          <Input
            id="new-password"
            type={visible ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={saving}
            className={`${inputClass} pr-12`}
            autoFocus
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-zinc-500 hover:text-zinc-300"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-zinc-600">Pelo menos {NEW_PASSWORD_MIN} caracteres.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm-password">Repita a nova senha</Label>
        <Input
          id="confirm-password"
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          disabled={saving}
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <Button type="submit" disabled={saving} className="min-h-12 w-full bg-violet-600 text-white hover:bg-violet-500">
        {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Salvar e continuar'}
      </Button>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="w-full text-center text-sm text-zinc-500 underline-offset-4 hover:underline"
      >
        Sair
      </button>
    </form>
  )
}
