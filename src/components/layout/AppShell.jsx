import { Outlet, Link, useLocation } from 'react-router-dom'
import { Car, LogOut, BarChart3 } from 'lucide-react'
import ToastViewport from '../ui/ToastViewport'
import { useAuth } from '../../store/useAuth'
import { useFleetStore } from '../../store/useFleetStore'
import { useToast } from '../../store/useToast'

export default function AppShell() {
  const { pathname } = useLocation()
  const user = useAuth((s) => s.user)
  const signOut = useAuth((s) => s.signOut)
  const resetFleet = useFleetStore((s) => s.reset)
  const toast = useToast()

  const handleSignOut = async () => {
    try {
      await signOut()
      resetFleet()
    } catch (err) {
      toast.error(err.message ?? 'Erro ao sair')
    }
  }

  return (
    <div className="mx-auto min-h-full max-w-2xl bg-slate-100">
      <header className="sticky top-0 z-30 bg-slate-100/85 backdrop-blur safe-top">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Car size={18} />
            </span>
            <div className="leading-tight">
              <p className="text-xs uppercase tracking-wide text-slate-500">Gestor</p>
              <p className="text-sm font-semibold text-slate-900">Frota</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {pathname !== '/' && (
              <Link
                to="/"
                className="text-sm font-medium text-brand-700 hover:text-brand-800"
              >
                Início
              </Link>
            )}
            {pathname !== '/metricas' && (
              <Link
                to="/metricas"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
              >
                <BarChart3 size={16} /> Métricas
              </Link>
            )}
            {user?.email && (
              <span className="hidden text-xs text-slate-500 sm:inline" title={user.email}>
                {user.email}
              </span>
            )}
            <button
              onClick={handleSignOut}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
              aria-label="Sair"
              title="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pb-28 pt-2">
        <Outlet />
      </main>

      <ToastViewport />
    </div>
  )
}
