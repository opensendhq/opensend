import { DASHBOARD_TWO_FACTOR_QUERY } from '@/constants/dashboard-two-factor'
import { twoFactorStatus } from '@repo/client/lib/dashboard-two-factor'
import { useQuery } from '@tanstack/react-query'

export function useDashboardTwoFactor() {
  return useQuery({ queryKey: DASHBOARD_TWO_FACTOR_QUERY, queryFn: twoFactorStatus })
}
