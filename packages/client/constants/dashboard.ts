export const DASHBOARD_WORKSPACE_STORE: string = 'app:dashboard-workspace'

export const DASHBOARD_WORKSPACE_HEADER: string = 'x-workspace'

export const DASHBOARD_UNSIGNED_STATUS: number = 401

export const DASHBOARD_FAILED_STATUS: number = 500

export const DASHBOARD_EARLY_READ: RequestInit = { method: 'GET' }

export const DASHBOARD_BUILD_ORIGIN: string = 'http://localhost'

export const DASHBOARD_SIGNED_IN_HINT_SECONDS: number = 2_592_000

export const DASHBOARD_VISIT_HEADERS: Record<string, string> = {
  'content-type': 'text/plain;charset=UTF-8',
}

export const DASHBOARD_VISIT_CREDENTIALS: RequestCredentials = 'include'
