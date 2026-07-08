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
    <div className="mx-auto min-h-full max-w-2xl bg-slate-100 lg:max-w-5xl xl:max-w-6xl">
      <header className="sticky top-0 z-30 bg-slate-100/85 backdrop-blur safe-top">
        <div className="flex items-center justify-between px-4 py-3 md:px-6 lg:px-8 lg:py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Car size={18} />
            </span>
            <div className="leading-tight">
              <p className="text-xs uppercase tracking-wide text-slate-500">Gestor</p>
              <p className="text-sm font-semibold text-slate-900">Frota</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 lg:gap-4">
            <nav className="flex items-center gap-1">
              <Link
                to="/"
                className={[
                  'rounded-xl px-3 py-2 text-sm font-medium transition',
                  pathname === '/'
                    ? 'hidden bg-white text-brand-700 shadow-sm lg:inline-flex'
                    : 'text-brand-700 hover:bg-slate-200/70 hover:text-brand-800',
                ].join(' ')}
              >
                Início
              </Link>
              <Link
                to="/metricas"
                className={[
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition',
                  pathname === '/metricas'
                    ? 'hidden bg-white text-brand-700 shadow-sm lg:inline-flex'
                    : 'text-brand-700 hover:bg-slate-200/70 hover:text-brand-800',
                ].join(' ')}
              >
                <BarChart3 size={16} /> Métricas
              </Link>
            </nav>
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

      <main className="px-4 pb-28 pt-2 md:px-6 lg:px-8 lg:pb-16 lg:pt-4">
        <Outlet />
      </main>

      <ToastViewport />
    </div>
  )
}
