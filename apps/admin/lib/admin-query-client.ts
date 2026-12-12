import { ADMIN_POLL_MS, ADMIN_SESSION_QUERY, ADMIN_SIGNED_OUT_STATE } from '@/constants/admin'
import { AdminSignedOut } from '@/lib/admin-data'
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

export const adminQueryClient = (): QueryClient => {
  const signedOut = (error: Error): void => {
    if (error instanceof AdminSignedOut) {
      client.setQueryData(ADMIN_SESSION_QUERY, ADMIN_SIGNED_OUT_STATE)
    }
  }
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: signedOut }),
    mutationCache: new MutationCache({ onError: signedOut }),
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, refetchInterval: ADMIN_POLL_MS },
    },
  })
  return client
}
