import { Outlet, Link, useLocation } from 'react-router-dom'
import { Car } from 'lucide-react'
import ToastViewport from '../ui/ToastViewport'

export default function AppShell() {
  const { pathname } = useLocation()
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
          {pathname !== '/' && (
            <Link
              to="/"
              className="text-sm font-medium text-brand-700 hover:text-brand-800"
            >
              Início
            </Link>
          )}
        </div>
      </header>

      <main className="px-4 pb-28 pt-2">
        <Outlet />
      </main>

      <ToastViewport />
    </div>
  )
}
