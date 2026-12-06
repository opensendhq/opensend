import { ADMIN_PANEL_PROTOCOLS } from '#api/constants/admin-access'
import type { AdminEnv } from '#api/types/interfaces/admin'

const originOf = (url: string | undefined): string | null => {
  if (!url) return null
  try {
    const { protocol, origin } = new URL(url)
    return ADMIN_PANEL_PROTOCOLS.includes(protocol) ? origin : null
  } catch {
    return null
  }
}

export const adminAppOrigin = (env: AdminEnv): string | null => originOf(env.ADMIN_APP_URL)

export const adminApiOrigin = (env: AdminEnv): string | null => originOf(env.ADMIN_API_URL)
