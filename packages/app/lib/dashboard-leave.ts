import { rememberSignedInHint } from '@repo/client/lib/signed-in-hint'
import type { QueryClient } from '@tanstack/react-query'

export const dashboardForgotten = (queryClient: QueryClient): void => {
  queryClient.removeQueries({ type: 'inactive' })
  queryClient.getMutationCache().clear()
}

export const dashboardEntered = (queryClient: QueryClient): void => {
  queryClient.clear()
  rememberSignedInHint()
}
