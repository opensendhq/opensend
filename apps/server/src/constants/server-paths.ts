import type { ServerPaths } from '#server/types/interfaces/server-paths'

export const SERVER_PATHS: ServerPaths = {
  ASSETS: '/assets/',
  MIGRATIONS: '../../../api/src/db/dashboard-migrations',
  SITE: '../../../dashboard/build/client',
  PACKED_MIGRATIONS: 'migrations',
  PACKED_SITE: 'site',
  INSTALLER: '../deploy/install.sh',
  FIRST_BOOT: '../deploy/cloud-init.sh',
  CONTAINER_START: '../deploy/docker-entrypoint.sh',
  CONTAINER_IMAGE: '../deploy/Dockerfile',
  CONTAINER_GROUP: '../deploy/compose.yaml',
  CONTAINER_PROGRAM: '/opt/opensend/node_modules/@open-send/server/server.js',
  CONTAINER_DATA: '/data',
  CONTAINER_TLS: '/tls',
  CONTAINER_HEALTH: 'http://127.0.0.1:3000/v1/health',
}
