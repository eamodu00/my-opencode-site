import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { Logo } from '../components/ui/Logo'
import { Spinner } from '../components/ui/Spinner'

export function RouteLoading({ label = 'Loading your journal' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-950">
      <Logo />
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">
        <Spinner size={12} />
        {label}
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <RouteLoading />

  if (!user) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return <>{children}</>
}
