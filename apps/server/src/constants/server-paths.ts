import type { ServerPaths } from '#server/types/interfaces/server-paths'

export const SERVER_PATHS: ServerPaths = {
  ASSETS: '/assets/',
  MIGRATIONS: '../../../api/src/db/dashboard-migrations',
  SITE: '../../../dashboard/build/client',
  PACKED_MIGRATIONS: 'migrations',
  PACKED_SITE: 'site',
  INSTALLER: '../deploy/install.sh',
  FIRST_BOOT: '../deploy/cloud-init.sh',
}
