import { useMemo } from 'react'
import { JournalShell } from '../../features/journal/JournalShell'
import { RouteLoading } from '../../app/ProtectedRoute'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { createSupabaseTradeRepository } from '../../data/trades/supabaseRepository'

export function JournalPage() {
  usePageTitle('My journal — EDGELOG')
  const { user } = useAuth()

  const repository = useMemo(
    () => (user ? createSupabaseTradeRepository(user.id) : null),
    [user],
  )

  if (!repository) return <RouteLoading label="Preparing your journal" />

  return <JournalShell mode="journal" repository={repository} />
}
