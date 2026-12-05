import { ACTIVE_WORKSPACE_HINT_KEY } from '#ui/constants/lib'

let tabWorkspaceId: string | null = null

export const tabWorkspace = (): string | null => tabWorkspaceId

export const hintedWorkspace = (): string | null => {
  try {
    return localStorage.getItem(ACTIVE_WORKSPACE_HINT_KEY)
  } catch {
    return null
  }
}
