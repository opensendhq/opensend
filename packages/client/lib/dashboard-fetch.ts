import {
  DASHBOARD_FAILED_STATUS,
  DASHBOARD_UNSIGNED_STATUS,
  DASHBOARD_WORKSPACE_HEADER,
} from '#client/constants/dashboard'
import { chosenWorkspace, workspaceAnswered } from '#client/lib/dashboard-workspace'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'

const namedInAddress = (address: string, workspace: string): string => {
  const url = new URL(address, window.location.origin)
  url.searchParams.set(DASHBOARD_WORKSPACE_HEADER, workspace)
  return url.href
}

const saysWhose = (answer: Response): boolean =>
  answer.headers.has(DASHBOARD_WORKSPACE_HEADER) ||
  answer.status === DASHBOARD_UNSIGNED_STATUS ||
  answer.status >= DASHBOARD_FAILED_STATUS

const answerFor = async (
  workspace: string | null,
  address: string,
  init: RequestInit,
): Promise<Response> => {
  const sent: RequestInit = { ...init, credentials: 'include' }
  if (!workspace) return fetch(address, sent)
  const namedInHeader = (): Promise<Response> => {
    const headers = new Headers(init.headers)
    headers.set(DASHBOARD_WORKSPACE_HEADER, workspace)
    return fetch(address, { ...sent, headers })
  }
  if (init.method !== DASHBOARD_HTTP_METHODS.GET) return namedInHeader()
  const answer = await fetch(namedInAddress(address, workspace), sent)
  return saysWhose(answer) ? answer : namedInHeader()
}

export const dashboardFetch = async (address: string, init: RequestInit): Promise<Response> => {
  const workspace = chosenWorkspace()
  const answer = await answerFor(workspace, address, init)
  workspaceAnswered(workspace, answer.headers.get(DASHBOARD_WORKSPACE_HEADER))
  return answer
}
