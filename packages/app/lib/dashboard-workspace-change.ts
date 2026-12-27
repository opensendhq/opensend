import type { QueryClient } from '@tanstack/react-query'

export const askForNewWorkspace = (queryClient: QueryClient): void => {
  void queryClient.resetQueries()
}
