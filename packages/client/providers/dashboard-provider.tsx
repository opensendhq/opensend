import { dashboardFetch } from '#client/lib/dashboard-fetch'
import { dashboardLinks } from '#client/lib/dashboard-links'
import { onWorkspaceMoved, workspaceLookedAt } from '#client/lib/dashboard-workspace'
import type { DashboardRouter } from '@repo/api/types/types/dashboard-trpc'
import { useQueryClient } from '@tanstack/react-query'
import { createTRPCClient } from '@trpc/client'
import { createTRPCContext } from '@trpc/tanstack-react-query'
import { useEffect, type PropsWithChildren } from 'react'

export const {
  TRPCProvider: DashboardTrpcProvider,
  useTRPC: useDashboard,
  useTRPCClient: useDashboardClient,
} = createTRPCContext<DashboardRouter>()

export const dashboardTrpcClient = createTRPCClient<DashboardRouter>({
  links: dashboardLinks(dashboardFetch),
})

export function DashboardProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient()

  useEffect(() => onWorkspaceMoved(() => void queryClient.resetQueries()), [queryClient])

  useEffect(() => {
    window.addEventListener('focus', workspaceLookedAt)
    return () => window.removeEventListener('focus', workspaceLookedAt)
  }, [])

  return (
    <DashboardTrpcProvider trpcClient={dashboardTrpcClient} queryClient={queryClient}>
      {children}
    </DashboardTrpcProvider>
  )
}
