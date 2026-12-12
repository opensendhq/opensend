import type { AdminAppPaths } from '#api/types/interfaces/admin-app-paths'

export const ADMIN_APP_PATHS: AdminAppPaths = {
  HOME: '/',
  SIGN_IN: '/auth',
  USERS: '/users',
  USER: '/users/:id',
  WORKSPACES: '/workspaces',
  WORKSPACE: '/workspaces/:id',
  DOMAINS: '/domains',
  DOMAIN: '/domains/:id',
  MAILBOX: '/domains/:id/mailboxes/:address',
  SENDS: '/sends',
  SEND: '/sends/:id',
  VISITS: '/visits',
  VISIT: '/visits/:id',
  ACTIVITY: '/activity/:id',
}
