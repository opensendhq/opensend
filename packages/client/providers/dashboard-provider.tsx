import { DASHBOARD_WORKSPACE_HEADER } from '#client/constants/dashboard'
import { chosenWorkspace } from '#client/lib/dashboard-workspace'
import { API_PATHS } from '@repo/api/constants/api-paths'
import type { DashboardRouter } from '@repo/api/types/types/dashboard-trpc'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import { useQueryClient } from '@tanstack/react-query'
import { createTRPCClient, httpBatchLink } from '@trpc/client'
import { createTRPCContext } from '@trpc/tanstack-react-query'
import type { PropsWithChildren } from 'react'
import superjson from 'superjson'

export const {
  TRPCProvider: DashboardTrpcProvider,
  useTRPC: useDashboard,
  useTRPCClient: useDashboardClient,
} = createTRPCContext<DashboardRouter>()

export const dashboardTrpcClient = createTRPCClient<DashboardRouter>({
  links: [
    httpBatchLink({
      url: `${BACKEND_URL}${API_PATHS.DASHBOARD_TRPC}`,
      transformer: superjson,
      headers: () => {
        const workspace = chosenWorkspace()
        return workspace ? { [DASHBOARD_WORKSPACE_HEADER]: workspace } : {}
      },
      fetch: (url, options) =>
        fetch(url, { ...(options as RequestInit | undefined), credentials: 'include' }),
    }),
  ],
})

export function DashboardProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient()

  return (
    <DashboardTrpcProvider trpcClient={dashboardTrpcClient} queryClient={queryClient}>
      {children}
    </DashboardTrpcProvider>
  )
}
