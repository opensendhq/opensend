import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import {
  browsers,
  keyedMessagesInBuild,
  logosByFile,
  messagesByFile,
  openingInPage,
  pixelStartInPage,
  sharedByPages,
  usedIconWeightsOnly,
} from '../../packages/app/vite.config.ts'

const appBoot = /\/app\/(?:root|entry\.client)\.tsx/

const dashboardFrame = /\/app\/dashboard\/layout\.tsx/

const typegenOnly = process.argv.includes('typegen')

const fromEnvless = (name: string): string => {
  const value = process.env[name]
  if (!value && !typegenOnly) {
    throw new Error(
      `${name} is empty. It comes from envless (opensend/dashboard): start through bun run dev or bun run build, and set it there if it is missing.`,
    )
  }
  return value ?? ''
}

const portable = process.env.PORTABLE_BUILD === '1'

const builtIn = (name: string): string => (portable ? '' : fromEnvless(name))

const optional = (name: string): string => (portable ? '' : (process.env[name] ?? '').trim())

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
    'import.meta.env.VITE_PUBLIC_BACKEND_URL': JSON.stringify(builtIn('VITE_PUBLIC_BACKEND_URL')),
    'import.meta.env.VITE_PUBLIC_SITE_URL': JSON.stringify(optional('SITE_URL')),
    'import.meta.env.VITE_PUBLIC_SURFACE': JSON.stringify('dashboard'),
    'import.meta.env.VITE_PUBLIC_GOOGLE_ANALYTICS_ID': JSON.stringify(optional('VITE_PUBLIC_GOOGLE_ANALYTICS_ID')),
    'import.meta.env.VITE_PUBLIC_CLARITY_ID': JSON.stringify(optional('VITE_PUBLIC_CLARITY_ID')),
    'import.meta.env.VITE_PUBLIC_HOTJAR_ID': JSON.stringify(optional('VITE_PUBLIC_HOTJAR_ID')),
  },
  plugins: [
    messagesByFile(),
    keyedMessagesInBuild(),
    pixelStartInPage(),
    openingInPage(),
    usedIconWeightsOnly(),
    logosByFile(),
    sharedByPages([
      ['boot', appBoot],
      ['frame', dashboardFrame],
    ]),
    reactRouter(),
    tailwindcss(),
  ],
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
