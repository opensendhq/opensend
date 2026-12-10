import { docsMethodNamed } from '@/constants/docs'
import {
  DOCS_SCENE_IMPORT_METHOD,
  DOCS_SCENE_INVENTORY_METHOD,
  DOCS_SCENE_SCROLL_MARGIN,
  DOCS_SCENE_TALL_START,
  DOCS_SCENE_WORKSPACE_METHOD,
} from '@/constants/docs-scenes'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import type { DashboardUsageView } from '@/types/interfaces/dashboard-live'
import type {
  DashboardApiImport,
  DashboardApiInventory,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'

export const docsSceneInventory = (): DashboardApiInventory | null => {
  const answer = docsMethodNamed(DOCS_SCENE_INVENTORY_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiInventory
  } catch {
    return null
  }
}

export const docsSceneImport = (): DashboardApiImport | null => {
  const answer = docsMethodNamed(DOCS_SCENE_IMPORT_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiImport
  } catch {
    return null
  }
}

export const docsSceneUsage = (): DashboardUsageView | null => {
  const answer = docsMethodNamed(DOCS_SCENE_WORKSPACE_METHOD)?.example.response
  if (!answer) return null
  try {
    const workspace = JSON.parse(answer) as DashboardApiWorkspace
    const renewsAt = workspace.plan.renewsAt
    if (!renewsAt) return null
    return dashboardUsageViewOf(
      workspace,
      undefined,
      dashboardPeriodOf(renewsAt, Date.parse(renewsAt)),
    )
  } catch {
    return null
  }
}

export const docsSceneScrollTop = (frame: HTMLElement, marked: HTMLElement): number => {
  const top = marked.getBoundingClientRect().top - frame.getBoundingClientRect().top + frame.scrollTop
  const bottom = top + marked.offsetHeight
  const room = frame.clientHeight - DOCS_SCENE_SCROLL_MARGIN
  const begun = top >= frame.scrollTop + DOCS_SCENE_SCROLL_MARGIN
  if (begun && bottom <= frame.scrollTop + room) return frame.scrollTop
  const tall = marked.offsetHeight > room - DOCS_SCENE_SCROLL_MARGIN
  const high = top <= frame.scrollTop + frame.clientHeight * DOCS_SCENE_TALL_START
  if (tall && begun && high) return frame.scrollTop
  return Math.max(0, Math.min(top - DOCS_SCENE_SCROLL_MARGIN, bottom - room))
}
