import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import {
  browsers,
  keyedMessagesInBuild,
  logosByFile,
  messagesByFile,
  pixelStartInPage,
  sharedByPages,
  usedIconWeightsOnly,
} from '../../packages/app/vite.config.ts'

const everyPage = /\/app\/(?:root|entry\.client)\.tsx/

const siteFrame = /\/components\/homepage\/homepage-frame\.tsx$/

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
  plugins: [
    messagesByFile(),
    keyedMessagesInBuild(),
    pixelStartInPage(),
    usedIconWeightsOnly(),
    logosByFile(),
    sharedByPages([
      ['shared', everyPage],
      ['frame', siteFrame],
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
