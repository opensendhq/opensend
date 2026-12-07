import { ADMIN_SESSION_QUERY } from '@/constants/admin'
import { adminSessionOf } from '@/lib/admin-session'
import { useQuery } from '@tanstack/react-query'

export function useAdminSession() {
  return useQuery({ queryKey: ADMIN_SESSION_QUERY, queryFn: adminSessionOf })
}
