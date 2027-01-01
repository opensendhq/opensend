import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'

export default [
  route(ADMIN_APP_PATHS.SIGN_IN, 'sign-in.tsx'),
  layout('frame.tsx', [
    index('home.tsx'),
    route(ADMIN_APP_PATHS.USERS, 'users.tsx'),
    route(ADMIN_APP_PATHS.USER, 'user.tsx'),
    route(ADMIN_APP_PATHS.WORKSPACES, 'workspaces.tsx'),
    route(ADMIN_APP_PATHS.WORKSPACE, 'workspace.tsx'),
    route(ADMIN_APP_PATHS.DOMAINS, 'domains.tsx'),
    route(ADMIN_APP_PATHS.DOMAIN, 'domain.tsx'),
    route(ADMIN_APP_PATHS.MAILBOX, 'mailbox.tsx'),
    route(ADMIN_APP_PATHS.SENDS, 'sends.tsx'),
    route(ADMIN_APP_PATHS.SEND, 'send.tsx'),
    route(ADMIN_APP_PATHS.SYSTEM_MAILS, 'platform-mails.tsx'),
    route(ADMIN_APP_PATHS.SYSTEM_MAIL, 'platform-mail.tsx'),
    route(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, 'platform-mail-letter.tsx'),
    route(ADMIN_APP_PATHS.VISITS, 'visits.tsx'),
    route(ADMIN_APP_PATHS.VISIT, 'visit.tsx'),
    route(ADMIN_APP_PATHS.ACTIVITY, 'activity.tsx'),
  ]),
] satisfies RouteConfig
