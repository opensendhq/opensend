import type { DashboardEnv, DashboardKeyRequestsPort } from '#api/types/interfaces/dashboard'

export const keyRequestsPort = (env: DashboardEnv): DashboardKeyRequestsPort | null => {
  const limiter = env.KEY_REQUESTS
  if (!limiter) return null
  return {
    allows: async (workspaceId) => {
      try {
        return (await limiter.limit({ key: workspaceId })).success
      } catch {
        return true
      }
    },
  }
}
