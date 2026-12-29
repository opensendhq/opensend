import type { DashboardEditorLists } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DashboardApiAutomationStep } from '@/types/types/dashboard-api'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import {
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
  dashboardPlanAiStepsPerDay,
} from '@repo/api/constants/dashboard-plans'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { editorListsOf } from '@/lib/dashboard-automation-editor-lists'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useDashboardAutomationLists(
  steps: DashboardApiAutomationStep[],
): DashboardEditorLists {
  const api = useDashboard()
  const { data: workspace } = useDashboardWorkspace()
  const aiSteps = workspace
    ? dashboardPlanAiStepsPerDay(workspace.plan.id)
    : DASHBOARD_MOST_AI_STEPS_PER_DAY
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
        aiSteps,
      ),
    [audiences.data, templates.data, webhooks.data, events.data, topics.data, steps, aiSteps],
  )
}
