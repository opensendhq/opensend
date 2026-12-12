import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-live'
import { editorListsOf } from '@/lib/dashboard-automation-editor-lists'
import type { DashboardEditorLists } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardApiAutomationStep } from '@/types/types/dashboard-api'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useDashboardAutomationLists(steps: DashboardApiAutomationStep[]): DashboardEditorLists {
  const api = useDashboard()
  const audiences = useQuery(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const templates = useQuery(
    api.templates.list.queryOptions({
      limit: DASHBOARD_LIST_LIMIT,
      status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    }),
  )
  const webhooks = useQuery(api.webhooks.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const events = useQuery(api.events.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const topics = useQuery(api.topics.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))

  return useMemo(
    () =>
      editorListsOf(
        audiences.data?.data ?? [],
        templates.data?.data ?? [],
        webhooks.data?.data ?? [],
        events.data?.data ?? [],
        topics.data?.data ?? [],
        steps,
      ),
    [audiences.data, templates.data, webhooks.data, events.data, topics.data, steps],
  )
}
