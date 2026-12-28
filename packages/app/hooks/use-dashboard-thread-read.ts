import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import type { DashboardApiThread } from '@/types/types/dashboard-api'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { RefObject } from 'react'
import { useEffect } from 'react'

export function useDashboardThreadRead(
  thread: DashboardApiThread | undefined,
  kept: RefObject<boolean>,
): void {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const role = useDashboardWorkspace().data?.viewer.role
  const { mutate } = useMutation(
    api.threads.update.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.threads.list.pathFilter())
        void queryClient.invalidateQueries(api.threads.get.pathFilter())
        void queryClient.invalidateQueries(api.inboxes.pathFilter())
      },
    }),
  )
  const id = thread?.id
  const unread = thread?.read === false
  const allowed = role !== undefined && role !== DASHBOARD_MEMBER_ROLES.VIEWER

  useEffect(() => {
    if (!id || !unread || !allowed) return
    const mark = () => {
      if (kept.current || document.visibilityState !== 'visible') return
      document.removeEventListener('visibilitychange', mark)
      mutate({ id, read: true })
    }
    document.addEventListener('visibilitychange', mark)
    mark()
    return () => document.removeEventListener('visibilitychange', mark)
  }, [id, unread, allowed, kept, mutate])
}
