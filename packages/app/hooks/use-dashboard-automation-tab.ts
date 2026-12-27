import {
  DASHBOARD_EDITOR_TABS,
  DASHBOARD_EDITOR_TAB_PARAM,
} from '@/constants/dashboard-automation-tabs'
import type { DashboardEditorTabState } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_LIST_PARAMS, DASHBOARD_TIME_NAMES } from '@/constants/list-params'
import type { DashboardEditorTab } from '@/types/types/dashboard-automation-editor'
import { DASHBOARD_RUN_PARAM } from '@/constants/dashboard-automation-text'
import { valuesOf } from '@repo/api/constants/sets'
import { useSearchParams } from 'react-router'

export function useDashboardAutomationTab(): DashboardEditorTabState {
  const [params, setParams] = useSearchParams()
  const requested = params.get(DASHBOARD_EDITOR_TAB_PARAM)
  const tab =
    valuesOf(DASHBOARD_EDITOR_TABS).find((value) => value === requested) ??
    DASHBOARD_EDITOR_TABS.FLOW

  const setTab = (next: DashboardEditorTab) => {
    setParams(
      (current) => {
        const kept = new URLSearchParams(current)
        kept.delete(DASHBOARD_RUN_PARAM)
        for (const name of [
          ...valuesOf(DASHBOARD_LIST_PARAMS),
          ...valuesOf(DASHBOARD_TIME_NAMES),
        ]) {
          kept.delete(name)
        }
        if (next === DASHBOARD_EDITOR_TABS.FLOW) kept.delete(DASHBOARD_EDITOR_TAB_PARAM)
        else kept.set(DASHBOARD_EDITOR_TAB_PARAM, next)
        return kept
      },
      { replace: true },
    )
  }

  return { tab, setTab }
}
