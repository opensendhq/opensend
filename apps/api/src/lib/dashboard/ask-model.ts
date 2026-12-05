import {
  DASHBOARD_ASK_COMPATIBLE,
  DASHBOARD_ASK_HEADERS,
  DASHBOARD_ASK_MODEL,
  DASHBOARD_ASK_ROUTING,
} from '#api/constants/dashboard-ask'
import { TRAILING_SLASHES } from '#api/constants/generals'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardAskModel } from '#api/types/types/dashboard-ask'

export const askModel = (env: DashboardEnv): (() => Promise<DashboardAskModel>) | null => {
  const apiKey = (env.OPEN_ROUTER_API_KEY ?? '').trim()
  if (!apiKey) return null
  const name = (env.AI_CHAT_MODEL ?? '').trim() || DASHBOARD_ASK_MODEL
  const baseURL = (env.OPEN_ROUTER_API_URL ?? '').trim().replace(TRAILING_SLASHES, '')

  return async () => {
    const { createOpenRouter } = await import('@openrouter/ai-sdk-provider')
    return baseURL
      ? createOpenRouter({ apiKey, baseURL, compatibility: DASHBOARD_ASK_COMPATIBLE })(name)
      : createOpenRouter({
          apiKey,
          headers: DASHBOARD_ASK_HEADERS,
          extraBody: { ...DASHBOARD_ASK_ROUTING },
        })(name)
  }
}
