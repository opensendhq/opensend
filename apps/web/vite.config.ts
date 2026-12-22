import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build, defineConfig, type Plugin } from 'vite'

const messagesDir = fileURLToPath(
  new URL('../../packages/messages/paraglide/messages/', import.meta.url),
)

const keyedMessagesPath = fileURLToPath(
  new URL('../../packages/client/constants/keyed-messages.ts', import.meta.url),
)

const keyedMessagePrefix = 'errors.dashboard.'

const messageExportName = / as "([^"]+)" \}$/gm

const keyedMessagesInBuild = (): Plugin => ({
  name: 'keyed-messages-in-build',
  apply: 'build',
  async load(id) {
    if (id !== keyedMessagesPath) return null
    const files = (await readdir(messagesDir)).filter((file) => file.endsWith('.js'))
    const sources = await Promise.all(
      files.map((file) => readFile(`${messagesDir}${file}`, 'utf8')),
    )
    const exported = sources.flatMap((source) =>
      [...source.matchAll(messageExportName)].map((match) => match[1]),
    )
    const keys = [...new Set(exported)].filter((key) => key.startsWith(keyedMessagePrefix))
    if (keys.length === 0) {
      throw new Error(
        `keyed-messages-in-build: no "${keyedMessagePrefix}" messages in ${messagesDir}`,
      )
    }
    const entries = keys.map((key) => `  ${JSON.stringify(key)}: m[${JSON.stringify(key)}],`)
    return [
      "import { m } from '@repo/messages/paraglide/messages'",
      `export const KEYED_MESSAGES = {\n${entries.join('\n')}\n}`,
    ].join('\n')
  },
})

const browsers = ['chrome89', 'edge89', 'firefox89', 'safari15']

const pixelStartPath = fileURLToPath(
  new URL('../../packages/ui/constants/pixel-start.ts', import.meta.url),
)

const pixelStartEntry = fileURLToPath(
  new URL('../../packages/ui/lib/pixel-start.ts', import.meta.url),
)

const pixelStartScript = async (): Promise<string> => {
  const built = await build({
    configFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      target: browsers,
      lib: { entry: pixelStartEntry, formats: ['iife'], name: 'pixelStart' },
    },
  })
  const output = [built].flat().flatMap((result) => ('output' in result ? result.output : []))
  const script = output.flatMap((file) => (file.type === 'chunk' ? file.code.trim() : [])).join('')
  if (!script) throw new Error(`pixel-start-in-page: nothing was built from ${pixelStartEntry}`)
  return script
}

const pixelStartInPage = (): Plugin => {
  let made: Promise<string> | null = null
  return {
    name: 'pixel-start-in-page',
    async load(id) {
      if (id !== pixelStartPath) return null
      made ??= pixelStartScript()
      return `export const PIXEL_START = ${JSON.stringify(await made)}`
    },
  }
}

const typegenOnly = process.argv.includes('typegen')

const fromEnvless = (name: string): string => {
  const value = process.env[name]
  if (!value && !typegenOnly) {
    throw new Error(
      `${name} is empty. It comes from envless (opensend/web): start through bun run dev or bun run build, and set it there if it is missing.`,
    )
  }
  return value ?? ''
}

const optional = (name: string): string => (process.env[name] ?? '').trim()

const sharedDependencies = [
  '@xyflow/react',
  'boring-avatars',
  'class-variance-authority',
  'clsx',
  'd3-scale',
  'd3-shape',
  'date-fns',
  'motion/react',
  'radix-ui',
  'react-day-picker',
  'react-hotkeys-hook',
  'react-resizable-panels',
  'simple-icons',
  'sonner',
  'tailwind-merge',
  'uqr',
  'virtua',
]

export default defineConfig(({ command }) => ({
  define: {
    'import.meta.env.VITE_PUBLIC_BACKEND_URL': JSON.stringify(fromEnvless('VITE_PUBLIC_BACKEND_URL')),
    'import.meta.env.VITE_PUBLIC_SITE_URL': JSON.stringify(process.env.APP_URL ?? ''),
    'import.meta.env.VITE_PUBLIC_APP_URL': JSON.stringify(fromEnvless('VITE_PUBLIC_APP_URL')),
    'import.meta.env.VITE_PUBLIC_GOOGLE_ANALYTICS_ID': JSON.stringify(optional('VITE_PUBLIC_GOOGLE_ANALYTICS_ID')),
    'import.meta.env.VITE_PUBLIC_CLARITY_ID': JSON.stringify(optional('VITE_PUBLIC_CLARITY_ID')),
    'import.meta.env.VITE_PUBLIC_HOTJAR_ID': JSON.stringify(optional('VITE_PUBLIC_HOTJAR_ID')),
  },
  plugins: [keyedMessagesInBuild(), pixelStartInPage(), reactRouter(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
    dedupe: [
      'react',
      'react-dom',
      'react-router',
      '@tanstack/react-query',
      '@trpc/client',
      '@trpc/tanstack-react-query',
      'next-themes',
      'nuqs',
      'superjson',
    ],
  },
  optimizeDeps: {
    include: [
      '@phosphor-icons/react',
      '@tanstack/react-query',
      'next-themes',
      '@trpc/client',
      '@trpc/tanstack-react-query',
      'nuqs/adapters/react-router/v8',
      'superjson',
      'zod',
      ...sharedDependencies.map((name) => `@repo/ui > ${name}`),
    ],
  },
  server:
    command === 'serve'
      ? {
          host: '127.0.0.1',
          strictPort: true,
        }
      : undefined,
  build: {
    target: browsers,
    sourcemap: false,
    reportCompressedSize: false,
  },
}))
