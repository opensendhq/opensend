import { DASHBOARD_AUTH_ON } from '@repo/api/constants/dashboard'
import { instanceHosted } from '@repo/api/lib/dashboard/instance'
import { sqliteDatabaseOver } from '@repo/api/lib/dashboard/sqlite-database'
import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import type { DashboardSmtpHost } from '@repo/api/types/interfaces/dashboard-host'
import { join } from 'node:path'
import { SERVER_FILES_DIR, SERVER_HOST_IDLE } from '#server/constants/server'
import { folderBucket } from '#server/lib/bucket'
import { applyMigrations, migrationsFolder, openServerDatabase } from '#server/lib/database'
import { documentReader } from '#server/lib/document-reader'
import { mailReader } from '#server/lib/mail-reader'
import { publicFetch } from '#server/lib/public-host'
import type { ServerInstance, ServerSettings } from '#server/types/interfaces/server'
import type { ServerHostFacts, ServerLookup } from '#server/types/types/server'

export const openInstance = (
  settings: ServerSettings,
  smtp: DashboardSmtpHost | null = null,
  lookup?: ServerLookup,
): ServerInstance => {
  const db = openServerDatabase(settings.dataDir)
  try {
    const migrations = applyMigrations(db.raw, migrationsFolder())
    const files = folderBucket(join(settings.dataDir, SERVER_FILES_DIR))
    const envWith = (extra: DashboardEnv, host: ServerHostFacts): DashboardEnv => {
      const env: DashboardEnv = {
        ...settings.passed,
        ...extra,
        DB: sqliteDatabaseOver(db.raw),
        FILES: files,
        API_URL: settings.url,
        APP_URL: settings.url,
        COOKIE_DOMAIN: new URL(settings.url).hostname,
        SELF_HOSTED: DASHBOARD_AUTH_ON,
        AUTH_PASSWORDS: DASHBOARD_AUTH_ON,
        AUTH_SIGN_UPS: settings.signUps,
        PLAN_LIMITS: settings.planLimits,
      }
      instanceHosted(env, {
        setupCode: settings.setupCode,
        platformUrl: settings.passed.NEXTMAIL_API_URL ?? null,
        openEmailUrl: settings.passed.OPENEMAIL_API_URL ?? null,
        cloudflareUrl: settings.passed.CLOUDFLARE_EMAIL_API_URL ?? null,
        amazonSesUrl: settings.passed.AWS_SES_API_URL ?? null,
        smtp,
        reach: settings.privateHosts ? null : publicFetch(lookup),
        reads: documentReader(),
        readsMail: mailReader(),
        ...host,
      })
      return env
    }
    return {
      migrations,
      close: () => db.raw.close(),
      env: envWith({}, SERVER_HOST_IDLE),
      envWith,
    }
  } catch (error) {
    db.raw.close()
    throw error
  }
}
