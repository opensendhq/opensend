import { DASHBOARD_AUTH_ON } from '@repo/api/constants/dashboard'
import { join } from 'node:path'
import { SERVER_FILES_DIR } from '#server/constants/server'
import { folderBucket } from '#server/lib/bucket'
import { applyMigrations, migrationsFolder, openServerDatabase } from '#server/lib/database'
import type { ServerInstance, ServerSettings } from '#server/types/interfaces/server'

export const openInstance = (settings: ServerSettings): ServerInstance => {
  const db = openServerDatabase(settings.dataDir)
  try {
    const migrations = applyMigrations(db.raw, migrationsFolder())
    return {
      migrations,
      close: () => db.raw.close(),
      env: {
        ...settings.passed,
        DB: db,
        FILES: folderBucket(join(settings.dataDir, SERVER_FILES_DIR)),
        API_URL: settings.url,
        APP_URL: settings.url,
        COOKIE_DOMAIN: new URL(settings.url).hostname,
        SELF_HOSTED: DASHBOARD_AUTH_ON,
        AUTH_PASSWORDS: DASHBOARD_AUTH_ON,
        AUTH_SIGN_UPS: settings.signUps,
        PLAN_LIMITS: settings.planLimits,
      },
    }
  } catch (error) {
    db.raw.close()
    throw error
  }
}
