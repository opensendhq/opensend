import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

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

const sharedDependencies = [
  'class-variance-authority',
  'clsx',
  'motion/react',
  'radix-ui',
  'react-hotkeys-hook',
  'sonner',
  'tailwind-merge',
]

export default defineConfig(({ command }) => ({
  define: {
    'import.meta.env.VITE_PUBLIC_ADMIN_BACKEND_URL': JSON.stringify(
      fromEnvless('VITE_PUBLIC_ADMIN_BACKEND_URL'),
    ),
  },
  plugins: [reactRouter(), tailwindcss()],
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
  server:
    command === 'serve'
      ? {
          host: '127.0.0.1',
          strictPort: true,
        }
      : undefined,
  build: {
    target: ['chrome89', 'edge89', 'firefox89', 'safari15'],
    sourcemap: false,
    reportCompressedSize: false,
  },
}))
