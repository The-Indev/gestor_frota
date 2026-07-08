import { useState } from 'react'
import { Car, LogIn } from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { useAuth } from '../store/useAuth'

export default function Login() {
  const signIn = useAuth((s) => s.signIn)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const onSubmit = async (ev) => {
    ev.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(form.email, form.password)
      // A sessão passa a existir → o guard em App.jsx redireciona sozinho.
    } catch (err) {
      setError(
        err?.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos'
          : err?.message ?? 'Não foi possível entrar'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm md:max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <Car size={24} />
          </span>
          <h1 className="text-xl font-bold text-slate-900">Gestor de Frota</h1>
          <p className="text-sm text-slate-500">Entre para acessar sua frota.</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          <Input
            label="E-mail"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="voce@email.com"
            value={form.email}
            onChange={update('email')}
          />
          <Input
            label="Senha"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={update('password')}
          />

          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full">
            <LogIn size={16} />
            {submitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      </div>
    </div>
  )
}
