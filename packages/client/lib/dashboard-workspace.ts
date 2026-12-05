import { DASHBOARD_WORKSPACE_STORE } from '#client/constants/dashboard'

export const chosenWorkspace = (): string | null => {
  try {
    return localStorage.getItem(DASHBOARD_WORKSPACE_STORE)
  } catch {
    return null
  }
}

export const chooseWorkspace = (id: string | null): void => {
  try {
    if (id) localStorage.setItem(DASHBOARD_WORKSPACE_STORE, id)
    else localStorage.removeItem(DASHBOARD_WORKSPACE_STORE)
  } catch {
    return
  }
}
