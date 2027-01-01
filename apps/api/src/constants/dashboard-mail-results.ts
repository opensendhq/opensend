import type { DashboardMailResultMethods } from '#api/types/interfaces/dashboard-mail-results'

export const DASHBOARD_MAIL_AUTHOR_FIELD: string = 'from'

export const DASHBOARD_MAIL_ID_FIELD: string = 'message-id'

export const DASHBOARD_MAIL_RESULTS_HEADER: string = 'authentication-results'

export const DASHBOARD_MAIL_RESULTS_MAX: number = 10_000

export const DASHBOARD_MAIL_RESULT_METHODS: DashboardMailResultMethods = {
  SPF: 'spf',
  DKIM: 'dkim',
  DMARC: 'dmarc',
  ARC: 'arc',
}

export const DASHBOARD_MAIL_RESULT: RegExp =
  /^([a-z0-9-]{1,32})\s*(?:\/\s*\d{1,4}\s*)?=\s*([a-z0-9]{1,32})/i

export const DASHBOARD_MAIL_RESULTS_WORD: RegExp = /^\S*/

export const DASHBOARD_MAIL_RESULT_SENDER: string = 'smtp.mailfrom'

export const DASHBOARD_MAIL_RESULT_HELO: string = 'smtp.helo'
