import { QueryClient } from '@tanstack/react-query'

let shared: QueryClient | undefined

export const siteQueryClient = (): QueryClient => {
  shared ??= new QueryClient()
  return shared
}
