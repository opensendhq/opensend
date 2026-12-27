import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_WORKSPACE_CREATE_ACTION = (): string =>
  m['dashboard.workspaceCopy.workspaceCreateAction']()

export const DASHBOARD_WORKSPACE_CREATE_ACTION_ID: string = 'create-workspace'

export const DASHBOARD_WORKSPACE_CREATED_TITLE = (): string =>
  m['dashboard.workspaceCopy.workspaceCreatedTitle']()

export const dashboardWorkspaceCreatedLine = (name: string): string =>
  m['dashboard.workspaceCopy.workspaceCreatedLine']({ name })

export const DASHBOARD_WORKSPACE_UNPAID_CAPTION = (): string =>
  m['dashboard.workspaceCopy.workspaceUnpaidCaption']()

export const DASHBOARD_PLAN_GATE_POLL_MS: number = 4000

export const DASHBOARD_WORKSPACE_ARRIVING_LEFT_MS: number = 15 * 60_000

export const dashboardWorkspaceReadyLine = (name: string): string =>
  m['dashboard.workspaceCopy.workspaceReadyLine']({ name })
