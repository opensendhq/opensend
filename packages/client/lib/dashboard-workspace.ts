import type { DashboardWorkspaceMoved } from '#client/types/types/dashboard-workspace'
import { DASHBOARD_WORKSPACE_STORE } from '#client/constants/dashboard'

const told = new Set<DashboardWorkspaceMoved>()

const keptInTab = (id: string | null): void => {
  try {
    sessionStorage.setItem(DASHBOARD_WORKSPACE_STORE, id ?? '')
  } catch {
    return
  }
}

export const chosenWorkspace = (): string | null => {
  try {
    const here = sessionStorage.getItem(DASHBOARD_WORKSPACE_STORE)
    if (here !== null) return here || null
    const last = localStorage.getItem(DASHBOARD_WORKSPACE_STORE)
    keptInTab(last)
    return last
  } catch {
    return null
  }
}

export const chooseWorkspace = (id: string | null): void => {
  keptInTab(id)
  try {
    if (id) localStorage.setItem(DASHBOARD_WORKSPACE_STORE, id)
    else localStorage.removeItem(DASHBOARD_WORKSPACE_STORE)
  } catch {
    return
  }
}

export const workspaceLookedAt = (): void => {
  try {
    const here = sessionStorage.getItem(DASHBOARD_WORKSPACE_STORE)
    const last = localStorage.getItem(DASHBOARD_WORKSPACE_STORE)
    if (here && last && here !== last) localStorage.setItem(DASHBOARD_WORKSPACE_STORE, here)
  } catch {
    return
  }
}

export const onWorkspaceMoved = (listener: DashboardWorkspaceMoved): (() => void) => {
  told.add(listener)
  return () => {
    told.delete(listener)
  }
}

export const workspaceAnswered = (asked: string | null, from: string | null): void => {
  if (!from || from === asked || asked !== chosenWorkspace()) return
  if (asked === null) {
    keptInTab(from)
    return
  }
  chooseWorkspace(from)
  for (const listener of told) listener()
}
