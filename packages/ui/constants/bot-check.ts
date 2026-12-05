import { DASHBOARD_BOT_CHECK_ORIGIN } from '@repo/api/constants/dashboard-auth'
import { TURNSTILE_PATHS } from '@repo/api/constants/vendor-paths'

export const BOT_CHECK_SCRIPT_URL: string = `${DASHBOARD_BOT_CHECK_ORIGIN}${TURNSTILE_PATHS.SCRIPT}?render=explicit`

export const BOT_CHECK_GLOBAL: string = 'turnstile'

export const BOT_CHECK_SCRIPT_MARK: string = 'data-bot-check'

export const BOT_CHECK_SIZE: string = 'flexible'

export const BOT_CHECK_APPEARANCE: string = 'interaction-only'

export const BOT_CHECK_DEFAULT_THEME: string = 'auto'
