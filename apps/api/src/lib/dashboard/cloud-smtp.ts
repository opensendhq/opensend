import { DASHBOARD_SMTP_PORT } from '#api/constants/dashboard-smtp'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardSmtpHost } from '#api/types/interfaces/dashboard-host'

export const cloudSmtpOf = (env: DashboardEnv): DashboardSmtpHost | null => {
  const host = env.SMTP_HOST?.trim()
  if (!host) return null
  return { host, port: DASHBOARD_SMTP_PORT, plainHost: null, plainPort: null }
}
