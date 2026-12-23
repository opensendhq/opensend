import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import { DashboardInvitations } from '@/components/dashboard/dashboard-invitations'
import { DashboardWelcomeSteps } from '@/components/dashboard/dashboard-welcome-steps'
import { useDashboardInvitations } from '@/hooks/use-dashboard-invitations'
import type { DashboardWelcomeProps } from '@/types/interfaces/dashboard-workspace'
import { useState } from 'react'

export function DashboardWelcome({ workspace }: DashboardWelcomeProps) {
  const waiting = useDashboardInvitations()
  const [later, setLater] = useState(false)

  if (waiting.isPending) return <DashboardHydrateFallback />
  if (!later && waiting.data?.invitations.length) {
    return <DashboardInvitations onLater={() => setLater(true)} />
  }
  return <DashboardWelcomeSteps workspace={workspace} />
}
