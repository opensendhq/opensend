import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  index('routes/home.tsx'),
  route('api/send', 'routes/send.ts'),
  route('api/webhooks/email', 'routes/email-webhook.ts'),
] satisfies RouteConfig
