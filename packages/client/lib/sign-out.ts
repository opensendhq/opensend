import { DASHBOARD_CONTENT_TYPE_HEADER, DASHBOARD_JSON_TYPE } from '@repo/api/constants/dashboard'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { BACKEND_URL } from '@repo/ui/constants/urls'

const told = new Set<() => void>()

export const onSignedOut = (listener: () => void): (() => void) => {
  told.add(listener)
  return () => {
    told.delete(listener)
  }
}

export const signOut = async (): Promise<void> => {
  await fetch(`${BACKEND_URL}${API_PATHS.DASHBOARD_AUTH_SIGN_OUT}`, {
    method: DASHBOARD_HTTP_METHODS.POST,
    credentials: 'include',
    headers: { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
    body: JSON.stringify({}),
  })
  for (const listener of told) listener()
}
