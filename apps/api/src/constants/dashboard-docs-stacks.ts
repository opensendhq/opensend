import type { DashboardDocsStack } from '#api/types/interfaces/dashboard-docs-stacks'

export const DASHBOARD_DOCS_STACKS_FILE: string = 'docs-stacks.generated.ts'

export const DASHBOARD_DOCS_STACKS_FOLDER: string = '../../test/docs/stacks'

export const DASHBOARD_DOCS_STACKS_HEAD: string[] = [
  "import type { DashboardDocsStackPrint } from '@repo/api/types/interfaces/dashboard-docs-stacks'",
  '',
  'export const DOCS_STACKS: Record<string, DashboardDocsStackPrint> = ',
]

export const DASHBOARD_DOCS_STACKS: DashboardDocsStack[] = [
  {
    id: 'nodejs',
    name: 'Node.js',
    version: '26.15.1',
    files: [
      { path: 'send.mjs', source: 'nodejs-send.mjs' },
      { path: 'server.mjs', source: 'nodejs-server.mjs' },
    ],
  },
  {
    id: 'bun',
    name: 'Bun',
    version: '1.5.0',
    files: [{ path: 'server.ts', source: 'bun-server.ts' }],
  },
  {
    id: 'deno',
    name: 'Deno',
    version: '2.9.9',
    files: [{ path: 'main.ts', source: 'deno-main.ts' }],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    version: '16.5.3',
    files: [
      { path: 'app/api/send/route.ts', source: 'nextjs-send.ts' },
      { path: 'app/api/webhooks/email/route.ts', source: 'nextjs-webhook.ts' },
      { path: 'app/actions.ts', source: 'nextjs-action.ts' },
      { path: 'app/question-form.tsx', source: 'nextjs-form.tsx' },
    ],
  },
  {
    id: 'react-router',
    name: 'React Router',
    version: '8.5.5',
    files: [
      { path: 'app/routes.ts', source: 'react-router-routes.ts' },
      { path: 'app/routes/send.ts', source: 'react-router-send.ts' },
      { path: 'app/routes/email-webhook.ts', source: 'react-router-webhook.ts' },
    ],
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    version: '4.7.1',
    files: [
      { path: 'nuxt.config.ts', source: 'nuxt-config.ts' },
      { path: 'server/api/send.post.ts', source: 'nuxt-send.ts' },
      { path: 'server/api/webhooks/email.post.ts', source: 'nuxt-webhook.ts' },
    ],
  },
  {
    id: 'sveltekit',
    name: 'SvelteKit',
    version: '3.6.0',
    files: [
      { path: 'src/env.ts', source: 'sveltekit-env.ts' },
      { path: 'src/routes/api/send/+server.ts', source: 'sveltekit-send.ts' },
      { path: 'src/routes/api/webhooks/email/+server.ts', source: 'sveltekit-webhook.ts' },
    ],
  },
  {
    id: 'astro',
    name: 'Astro',
    version: '7.5.3',
    files: [
      { path: 'src/pages/api/send.ts', source: 'astro-send.ts' },
      { path: 'src/pages/api/webhooks/email.ts', source: 'astro-webhook.ts' },
    ],
  },
  {
    id: 'tanstack-start',
    name: 'TanStack Start',
    version: '1.170.1',
    files: [
      { path: 'src/routes/api/send.ts', source: 'tanstack-start-send.ts' },
      { path: 'src/routes/api/webhooks/email.ts', source: 'tanstack-start-webhook.ts' },
    ],
  },
  {
    id: 'express',
    name: 'Express',
    version: '5.3.0',
    files: [{ path: 'server.mjs', source: 'express-server.mjs' }],
  },
  {
    id: 'hono',
    name: 'Hono',
    version: '5.0.4',
    files: [{ path: 'src/index.ts', source: 'hono-app.ts' }],
  },
  {
    id: 'fastify',
    name: 'Fastify',
    version: '5.12.10',
    files: [{ path: 'server.mjs', source: 'fastify-server.mjs' }],
  },
  {
    id: 'nestjs',
    name: 'NestJS',
    version: '12.7.4',
    files: [
      { path: 'src/main.ts', source: 'nestjs-main.ts' },
      { path: 'src/app.module.ts', source: 'nestjs-module.ts' },
      { path: 'src/email.controller.ts', source: 'nestjs-controller.ts' },
    ],
  },
  {
    id: 'django',
    name: 'Django',
    version: '6.1.4',
    files: [
      { path: 'shop/views.py', source: 'django-views.py' },
      { path: 'shop/urls.py', source: 'django-urls.py' },
      { path: 'shop/mail.py', source: 'django-backend.py' },
      { path: 'shop/settings.py', source: 'django-settings.py' },
    ],
  },
  {
    id: 'flask',
    name: 'Flask',
    version: '3.1.3',
    files: [{ path: 'app.py', source: 'flask-app.py' }],
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    version: '0.168.4',
    files: [{ path: 'main.py', source: 'fastapi-main.py' }],
  },
  {
    id: 'rails',
    name: 'Rails',
    version: '8.1.4.1',
    files: [
      { path: 'config/routes.rb', source: 'rails-routes.rb' },
      { path: 'app/controllers/emails_controller.rb', source: 'rails-emails-controller.rb' },
      {
        path: 'app/controllers/email_webhooks_controller.rb',
        source: 'rails-webhooks-controller.rb',
      },
      { path: 'lib/opensend_delivery.rb', source: 'rails-delivery.rb' },
      { path: 'config/initializers/opensend.rb', source: 'rails-initializer.rb' },
    ],
  },
  {
    id: 'symfony',
    name: 'Symfony',
    version: '8.2.2',
    files: [
      { path: 'config/services.yaml', source: 'symfony-services.yaml' },
      { path: 'src/Controller/EmailController.php', source: 'symfony-controller.php' },
    ],
  },
  {
    id: 'spring-boot',
    name: 'Spring Boot',
    version: '4.2.1',
    files: [
      {
        path: 'src/main/resources/application.properties',
        source: 'spring-boot-properties.properties',
      },
      {
        path: 'src/main/java/com/example/shop/EmailConfig.java',
        source: 'spring-boot-config.java',
      },
      {
        path: 'src/main/java/com/example/shop/EmailController.java',
        source: 'spring-boot-controller.java',
      },
    ],
  },
  {
    id: 'aspnet-core',
    name: 'ASP.NET Core',
    version: '10.0',
    files: [{ path: 'Program.cs', source: 'aspnet-core-program.cs' }],
  },
  {
    id: 'axum',
    name: 'Axum',
    version: '0.8',
    files: [{ path: 'src/main.rs', source: 'axum-main.rs' }],
  },
  {
    id: 'elixir',
    name: 'Elixir',
    version: '1.20.5',
    files: [
      { path: 'send.exs', source: 'elixir-send.exs' },
      { path: 'webhook.ex', source: 'elixir-webhook.ex' },
    ],
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    version: '1.8.19',
    files: [
      { path: 'config/runtime.exs', source: 'phoenix-runtime.exs' },
      { path: 'lib/shop/email.ex', source: 'phoenix-email.ex' },
      { path: 'lib/shop_web/raw_body.ex', source: 'phoenix-raw-body.ex' },
      { path: 'lib/shop_web/endpoint.ex', source: 'phoenix-endpoint.ex' },
      { path: 'lib/shop_web/router.ex', source: 'phoenix-router.ex' },
      { path: 'lib/shop_web/controllers/email_controller.ex', source: 'phoenix-controller.ex' },
      { path: 'lib/shop/mail_adapter.ex', source: 'phoenix-swoosh.ex' },
    ],
  },
  {
    id: 'cloudflare-workers',
    name: 'Wrangler',
    version: '4.176.2',
    files: [{ path: 'src/index.ts', source: 'cloudflare-workers-index.ts' }],
  },
  {
    id: 'vercel',
    name: 'Node.js',
    version: '26.15.1',
    files: [
      { path: 'api/send.ts', source: 'vercel-send.ts' },
      { path: 'api/webhooks/email.ts', source: 'nextjs-webhook.ts' },
    ],
  },
  {
    id: 'netlify',
    name: 'Node.js',
    version: '26.15.1',
    files: [
      { path: 'netlify/functions/send.mts', source: 'netlify-send.mts' },
      { path: 'netlify/functions/email-webhook.mts', source: 'netlify-webhook.mts' },
    ],
  },
  {
    id: 'aws-lambda',
    name: 'Node.js',
    version: '26.15.1',
    files: [
      { path: 'send.mjs', source: 'aws-lambda-send.mjs' },
      { path: 'webhook.mjs', source: 'aws-lambda-webhook.mjs' },
    ],
  },
  {
    id: 'supabase',
    name: 'Deno',
    version: '2.9.9',
    files: [
      { path: 'supabase/functions/send/index.ts', source: 'supabase-send.ts' },
      { path: 'supabase/functions/email-webhook/index.ts', source: 'supabase-webhook.ts' },
      { path: 'supabase/config.toml', source: 'supabase-config.toml' },
    ],
  },
  {
    id: 'convex',
    name: 'Convex',
    version: '1.52.0',
    files: [
      { path: 'convex/convex.config.ts', source: 'convex-config.ts' },
      { path: 'convex/emails.ts', source: 'convex-emails.ts' },
      { path: 'convex/http.ts', source: 'convex-http.ts' },
    ],
  },
  {
    id: 'better-auth',
    name: 'Better Auth',
    version: '1.7.31',
    files: [{ path: 'src/auth.ts', source: 'better-auth-auth.ts' }],
  },
]
