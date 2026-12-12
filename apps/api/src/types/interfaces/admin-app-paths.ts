export interface AdminAppPaths {
  HOME: '/'
  SIGN_IN: '/auth'
  USERS: '/users'
  USER: '/users/:id'
  WORKSPACES: '/workspaces'
  WORKSPACE: '/workspaces/:id'
  DOMAINS: '/domains'
  DOMAIN: '/domains/:id'
  MAILBOX: '/domains/:id/mailboxes/:address'
  VISITS: '/visits'
  VISIT: '/visits/:id'
  ACTIVITY: '/activity/:id'
}
