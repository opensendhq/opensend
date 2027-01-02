import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { basename } from 'node:path'
import { pixelStartInPage } from '../../packages/app/vite.config.ts'
import { DESIGN_SYSTEM_APP_PATHS } from '../../packages/app/constants/design-system-app-paths.ts'

const lettersDir = fileURLToPath(new URL('letters/', import.meta.url))

const letters = (): Plugin => ({
  name: 'letters',
  configureServer(server) {
    server.middlewares.use(DESIGN_SYSTEM_APP_PATHS.LETTERS, (request, response, next) => {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost')
      readFile(`${lettersDir}${basename(pathname)}`).then(
        (html) => {
          response.setHeader('content-type', 'text/html; charset=utf-8')
          response.end(html)
        },
        () => next(),
      )
    })
  },
})

const noApi = 'https://api.example.com'

const local = (name: string): string => JSON.stringify(process.env[name] ?? '')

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

export default defineConfig({
  publicDir: '../web/public',
  define: {
    'import.meta.env.VITE_PUBLIC_BACKEND_URL': JSON.stringify(noApi),
    'import.meta.env.VITE_PUBLIC_SITE_URL': local('SITE_URL'),
    'import.meta.env.VITE_PUBLIC_APP_URL': local('APP_URL'),
  },
  plugins: [letters(), pixelStartInPage(), reactRouter(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
    dedupe: ['react', 'react-dom', 'react-router', '@tanstack/react-query', 'next-themes'],
  },
  optimizeDeps: {
    include: [
      '@phosphor-icons/react',
      '@tanstack/react-query',
      'next-themes',
      ...sharedDependencies.map((name) => `@repo/ui > ${name}`),
    ],
  },
  server: {
    host: '127.0.0.1',
    strictPort: true,
  },
})
