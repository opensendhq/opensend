import { TRAILING_SLASHES } from '#api/constants/generals'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { platformMail } from '#api/lib/dashboard/platform-mail'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type { AdminEnv, AdminPorts } from '#api/types/interfaces/admin'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformOptions } from '#api/types/interfaces/dashboard-platform'
import { adminStripeOf } from '#api/lib/admin/billing'

export const adminPortsFor = (env: AdminEnv, options?: DashboardPlatformOptions): AdminPorts => {
  const mailEnv: DashboardEnv = {
    NEXTMAIL_API_KEY: env.NEXTMAIL_API_KEY,
    NEXTMAIL_API_URL: env.NEXTMAIL_API_URL,
    MAIL_FROM: env.MAIL_FROM,
    SUPPORT_EMAIL: env.SUPPORT_EMAIL,
  }
  const platform = env.MAIL_FROM
    ? dashboardPlatform(mailEnv, memoryDashboardStore(), { now: Date.now }, options)
    : null

  return {
    mail: platform ? platformMail(platform, mailEnv) : null,
    appUrl: env.APP_URL ? env.APP_URL.replace(TRAILING_SLASHES, '') : null,
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    billing: adminStripeOf(env),
  }
}
