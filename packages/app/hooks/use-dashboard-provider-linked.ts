import { DASHBOARD_SIGN_IN_PROVIDERS_QUERY } from '@/constants/dashboard-profile'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_AUTH_PROVIDER_IDS,
} from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import { signInProviders } from '@repo/client/lib/dashboard-auth'
import { useQuery } from '@tanstack/react-query'

export function useDashboardProviderLinked(): boolean {
  const viewer = useDashboardWorkspace().data?.viewer
  const providers = useQuery({
    queryKey: DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
    queryFn: signInProviders,
    enabled: viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION,
  })
  return valuesOf(DASHBOARD_AUTH_PROVIDER_IDS).some((id) => providers.data?.includes(id))
}
