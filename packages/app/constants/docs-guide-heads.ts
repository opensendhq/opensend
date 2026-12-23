import { DOCS_VIEWS } from '@/constants/docs-views'
import type { DocsGuideGroup, DocsGuideHead, DocsGuideHeads } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'

export const DOCS_GUIDE_HEADS: DocsGuideHeads = {
  NODEJS: {
    slug: 'nodejs',
    label: 'Node.js',
    mark: 'node',
    title: 'Send email with Node.js',
    lede: 'Send from a script or a server in JavaScript or TypeScript, and check the webhooks that come back, with one package and no dependencies.',
    meta: {
      description:
        'Send email from Node.js with a typed SDK that has no dependencies. Install it, send your first email from a script and check signed webhooks.',
    },
  },
  BUN: {
    slug: 'bun',
    label: 'Bun',
    mark: 'bun',
    title: 'Send email with Bun',
    lede: 'One file with `Bun.serve` sends an email and answers a signed webhook. Bun reads your key from `.env` by itself.',
    meta: {
      description:
        'Send email from Bun with one file: a route that sends, a route that checks signed webhooks, and a key that Bun reads from .env by itself.',
    },
  },
  DENO: {
    slug: 'deno',
    label: 'Deno',
    mark: 'deno',
    title: 'Send email with Deno',
    lede: 'The SDK comes from npm and runs in Deno as it is, with permission to read two variables and to call one address.',
    meta: {
      description:
        'Send email from Deno with the npm package of the SDK. One file sends an email and checks signed webhooks, with only the permissions it needs.',
    },
  },
  PYTHON: {
    slug: 'python',
    label: 'Python',
    mark: 'python',
    title: 'Send email with Python',
    lede: 'A typed client with nothing outside the standard library: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from Python with a typed SDK that has no dependencies. Install it, send your first email, handle errors and check signed webhooks.',
    },
  },
  RUBY: {
    slug: 'ruby',
    label: 'Ruby',
    mark: 'ruby',
    title: 'Send email with Ruby',
    lede: 'A gem with nothing outside the standard library: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from Ruby with a gem that has no dependencies. Install it, send your first email, handle errors and check signed webhooks.',
    },
  },
  GO: {
    slug: 'go',
    label: 'Go',
    mark: 'go',
    title: 'Send email with Go',
    lede: 'A module with typed inputs and answers and nothing outside the standard library: send an email, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from Go with a module that needs only the standard library. Install it, send your first email, handle errors and check webhooks.',
    },
  },
  PHP: {
    slug: 'php',
    label: 'PHP',
    mark: 'php',
    title: 'Send email with PHP',
    lede: 'A Composer package that needs no other package: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from PHP with a Composer package that needs no other package. Send your first email, handle errors and check signed webhooks.',
    },
  },
  JAVA: {
    slug: 'java',
    label: 'Java',
    mark: 'java',
    title: 'Send email with Java',
    lede: 'A client on the HTTP client of the JDK, with no dependency: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from Java with an SDK that has no dependency and works with Maven and Gradle. Send your first email and check signed webhooks.',
    },
  },
  DOTNET: {
    slug: 'dotnet',
    label: '.NET',
    mark: 'dotnet',
    title: 'Send email with .NET',
    lede: 'An async client for C# with no dependency: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from C# and .NET with an async SDK that has no dependency. Add it from NuGet, send your first email and check signed webhooks.',
    },
  },
  RUST: {
    slug: 'rust',
    label: 'Rust',
    mark: 'rust',
    title: 'Send email with Rust',
    lede: 'A crate whose calls block, so it needs no async runtime: send an email, walk through lists, handle errors and check webhooks.',
    meta: {
      description:
        'Send email from Rust with a crate that needs no async runtime. Add it with Cargo, send your first email, handle errors and check webhooks.',
    },
  },
  ELIXIR: {
    slug: 'elixir',
    label: 'Elixir',
    mark: 'elixir',
    title: 'Send email with Elixir',
    lede: 'There is no package to install. One request with Req sends an email, and a small module of your own checks a webhook.',
    meta: {
      description:
        'Send email from Elixir with one HTTP request through Req, no package needed. Send your first email from a script and check signed webhooks.',
    },
  },
  NEXTJS: {
    slug: 'nextjs',
    label: 'Next.js',
    mark: 'nextjs',
    title: 'Send email with Next.js',
    lede: 'Send from a route handler or a server action, keep the key on the server, and check webhooks in a second route.',
    meta: {
      description:
        'Send email from Next.js with a route handler or a server action. Keep the API key on the server and check signed webhooks in the App Router.',
    },
  },
  REACT_ROUTER: {
    slug: 'react-router',
    label: 'React Router',
    mark: 'react-router',
    title: 'Send email with React Router',
    lede: 'Send from an action in framework mode, which is where Remix went, and check webhooks in a resource route.',
    meta: {
      description:
        'Send email from React Router, the framework Remix became. Send from an action, keep the key on the server and check signed webhooks.',
    },
  },
  NUXT: {
    slug: 'nuxt',
    label: 'Nuxt',
    mark: 'nuxt',
    title: 'Send email with Nuxt',
    lede: 'Send from a server route, keep the key in the private runtime config, and check webhooks in a second route.',
    meta: {
      description:
        'Send email from Nuxt with a server route. Keep the API key in the private runtime config and check signed webhooks before you trust them.',
    },
  },
  SVELTEKIT: {
    slug: 'sveltekit',
    label: 'SvelteKit',
    mark: 'sveltekit',
    title: 'Send email with SvelteKit',
    lede: 'Send from a `+server.ts` route, read the key from the private environment, and check webhooks in a second route.',
    meta: {
      description:
        'Send email from SvelteKit with a server route. Read the API key from the private environment and check signed webhooks before you trust them.',
    },
  },
  ASTRO: {
    slug: 'astro',
    label: 'Astro',
    mark: 'astro',
    title: 'Send email with Astro',
    lede: 'Send from an endpoint that renders on demand, read the key as a secret, and check webhooks in a second endpoint.',
    meta: {
      description:
        'Send email from Astro with an endpoint that renders on demand. Read the API key as a secret and check signed webhooks before you trust them.',
    },
  },
  TANSTACK_START: {
    slug: 'tanstack-start',
    label: 'TanStack Start',
    mark: 'tanstack-start',
    title: 'Send email with TanStack Start',
    lede: 'Send from a server route, keep the key on the server, and check webhooks in a second route.',
    meta: {
      description:
        'Send email from TanStack Start with a server route. Keep the API key on the server and check signed webhooks before you trust them.',
    },
  },
  EXPRESS: {
    slug: 'express',
    label: 'Express',
    mark: 'express',
    title: 'Send email with Express',
    lede: 'Send from a route, and give the webhook route the raw body before `express.json` parses it.',
    meta: {
      description:
        'Send email from Express with one route, and check signed webhooks in another that reads the raw body before express.json parses it.',
    },
  },
  HONO: {
    slug: 'hono',
    label: 'Hono',
    mark: 'hono',
    title: 'Send email with Hono',
    lede: 'One app that sends an email and checks a webhook, on Node.js, Bun, Deno or Cloudflare Workers.',
    meta: {
      description:
        'Send email from Hono on Node.js, Bun, Deno or Cloudflare Workers. One small app sends an email and checks signed webhooks on all of them.',
    },
  },
  FASTIFY: {
    slug: 'fastify',
    label: 'Fastify',
    mark: 'fastify',
    title: 'Send email with Fastify',
    lede: 'Send from a route, and check webhooks in a plugin that keeps the body as text.',
    meta: {
      description:
        'Send email from Fastify with one route, and check signed webhooks in a plugin of its own that keeps the body as the text that was signed.',
    },
  },
  NESTJS: {
    slug: 'nestjs',
    label: 'NestJS',
    mark: 'nestjs',
    title: 'Send email with NestJS',
    lede: 'Give the client to your controllers by injection, send from one route and check webhooks in another.',
    meta: {
      description:
        'Send email from NestJS with a client your controllers get by injection. Turn on the raw body and check signed webhooks in one route.',
    },
  },
  DJANGO: {
    slug: 'django',
    label: 'Django',
    mark: 'django',
    title: 'Send email with Django',
    lede: 'Send from a view, or put the API behind `send_mail` with a small email backend of your own.',
    meta: {
      description:
        'Send email from Django with the Python SDK, or through send_mail with a small email backend. Check signed webhooks in a view of their own.',
    },
  },
  FLASK: {
    slug: 'flask',
    label: 'Flask',
    mark: 'flask',
    title: 'Send email with Flask',
    lede: 'One file with a route that sends an email and a route that checks a signed webhook.',
    meta: {
      description:
        'Send email from Flask with the Python SDK. One file holds a route that sends an email and a route that checks signed webhooks.',
    },
  },
  FASTAPI: {
    slug: 'fastapi',
    label: 'FastAPI',
    mark: 'fastapi',
    title: 'Send email with FastAPI',
    lede: 'Send from a plain `def` route, which FastAPI runs in a thread, and check webhooks in an async one.',
    meta: {
      description:
        'Send email from FastAPI with the Python SDK. Send from a route that never blocks the event loop and check signed webhooks in another.',
    },
  },
  RAILS: {
    slug: 'rails',
    label: 'Ruby on Rails',
    mark: 'rails',
    title: 'Send email with Ruby on Rails',
    lede: 'Send from a controller, or put the API behind Action Mailer with a small delivery method.',
    meta: {
      description:
        'Send email from Ruby on Rails with the Ruby gem, or through Action Mailer with a small delivery method. Check signed webhooks in a controller.',
    },
  },
  LARAVEL: {
    slug: 'laravel',
    label: 'Laravel',
    mark: 'laravel',
    title: 'Send email with Laravel',
    lede: 'A package that sends your mailables and notifications through the API, with a facade for every other call and webhooks as events.',
    meta: {
      description:
        'Send your Laravel mailables and notifications through the API with one package. It adds a mailer, a facade and an event for every webhook.',
    },
  },
  SYMFONY: {
    slug: 'symfony',
    label: 'Symfony',
    mark: 'symfony',
    title: 'Send email with Symfony',
    lede: 'Register the client as a service, get it by type in a controller, and check webhooks in a second route.',
    meta: {
      description:
        'Send email from Symfony with the PHP SDK as a service your controllers get by type. Check signed webhooks in a second route.',
    },
  },
  SPRING_BOOT: {
    slug: 'spring-boot',
    label: 'Spring Boot',
    mark: 'spring-boot',
    title: 'Send email with Spring Boot',
    lede: 'Make the client a bean, send from a controller, and check webhooks against the bytes that arrived.',
    meta: {
      description:
        'Send email from Spring Boot with the Java SDK as a bean. Send from a controller and check signed webhooks against the bytes that arrived.',
    },
  },
  ASPNET_CORE: {
    slug: 'aspnet-core',
    label: 'ASP.NET Core',
    mark: 'dotnet',
    title: 'Send email with ASP.NET Core',
    lede: 'Register the client once, send from a minimal API endpoint, and check webhooks in another.',
    meta: {
      description:
        'Send email from ASP.NET Core with the .NET SDK. Register the client once, send from a minimal API endpoint and check signed webhooks.',
    },
  },
  AXUM: {
    slug: 'axum',
    label: 'Axum',
    mark: 'rust',
    title: 'Send email with Axum',
    lede: 'Keep the client in the state of the router, send without blocking the runtime, and check webhooks from the raw bytes.',
    meta: {
      description:
        'Send email from Axum with the Rust crate. Keep the client in the router state, send without blocking the runtime and check signed webhooks.',
    },
  },
  PHOENIX: {
    slug: 'phoenix',
    label: 'Phoenix',
    mark: 'phoenix',
    title: 'Send email with Phoenix',
    lede: 'A small module sends with Req and checks webhooks, and an adapter puts it behind Swoosh and your mailer.',
    meta: {
      description:
        'Send email from Phoenix with one small module on Req, or through Swoosh and your mailer. Keep the raw body and check signed webhooks.',
    },
  },
  CLOUDFLARE_WORKERS: {
    slug: 'cloudflare-workers',
    label: 'Cloudflare Workers',
    mark: 'cloudflare-workers',
    title: 'Send email from Cloudflare Workers',
    lede: 'One Worker sends an email and checks a webhook, with the key kept as a secret.',
    meta: {
      description:
        'Send email from a Cloudflare Worker with the SDK and one HTTP request. Keep the key as a secret and check signed webhooks in the same Worker.',
    },
  },
  VERCEL: {
    slug: 'vercel',
    label: 'Vercel',
    mark: 'vercel',
    title: 'Send email from Vercel Functions',
    lede: 'Two files under `api` send an email and check a webhook, in a project of any framework or none.',
    meta: {
      description:
        'Send email from Vercel Functions in a project of any framework. One function sends an email and another checks signed webhooks.',
    },
  },
  NETLIFY: {
    slug: 'netlify',
    label: 'Netlify',
    mark: 'netlify',
    title: 'Send email from Netlify Functions',
    lede: 'Two functions send an email and check a webhook, each with a path of its own.',
    meta: {
      description:
        'Send email from Netlify Functions. One function sends an email and another checks signed webhooks, each at a path you choose.',
    },
  },
  AWS_LAMBDA: {
    slug: 'aws-lambda',
    label: 'AWS Lambda',
    mark: 'aws-lambda',
    title: 'Send email from AWS Lambda',
    lede: 'One function sends an email and another checks a webhook behind a function URL or an API Gateway.',
    meta: {
      description:
        'Send email from AWS Lambda with a small Node.js function, and check signed webhooks in another behind a function URL or API Gateway.',
    },
  },
  SUPABASE: {
    slug: 'supabase',
    label: 'Supabase',
    mark: 'supabase',
    title: 'Send email from Supabase Edge Functions',
    lede: 'One edge function sends an email and another checks a webhook, with the key kept in the secrets of the project.',
    meta: {
      description:
        'Send email from a Supabase Edge Function and check signed webhooks in another. Keep the key in the secrets of the project.',
    },
  },
  CONVEX: {
    slug: 'convex',
    label: 'Convex',
    mark: 'convex',
    title: 'Send email with Convex',
    lede: 'Send from an internal action, schedule it from a mutation, and check webhooks in an HTTP action.',
    meta: {
      description:
        'Send email from Convex with an internal action, schedule it from a mutation and check signed webhooks in an HTTP action.',
    },
  },
  BETTER_AUTH: {
    slug: 'better-auth',
    label: 'Better Auth',
    mark: 'better-auth',
    title: 'Send sign-in emails with Better Auth',
    lede: 'Send the emails that confirm an address and reset a password, without telling a stranger who has an account.',
    meta: {
      description:
        'Send the verification and password reset emails of Better Auth through the API, without a delay that tells a stranger who has an account.',
    },
  },
}

export const DOCS_LANGUAGE_GUIDES: DocsGuideHead[] = [
  DOCS_GUIDE_HEADS.NODEJS,
  DOCS_GUIDE_HEADS.BUN,
  DOCS_GUIDE_HEADS.DENO,
  DOCS_GUIDE_HEADS.PYTHON,
  DOCS_GUIDE_HEADS.RUBY,
  DOCS_GUIDE_HEADS.GO,
  DOCS_GUIDE_HEADS.PHP,
  DOCS_GUIDE_HEADS.JAVA,
  DOCS_GUIDE_HEADS.DOTNET,
  DOCS_GUIDE_HEADS.RUST,
  DOCS_GUIDE_HEADS.ELIXIR,
]

export const DOCS_FRAMEWORK_GUIDES: DocsGuideHead[] = [
  DOCS_GUIDE_HEADS.NEXTJS,
  DOCS_GUIDE_HEADS.REACT_ROUTER,
  DOCS_GUIDE_HEADS.NUXT,
  DOCS_GUIDE_HEADS.SVELTEKIT,
  DOCS_GUIDE_HEADS.ASTRO,
  DOCS_GUIDE_HEADS.TANSTACK_START,
  DOCS_GUIDE_HEADS.EXPRESS,
  DOCS_GUIDE_HEADS.HONO,
  DOCS_GUIDE_HEADS.FASTIFY,
  DOCS_GUIDE_HEADS.NESTJS,
  DOCS_GUIDE_HEADS.DJANGO,
  DOCS_GUIDE_HEADS.FLASK,
  DOCS_GUIDE_HEADS.FASTAPI,
  DOCS_GUIDE_HEADS.RAILS,
  DOCS_GUIDE_HEADS.LARAVEL,
  DOCS_GUIDE_HEADS.SYMFONY,
  DOCS_GUIDE_HEADS.SPRING_BOOT,
  DOCS_GUIDE_HEADS.ASPNET_CORE,
  DOCS_GUIDE_HEADS.AXUM,
  DOCS_GUIDE_HEADS.PHOENIX,
]

export const DOCS_PLATFORM_GUIDES: DocsGuideHead[] = [
  DOCS_GUIDE_HEADS.CLOUDFLARE_WORKERS,
  DOCS_GUIDE_HEADS.VERCEL,
  DOCS_GUIDE_HEADS.NETLIFY,
  DOCS_GUIDE_HEADS.AWS_LAMBDA,
  DOCS_GUIDE_HEADS.SUPABASE,
  DOCS_GUIDE_HEADS.CONVEX,
  DOCS_GUIDE_HEADS.BETTER_AUTH,
]

export const DOCS_GUIDE_GROUPS: DocsGuideGroup[] = [
  { id: DOCS_VIEWS.LANGUAGES, label: () => m['docs.nav.languages'](), heads: DOCS_LANGUAGE_GUIDES },
  { id: DOCS_VIEWS.FRAMEWORKS, label: () => m['docs.nav.frameworks'](), heads: DOCS_FRAMEWORK_GUIDES },
  { id: DOCS_VIEWS.PLATFORMS, label: () => m['docs.nav.platforms'](), heads: DOCS_PLATFORM_GUIDES },
]

export const DOCS_GUIDE_PAGES: DocsGuideHead[] = DOCS_GUIDE_GROUPS.flatMap((group) => group.heads)
