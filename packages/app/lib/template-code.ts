import { templateCodePath } from '@/lib/templates'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import type { DashboardStarterSource } from '@repo/api/types/interfaces/dashboard-starter-source'
import { keptPromise } from '@repo/ui/lib/kept-promise'

const codes = new Map<string, Promise<DashboardStarterSource | null>>()

const codeIn = (value: unknown): DashboardStarterSource | null =>
  typeof value === 'object' &&
  value !== null &&
  'html' in value &&
  'react' in value &&
  'text' in value &&
  typeof value.html === 'string' &&
  typeof value.react === 'string' &&
  typeof value.text === 'string'
    ? { html: value.html, react: value.react, text: value.text }
    : null

const builtCode = async (path: string): Promise<DashboardStarterSource | null> => {
  const { builtFile } = await import('@/lib/built-file')
  return codeIn(JSON.parse(await builtFile(path)))
}

const fetchedCode = async (path: string): Promise<DashboardStarterSource | null> => {
  try {
    const response = await fetch(path)
    return response.ok ? codeIn(await response.json()) : null
  } catch {
    return null
  }
}

export const templateCodeLoading = (
  template: DashboardSiteTemplate,
  look: string,
  attempt: number,
): Promise<DashboardStarterSource | null> => {
  const path = templateCodePath(template, look)
  return keptPromise(codes, `${attempt} ${path}`, () =>
    import.meta.env.SSR ? builtCode(path) : fetchedCode(path),
  )
}
