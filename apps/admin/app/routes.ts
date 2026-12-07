import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'

export default [
  route(ADMIN_APP_PATHS.SIGN_IN, 'sign-in.tsx'),
  layout('frame.tsx', [index('home.tsx')]),
] satisfies RouteConfig
