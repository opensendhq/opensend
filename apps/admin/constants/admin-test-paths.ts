import type { AdminTestPaths } from '@/types/interfaces/admin-test-paths'

export const ADMIN_TEST_PATHS: AdminTestPaths = {
  DEEP: '/users/u_1/audit',
  MISSING: '/nowhere',
  MISSING_DEEP: '/auth/more',
  SIGN_IN_SLASH: '/auth/',
  SCRIPT: '/assets/entry.client-abc.js',
  MISSING_SCRIPT: '/assets/gone.js',
  USER: '/users/u_1',
  USER_SLASH: '/users/u_1/',
  USERS_SLASH: '/users/',
  USER_EMPTY: '/users//',
  WORKSPACE: '/workspaces/ws_1',
  WORKSPACE_DEEP: '/workspaces/ws_1/members',
  VISITS_DEEP: '/visits/vis_1/more',
  VISIT: '/visits/vis_1',
  DOMAIN: '/domains/dom_1',
  MAILBOX: '/domains/dom_1/mailboxes/support%40acme.test',
  MAILBOXES_BARE: '/domains/dom_1/mailboxes',
  MAILBOX_DEEP: '/domains/dom_1/mailboxes/support%40acme.test/more',
  PRICING: '/pricing',
  NEAR_USERS: '/usersx',
}
