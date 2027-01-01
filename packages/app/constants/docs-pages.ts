import { DOCS_BOUNCE_PAGES } from '@/constants/docs-bounce-pages'
import { DOCS_DNS_PAGES_CLOUDS } from '@/constants/docs-dns-pages-clouds'
import { DOCS_DNS_PAGES_REGISTRARS } from '@/constants/docs-dns-pages-registrars'
import {
  DOCS_GUIDE_ASTRO,
  DOCS_GUIDE_BUN,
  DOCS_GUIDE_DENO,
  DOCS_GUIDE_EXPRESS,
  DOCS_GUIDE_FASTIFY,
  DOCS_GUIDE_HONO,
  DOCS_GUIDE_NESTJS,
  DOCS_GUIDE_NEXTJS,
  DOCS_GUIDE_NODEJS,
  DOCS_GUIDE_NUXT,
  DOCS_GUIDE_REACT_ROUTER,
  DOCS_GUIDE_SVELTEKIT,
  DOCS_GUIDE_TANSTACK_START,
} from '@/constants/docs-guides-javascript'
import {
  DOCS_GUIDE_DOTNET,
  DOCS_GUIDE_ELIXIR,
  DOCS_GUIDE_GO,
  DOCS_GUIDE_JAVA,
  DOCS_GUIDE_PHP,
  DOCS_GUIDE_PYTHON,
  DOCS_GUIDE_RUBY,
  DOCS_GUIDE_RUST,
} from '@/constants/docs-guides-languages'
import {
  DOCS_GUIDE_ASPNET_CORE,
  DOCS_GUIDE_AXUM,
  DOCS_GUIDE_DJANGO,
  DOCS_GUIDE_FASTAPI,
  DOCS_GUIDE_FLASK,
  DOCS_GUIDE_LARAVEL,
  DOCS_GUIDE_PHOENIX,
  DOCS_GUIDE_RAILS,
  DOCS_GUIDE_SPRING_BOOT,
  DOCS_GUIDE_SYMFONY,
} from '@/constants/docs-guides-frameworks'
import {
  DOCS_GUIDE_AWS_LAMBDA,
  DOCS_GUIDE_BETTER_AUTH,
  DOCS_GUIDE_CLOUDFLARE_WORKERS,
  DOCS_GUIDE_CONVEX,
  DOCS_GUIDE_NETLIFY,
  DOCS_GUIDE_SUPABASE,
  DOCS_GUIDE_VERCEL,
} from '@/constants/docs-guides-platforms'
import { DOCS_PAGE_BOUNCES } from '@/constants/docs-pages-bounces'
import { DOCS_PAGE_BROADCASTS } from '@/constants/docs-pages-broadcasts'
import { DOCS_PAGE_DNS } from '@/constants/docs-pages-dns'
import { DOCS_PAGE_DOMAINS } from '@/constants/docs-pages-domains'
import { DOCS_PAGE_INBOXES } from '@/constants/docs-pages-inboxes'
import { DOCS_PAGE_RECEIVING } from '@/constants/docs-pages-receiving'
import { DOCS_PAGE_SENDING } from '@/constants/docs-pages-sending'
import { DOCS_PAGE_SUPPRESSIONS } from '@/constants/docs-pages-suppressions'
import { DOCS_PAGE_TEMPLATES } from '@/constants/docs-pages-templates'
import { DOCS_PAGE_WEBHOOKS } from '@/constants/docs-pages-webhooks'
import { DOCS_PAGE_API } from '@/constants/docs-pages-api'
import { DOCS_PAGE_ERRORS } from '@/constants/docs-pages-errors'
import { DOCS_PAGE_LIMITS } from '@/constants/docs-pages-limits'
import { DOCS_PAGE_MCP } from '@/constants/docs-pages-mcp'
import { DOCS_PAGE_SDK } from '@/constants/docs-pages-sdk'
import {
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_SCRIPTING,
} from '@/constants/docs-pages-cli'
import { DOCS_PAGE_AUTHENTICATION } from '@/constants/docs-pages-authentication'
import { DOCS_PAGE_START } from '@/constants/docs-pages-start'
import { DOCS_PAGE_CONNECTIONS } from '@/constants/docs-pages-connections'
import { DOCS_PAGE_AUTOMATIONS } from '@/constants/docs-pages-automations'
import { DOCS_PAGE_SANDBOX } from '@/constants/docs-pages-sandbox'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { DOCS_PAGE_ENGINE } from '@/constants/docs-pages-hosting-engine'
import { DOCS_PAGE_PLATFORM } from '@/constants/docs-pages-hosting-platform'
import { DOCS_PAGE_OPEN_EMAIL } from '@/constants/docs-pages-hosting-open-email'
import { DOCS_PAGE_CLOUDFLARE_EMAIL } from '@/constants/docs-pages-hosting-cloudflare'
import { DOCS_PAGE_AMAZON_SES } from '@/constants/docs-pages-hosting-amazon-ses'
import { DOCS_PAGE_SMTP } from '@/constants/docs-pages-hosting-smtp'
import { DOCS_PAGE_QUICKSTARTS } from '@/constants/docs-pages-quickstarts'
import { DOCS_PAGE_CUSTOMER_IO } from '@/constants/docs-pages-customer-io'
import { DOCS_PAGE_MAILCHIMP } from '@/constants/docs-pages-mailchimp'
import { DOCS_PAGE_MAILGUN } from '@/constants/docs-pages-mailgun'
import { DOCS_PAGE_MIGRATE } from '@/constants/docs-pages-migrate'
import { DOCS_PAGE_POSTMARK } from '@/constants/docs-pages-postmark'
import { DOCS_PAGE_RESEND } from '@/constants/docs-pages-resend'
import { DOCS_PAGE_SENDGRID } from '@/constants/docs-pages-sendgrid'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGES: DocsPage[] = [
  DOCS_PAGE_START,
  DOCS_PAGE_QUICKSTARTS,
  DOCS_PAGE_AUTHENTICATION,
  DOCS_PAGE_SANDBOX,
  DOCS_GUIDE_NODEJS,
  DOCS_GUIDE_BUN,
  DOCS_GUIDE_DENO,
  DOCS_GUIDE_PYTHON,
  DOCS_GUIDE_RUBY,
  DOCS_GUIDE_GO,
  DOCS_GUIDE_PHP,
  DOCS_GUIDE_JAVA,
  DOCS_GUIDE_DOTNET,
  DOCS_GUIDE_RUST,
  DOCS_GUIDE_ELIXIR,
  DOCS_GUIDE_NEXTJS,
  DOCS_GUIDE_REACT_ROUTER,
  DOCS_GUIDE_NUXT,
  DOCS_GUIDE_SVELTEKIT,
  DOCS_GUIDE_ASTRO,
  DOCS_GUIDE_TANSTACK_START,
  DOCS_GUIDE_EXPRESS,
  DOCS_GUIDE_HONO,
  DOCS_GUIDE_FASTIFY,
  DOCS_GUIDE_NESTJS,
  DOCS_GUIDE_DJANGO,
  DOCS_GUIDE_FLASK,
  DOCS_GUIDE_FASTAPI,
  DOCS_GUIDE_RAILS,
  DOCS_GUIDE_LARAVEL,
  DOCS_GUIDE_SYMFONY,
  DOCS_GUIDE_SPRING_BOOT,
  DOCS_GUIDE_ASPNET_CORE,
  DOCS_GUIDE_AXUM,
  DOCS_GUIDE_PHOENIX,
  DOCS_GUIDE_CLOUDFLARE_WORKERS,
  DOCS_GUIDE_VERCEL,
  DOCS_GUIDE_NETLIFY,
  DOCS_GUIDE_AWS_LAMBDA,
  DOCS_GUIDE_SUPABASE,
  DOCS_GUIDE_CONVEX,
  DOCS_GUIDE_BETTER_AUTH,
  DOCS_PAGE_SENDING,
  DOCS_PAGE_RECEIVING,
  DOCS_PAGE_INBOXES,
  DOCS_PAGE_DOMAINS,
  DOCS_PAGE_DNS,
  DOCS_PAGE_TEMPLATES,
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_AUTOMATIONS,
  DOCS_PAGE_SUPPRESSIONS,
  DOCS_PAGE_BOUNCES,
  ...DOCS_DNS_PAGES_REGISTRARS,
  ...DOCS_DNS_PAGES_CLOUDS,
  ...DOCS_BOUNCE_PAGES,
  DOCS_PAGE_WEBHOOKS,
  DOCS_PAGE_CONNECTIONS,
  DOCS_PAGE_MIGRATE,
  DOCS_PAGE_RESEND,
  DOCS_PAGE_SENDGRID,
  DOCS_PAGE_MAILGUN,
  DOCS_PAGE_POSTMARK,
  DOCS_PAGE_MAILCHIMP,
  DOCS_PAGE_CUSTOMER_IO,
  DOCS_PAGE_HOSTING,
  DOCS_PAGE_ENGINE,
  DOCS_PAGE_PLATFORM,
  DOCS_PAGE_OPEN_EMAIL,
  DOCS_PAGE_CLOUDFLARE_EMAIL,
  DOCS_PAGE_AMAZON_SES,
  DOCS_PAGE_SMTP,
  DOCS_PAGE_SDK,
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_SCRIPTING,
  DOCS_PAGE_MCP,
  DOCS_PAGE_API,
  DOCS_PAGE_ERRORS,
  DOCS_PAGE_LIMITS,
]
