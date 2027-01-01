import { TRAILING_SLASHES } from '#api/constants/generals'
import { adminStripeOf } from '#api/lib/admin/billing'
import { adminMailKeeper } from '#api/lib/admin/mail-keeper'
import { adminNewId } from '#api/lib/admin/new-id'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { platformMail } from '#api/lib/dashboard/platform-mail'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { mailKeptBy } from '#api/lib/dashboard/system-mail-keep'
import type { AdminEnv, AdminPorts } from '#api/types/interfaces/admin'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformOptions } from '#api/types/interfaces/dashboard-platform'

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
  const send = platform ? platformMail(platform, mailEnv) : null
  const clock = { now: Date.now, id: adminNewId }

  return {
    mail: send && env.DB ? mailKeptBy(send, adminMailKeeper(env.DB), mailEnv, clock) : send,
    appUrl: env.APP_URL ? env.APP_URL.replace(TRAILING_SLASHES, '') : null,
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    billing: adminStripeOf(env),
  }
}
