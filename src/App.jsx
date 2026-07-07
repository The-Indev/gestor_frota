import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import Dashboard from './pages/Dashboard'
import Metricas from './pages/Metricas'
import VehicleDetail from './pages/VehicleDetail'
import Login from './pages/Login'
import { useAuth } from './store/useAuth'

export default function App() {
  const loading = useAuth((s) => s.loading)
  const session = useAuth((s) => s.session)
  const init = useAuth((s) => s.init)

  useEffect(() => init(), [init])

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center text-sm text-slate-500">
        Carregando…
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        {session ? (
          <Route element={<AppShell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/metricas" element={<Metricas />} />
            <Route path="/veiculos/:id" element={<VehicleDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        ) : (
          <>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}
