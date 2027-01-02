import {
  DASHBOARD_ASK_ADDRESS,
  DASHBOARD_ASK_COMPATIBLE,
  DASHBOARD_ASK_FAST_MODEL,
  DASHBOARD_ASK_HEADERS,
  DASHBOARD_ASK_MODEL,
  DASHBOARD_ASK_ROUTING,
} from '#api/constants/dashboard-ask'
import { DASHBOARD_AI_MODELS } from '#api/constants/dashboard-automations'
import { TRAILING_SLASHES } from '#api/constants/generals'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardAskModel } from '#api/types/types/dashboard-ask'
import type { DashboardAiModel } from '#api/types/types/dashboard-automations'

export const askModel = (
  env: DashboardEnv,
): ((choice?: DashboardAiModel) => Promise<DashboardAskModel>) | null => {
  const apiKey = (env.OPEN_ROUTER_API_KEY ?? '').trim()
  if (!apiKey) return null
  const standard = (env.AI_CHAT_MODEL ?? '').trim() || DASHBOARD_ASK_MODEL
  const address = (env.OPEN_ROUTER_API_URL ?? '').trim().replace(TRAILING_SLASHES, '')
  const baseURL = address === DASHBOARD_ASK_ADDRESS ? '' : address

  return async (choice = DASHBOARD_AI_MODELS.STANDARD) => {
    const name = choice === DASHBOARD_AI_MODELS.FAST && !baseURL ? DASHBOARD_ASK_FAST_MODEL : standard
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
