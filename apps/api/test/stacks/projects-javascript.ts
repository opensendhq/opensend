import { expect } from 'bun:test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { both, emailCount, newestEmail, SUBJECT, verifies } from '#api-test/stacks/checks'
import type { StackProject, StackRun } from '#api-test/stacks/types'

const SDK = '1.6.0'
const TYPESCRIPT = '6.0.3'
const REACT = '19.3.1'
const VITE = '8.4.5'
const NODE_TYPES = '24.19.5'
const REACT_TYPES = '19.3.3'

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`

const manifest = (
  dependencies: Record<string, string>,
  devDependencies: Record<string, string> = {},
): string =>
  json({
    name: 'shop',
    private: true,
    type: 'module',
    dependencies: { '@open-send/sdk': SDK, ...dependencies },
    devDependencies,
  })

const strict = (more: Record<string, unknown> = {}, include = ['src', 'app']): string =>
  json({
    compilerOptions: {
      target: 'ES2023',
      module: 'ESNext',
      moduleResolution: 'bundler',
      lib: ['ES2023', 'DOM', 'DOM.Iterable'],
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      isolatedModules: true,
      jsx: 'react-jsx',
      types: ['node'],
      ...more,
    },
    include,
  })

const NPM = [['npm', 'install', '--no-audit', '--no-fund', '--loglevel=error']]

const keys = (run: StackRun): Record<string, string> => ({
  '.env': `OPENSEND_API_KEY=${run.key}\nWEBHOOK_SECRET=${run.secret}\n`,
})

const plain = (run: StackRun): Record<string, string> => ({
  OPENSEND_API_KEY: run.key,
  WEBHOOK_SECRET: run.secret,
})

const convexHome = (run: StackRun): Record<string, string> => ({
  HOME: join(run.folder, 'home'),
  CONVEX_AGENT_MODE: 'anonymous',
})

const typed = async (run: StackRun, project = 'tsconfig.json'): Promise<void> => {
  await run.shell(['npx', 'tsc', '--noEmit', '-p', project])
}

const servesHandlers = `import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'

const routes = {
  '/api/send': await import(process.env.SEND),
  '/api/webhooks/email': await import(process.env.HOOK),
}

createServer(async (request, response) => {
  const route = routes[request.url]
  if (!route) return response.writeHead(404).end()
  const body = await text(request)
  const call = route.POST ?? route.default
  const answer = await call(
    new Request(\`http://localhost\${request.url}\`, { method: 'POST', headers: request.headers, body: body || undefined }),
  )
  response.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text())
}).listen(Number(process.env.PORT))
`

const servesFetch = `import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'
import app from './dist/server/server.js'

createServer(async (request, response) => {
  const body = await text(request)
  const answer = await app.fetch(
    new Request(\`http://localhost\${request.url}\`, { method: request.method, headers: request.headers, body: body || undefined }),
  )
  response.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text())
}).listen(Number(process.env.PORT))
`

const invokesLambda = `import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'
import { handler as send } from './send.mjs'
import { handler as hook } from './webhook.mjs'

createServer(async (request, response) => {
  const body = await text(request)
  if (request.url === '/api/send') {
    return response.end(JSON.stringify(await send()))
  }
  if (request.url !== '/api/webhooks/email' && request.url !== '/base64') return response.writeHead(404).end()
  const packed = request.url === '/base64'
  const answer = await hook({
    version: '2.0',
    headers: request.headers,
    isBase64Encoded: packed,
    body: packed ? Buffer.from(body).toString('base64') : body,
  })
  response.writeHead(answer.statusCode).end(answer.body)
}).listen(Number(process.env.PORT))
`

const submitsForm = async (run: StackRun): Promise<void> => {
  const before = await emailCount(run)
  const page = await (await fetch(`http://127.0.0.1:${run.port}/`)).text()
  const form = new FormData()
  for (const [, field = ''] of page.matchAll(/<input ([^>]*type="hidden"[^>]*)>/g)) {
    const name = /name="([^"]*)"/.exec(field)?.[1]
    const value = /value="([^"]*)"/.exec(field)?.[1] ?? ''
    if (name) form.append(name, value.replaceAll('&quot;', '"').replaceAll('&amp;', '&'))
  }
  form.append('email', 'grace@example.com')
  form.append('question', 'Do you ship on Mondays?')
  const answer = await fetch(`http://127.0.0.1:${run.port}/`, { method: 'POST', body: form })
  expect(await answer.text()).toContain('Thanks. We will write back.')
  expect(await emailCount(run)).toBe(before + 1)
  expect((await newestEmail(run)).subject).toBe('A question from the site')
}

export const JAVASCRIPT_PROJECTS: Record<string, StackProject> = {
  nodejs: {
    tools: ['node', 'npm'],
    scaffold: { 'package.json': manifest({}) },
    install: NPM,
    keys,
    start: () => ['node', '--env-file=.env', 'server.mjs'],
    check: async (run) => {
      const before = await emailCount(run)
      expect(await run.shell(['node', '--env-file=.env', 'send.mjs'])).toMatch(/^em_\d+ queued\n$/)
      expect(await emailCount(run)).toBe(before + 1)
      expect((await newestEmail(run)).subject).toBe(SUBJECT)
      await verifies(run)
    },
  },
  bun: {
    tools: ['bun'],
    scaffold: { 'package.json': manifest({}, { '@types/bun': '1.4.5', typescript: TYPESCRIPT }), 'tsconfig.json': strict({ types: ['bun'] }, ['server.ts']) },
    install: [['bun', 'install']],
    keys,
    start: () => ['bun', 'server.ts'],
    check: async (run) => {
      await both(run)
      await run.shell(['bunx', 'tsc', '--noEmit'])
    },
  },
  deno: {
    tools: ['deno'],
    scaffold: {},
    install: [['deno', 'add', `npm:@open-send/sdk@${SDK}`]],
    keys,
    start: () => ['deno', 'run', '--env-file', '--allow-env', '--allow-net', 'main.ts'],
    env: (run) => ({ DENO_SERVE_ADDRESS: `tcp:127.0.0.1:${run.port}` }),
    check: async (run) => {
      await both(run)
      await run.shell(['deno', 'check', 'main.ts'])
    },
  },
  nextjs: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest(
        { next: '16.5.3', react: REACT, 'react-dom': REACT },
        { typescript: TYPESCRIPT, '@types/node': NODE_TYPES, '@types/react': REACT_TYPES },
      ),
      'tsconfig.json': strict({ allowJs: true, resolveJsonModule: true, incremental: true, jsx: 'react-jsx', plugins: [{ name: 'next' }] }, ['next-env.d.ts', 'app']),
      'next-env.d.ts': '/// <reference types="next" />\n',
      'app/layout.tsx': `import type { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
`,
      'app/page.tsx': `import { QuestionForm } from './question-form'

export default function Page() {
  return <QuestionForm />
}
`,
    },
    install: NPM,
    keys: (run) => ({ '.env.local': keys(run)['.env'] ?? '' }),
    start: (run) => ['npx', 'next', 'dev', '-H', '127.0.0.1', '-p', String(run.port)],
    check: async (run) => {
      await both(run)
      await submitsForm(run)
      await typed(run)
    },
    built: {
      commands: [['npx', 'next', 'build']],
      start: (run) => ['npx', 'next', 'start', '-H', '127.0.0.1', '-p', String(run.port)],
      env: plain,
      check: async (run) => {
        await both(run)
        await submitsForm(run)
      },
    },
  },
  'react-router': {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest(
        {
          'react-router': '8.5.5',
          '@react-router/node': '8.5.5',
          '@react-router/serve': '8.5.5',
          isbot: '^5',
          react: REACT,
          'react-dom': REACT,
        },
        { '@react-router/dev': '8.5.5', vite: VITE, typescript: TYPESCRIPT, '@types/node': NODE_TYPES, '@types/react': REACT_TYPES },
      ),
      'tsconfig.json': strict(),
      'vite.config.ts': `import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [reactRouter()] })
`,
      'app/root.tsx': `import { Outlet, Scripts } from 'react-router'

export default function Root() {
  return (
    <html lang="en">
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  )
}
`,
      'app/routes/home.tsx': `export default function Home() {
  return <p>Hello</p>
}
`,
    },
    install: NPM,
    keys,
    start: (run) => ['npx', 'react-router', 'dev', '--host', '127.0.0.1', '--port', String(run.port), '--strictPort'],
    check: async (run) => {
      await both(run)
      await typed(run)
    },
    built: {
      commands: [['npx', 'react-router', 'build']],
      start: () => ['npx', 'react-router-serve', './build/server/index.js'],
      env: plain,
      check: both,
    },
  },
  nuxt: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({ nuxt: '4.7.1' }, { typescript: TYPESCRIPT }),
      'app/app.vue': '<template><p>Hello</p></template>\n',
    },
    install: NPM,
    keys: (run) => ({ '.env': `NUXT_OPENSEND_API_KEY=${run.key}\nNUXT_WEBHOOK_SECRET=${run.secret}\n` }),
    start: (run) => ['npx', 'nuxt', 'dev', '--host', '127.0.0.1', '--port', String(run.port), '--no-fork'],
    check: both,
    built: {
      commands: [['npx', 'nuxt', 'build']],
      start: () => ['node', '.output/server/index.mjs'],
      env: (run) => ({ NUXT_OPENSEND_API_KEY: run.key, NUXT_WEBHOOK_SECRET: run.secret }),
      check: both,
    },
  },
  sveltekit: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest(
        {},
        {
          '@sveltejs/kit': '3.6.0',
          '@sveltejs/adapter-node': '6.0.8',
          '@sveltejs/vite-plugin-svelte': 'latest',
          svelte: '5.63.0',
          vite: VITE,
          typescript: TYPESCRIPT,
          '@types/node': NODE_TYPES,
        },
      ),
      'vite.config.ts': `import adapter from '@sveltejs/adapter-node'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [sveltekit({ adapter: adapter() })] })
`,
      'tsconfig.json': json({ extends: '$app/tsconfig', compilerOptions: { strict: true, types: ['$app/types', 'node'] }, include: ['src'] }),
      'src/app.html': '<!doctype html><html lang="en"><head>%sveltekit.head%</head><body><div>%sveltekit.body%</div></body></html>\n',
      'src/routes/+page.svelte': '<p>Hello</p>\n',
    },
    install: NPM,
    keys,
    start: (run) => ['npx', 'vite', 'dev', '--host', '127.0.0.1', '--port', String(run.port), '--strictPort'],
    check: async (run) => {
      await both(run)
      await run.shell(['npx', 'svelte-kit', 'sync'])
      await typed(run)
    },
    built: {
      commands: [['npx', 'vite', 'build']],
      asked: true,
      start: () => ['node', 'build'],
      env: plain,
      check: both,
    },
  },
  astro: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({ astro: '7.5.3', '@astrojs/node': '11.2.2' }, { typescript: TYPESCRIPT, '@types/node': NODE_TYPES }),
      'astro.config.mjs': `import node from '@astrojs/node'
import { defineConfig } from 'astro/config'

export default defineConfig({ adapter: node({ mode: 'standalone' }) })
`,
      'tsconfig.json': json({ extends: 'astro/tsconfigs/strict', include: ['.astro/types.d.ts', 'src'] }),
      'src/pages/index.astro': '<p>Hello</p>\n',
    },
    install: NPM,
    keys,
    start: (run) => ['npx', 'astro', 'dev', '--ignore-lock', '--host', '127.0.0.1', '--port', String(run.port)],
    check: async (run) => {
      await both(run)
      await typed(run)
    },
    built: {
      commands: [['npx', 'astro', 'build']],
      start: () => ['node', './dist/server/entry.mjs'],
      env: (run) => ({ ...plain(run), HOST: '127.0.0.1' }),
      check: both,
    },
  },
  'tanstack-start': {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest(
        { '@tanstack/react-start': '1.170.1', '@tanstack/react-router': 'latest', react: REACT, 'react-dom': REACT },
        { '@vitejs/plugin-react': 'latest', vite: VITE, typescript: TYPESCRIPT, '@types/node': NODE_TYPES, '@types/react': REACT_TYPES, '@types/react-dom': '^19' },
      ),
      'tsconfig.json': strict(),
      'vite.config.ts': `import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [tanstackStart(), react()] })
`,
      'src/router.tsx': `import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({ routeTree })
}
`,
      'src/routes/__root.tsx': `import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
})
`,
      'harness.mjs': servesFetch,
      'src/routes/index.tsx': `import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: () => <p>Hello</p> })
`,
    },
    install: NPM,
    keys,
    start: (run) => ['npx', 'vite', 'dev', '--host', '127.0.0.1', '--port', String(run.port), '--strictPort'],
    check: async (run) => {
      await both(run)
      await typed(run)
    },
    built: {
      commands: [['npx', 'vite', 'build']],
      start: () => ['node', 'harness.mjs'],
      env: plain,
      check: both,
    },
  },
  express: {
    tools: ['node', 'npm'],
    scaffold: { 'package.json': manifest({ express: '5.3.0' }) },
    install: NPM,
    keys,
    start: () => ['node', '--env-file=.env', 'server.mjs'],
    check: both,
  },
  hono: {
    tools: ['node', 'npm', 'bun'],
    scaffold: {
      'package.json': manifest({ hono: '5.0.4' }, { wrangler: '4.176.2', typescript: TYPESCRIPT, '@types/node': NODE_TYPES }),
      'tsconfig.json': strict(),
      'wrangler.jsonc': json({ name: 'shop', main: 'src/index.ts', compatibility_date: '2026-12-01' }),
    },
    install: NPM,
    keys,
    start: () => ['bun', 'src/index.ts'],
    check: async (run) => {
      await both(run)
      await typed(run)
    },
  },
  fastify: {
    tools: ['node', 'npm'],
    scaffold: { 'package.json': manifest({ fastify: '5.12.10' }) },
    install: NPM,
    keys,
    start: () => ['node', '--env-file=.env', 'server.mjs'],
    check: both,
  },
  nestjs: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest(
        {
          '@nestjs/common': '12.7.4',
          '@nestjs/core': '12.7.4',
          '@nestjs/platform-express': '12.7.4',
          'reflect-metadata': '^0.2',
          rxjs: '^7',
        },
        { typescript: TYPESCRIPT, '@types/node': NODE_TYPES, '@types/express': '^5' },
      ),
      'tsconfig.json': json({
        compilerOptions: {
          target: 'ES2023',
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          strict: true,
          skipLibCheck: true,
          experimentalDecorators: true,
          emitDecoratorMetadata: true,
          types: ['node'],
          rootDir: 'src',
          outDir: 'dist',
        },
        include: ['src'],
      }),
    },
    install: NPM,
    keys,
    prepare: async (run) => {
      await run.shell(['npx', 'tsc', '-p', 'tsconfig.json'])
    },
    start: () => ['node', '--env-file=.env', 'dist/main.js'],
    check: both,
  },
  'cloudflare-workers': {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({}, { wrangler: '4.176.2', typescript: TYPESCRIPT, '@cloudflare/workers-types': 'latest' }),
      'tsconfig.json': strict({ types: ['@cloudflare/workers-types'], lib: ['ES2023'] }, ['src']),
      'wrangler.jsonc': json({ name: 'shop', main: 'src/index.ts', compatibility_date: '2026-12-01' }),
    },
    install: NPM,
    keys: (run) => ({ '.dev.vars': `${keys(run)['.env']}OPENSEND_API_URL=${run.api}\n` }),
    rewrite: (_, code, run) =>
      code.replace('new OpenSend(env.OPENSEND_API_KEY)', `new OpenSend(env.OPENSEND_API_KEY, { baseUrl: '${run.api}' })`),
    start: (run) => ['npx', 'wrangler', 'dev', '--ip', '127.0.0.1', '--port', String(run.port), '--inspector-port', '0'],
    check: async (run) => {
      await both(run)
      await typed(run)
    },
  },
  vercel: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({}, { typescript: TYPESCRIPT, '@types/node': NODE_TYPES }),
      'tsconfig.json': strict({}, ['api']),
      'harness.mjs': servesHandlers,
    },
    install: NPM,
    start: () => ['node', 'harness.mjs'],
    env: (run) => ({
      OPENSEND_API_KEY: run.key,
      WEBHOOK_SECRET: run.secret,
      SEND: './api/send.ts',
      HOOK: './api/webhooks/email.ts',
    }),
    check: async (run) => {
      await both(run)
      await typed(run)
    },
  },
  netlify: {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({ '@netlify/functions': '7.1.1' }, { typescript: TYPESCRIPT, '@types/node': NODE_TYPES }),
      'tsconfig.json': strict({}, ['netlify/functions/*.mts']),
      'harness.mjs': servesHandlers,
    },
    install: NPM,
    start: () => ['node', 'harness.mjs'],
    env: (run) => ({
      OPENSEND_API_KEY: run.key,
      WEBHOOK_SECRET: run.secret,
      SEND: './netlify/functions/send.mts',
      HOOK: './netlify/functions/email-webhook.mts',
    }),
    check: async (run) => {
      await both(run)
      await typed(run)
    },
  },
  'aws-lambda': {
    tools: ['node', 'npm'],
    scaffold: { 'package.json': manifest({}), 'harness.mjs': invokesLambda },
    install: NPM,
    start: () => ['node', 'harness.mjs'],
    env: (run) => ({ OPENSEND_API_KEY: run.key, WEBHOOK_SECRET: run.secret }),
    check: async (run) => {
      await both(run)
      await verifies(run, '/base64')
    },
  },
  supabase: {
    tools: ['deno'],
    scaffold: {
      'both.ts': `const folder = new URL('./supabase/functions/', import.meta.url)
const handlers: Record<string, (request: Request) => Response | Promise<Response>> = {}
const serve = Deno.serve
for (const [path, name] of [['/api/send', 'send'], ['/api/webhooks/email', 'email-webhook']]) {
  Object.assign(Deno, { serve: (handler: (request: Request) => Response) => { handlers[path] = handler } })
  await import(new URL(\`\${name}/index.ts\`, folder).href)
}
serve((request) => handlers[new URL(request.url).pathname]?.(request) ?? new Response('', { status: 404 }))
`,
    },
    start: () => ['deno', 'run', '-A', 'both.ts'],
    env: (run) => ({
      OPENSEND_API_KEY: run.key,
      WEBHOOK_SECRET: run.secret,
      DENO_SERVE_ADDRESS: `tcp:127.0.0.1:${run.port}`,
    }),
    check: async (run) => {
      await both(run)
      await run.shell(['deno', 'check', 'supabase/functions/send/index.ts', 'supabase/functions/email-webhook/index.ts'])
    },
  },
  convex: {
    tools: ['node', 'npm'],
    scaffold: { 'package.json': manifest({ convex: '1.52.0' }, { typescript: TYPESCRIPT }) },
    install: NPM,
    prepare: async (run) => {
      mkdirSync(join(run.folder, 'home'), { recursive: true })
      const values = [`OPENSEND_API_KEY=${run.key}`, `WEBHOOK_SECRET=${run.secret}`, `OPENSEND_API_URL=${run.api}`]
      writeFileSync(join(run.folder, 'values.env'), `${values.join('\n')}\n`)
      await run.shell(['npx', 'convex', 'env', 'set', '--force', '--from-file', 'values.env'], convexHome(run))
    },
    start: () => ['npx', 'convex', 'dev', '--tail-logs', 'disable', '--typecheck', 'enable'],
    env: convexHome,
    ready: 'Convex functions ready',
    check: async (run) => {
      const before = await emailCount(run)
      const said = await run.shell(['npx', 'convex', 'run', 'emails:sendReceipt'], convexHome(run))
      expect(said).toMatch(/"status": "queued"/)
      expect(await emailCount(run)).toBe(before + 1)
      const site = /CONVEX_SITE_URL=http:\/\/127\.0\.0\.1:(\d+)/.exec(
        readFileSync(join(run.folder, '.env.local'), 'utf8'),
      )?.[1]
      await verifies({ ...run, port: Number(site) }, '/webhooks/email')
    },
  },
  'better-auth': {
    tools: ['node', 'npm'],
    scaffold: {
      'package.json': manifest({ 'better-auth': '1.7.31' }, { typescript: TYPESCRIPT, '@types/node': NODE_TYPES }),
      'tsconfig.json': strict({ module: 'NodeNext', moduleResolution: 'NodeNext', rootDir: 'src', outDir: 'dist', noEmit: false }, ['src']),
      'src/database.ts': `import { DatabaseSync } from 'node:sqlite'

export const database = new DatabaseSync(':memory:')
`,
      'src/run.ts': `import { getMigrations } from 'better-auth/db/migration'
import { auth } from './auth.js'

const { runMigrations } = await getMigrations(auth.options)
await runMigrations()
await auth.api.signUpEmail({ body: { name: 'Ada', email: 'ada@example.com', password: 'correct horse battery' } })
await auth.api.requestPasswordReset({ body: { email: 'ada@example.com' } })
await new Promise((done) => setTimeout(done, 1500))
`,
    },
    install: NPM,
    prepare: async (run) => {
      await run.shell(['npx', 'tsc', '-p', 'tsconfig.json'])
    },
    check: async (run) => {
      const before = await emailCount(run)
      await run.shell(['node', 'dist/run.js'], {
        OPENSEND_API_KEY: run.key,
        BETTER_AUTH_SECRET: 'a secret of at least thirty two characters',
        BETTER_AUTH_URL: 'http://localhost:3000',
      })
      expect(await emailCount(run)).toBe(before + 2)
      const list = await run.ask('/v1/emails?limit=2')
      expect(list.data.map((email: Record<string, string>) => email.subject).toSorted()).toEqual([
        'Choose a new password',
        'Confirm your address',
      ])
    },
  },
}
