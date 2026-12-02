import { useMemo } from 'react'
import { JournalShell } from '../../features/journal/JournalShell'
import { createDemoRepository } from '../../data/trades/demoRepository'
import { usePageTitle } from '../../hooks/usePageTitle'

export function DemoJournalPage() {
  usePageTitle('Demo journal — EDGELOG')
  const repository = useMemo(() => createDemoRepository(), [])

  return <JournalShell mode="demo" repository={repository} />
}
