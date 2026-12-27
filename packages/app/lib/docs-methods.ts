import { docsFaceMethods } from '@/constants/docs-faces'
import { DOCS_METHOD_LOADERS } from '@/constants/docs-method-loaders.generated'
import { docsFaceResourceOf } from '@/lib/docs'
import type { DocsFace } from '@/types/types/docs'
import type {
  DashboardDocsMethod,
  DashboardDocsMethodSummary,
} from '@repo/api/types/interfaces/dashboard-docs'
import { keptPromise, keptValue } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<DashboardDocsMethod[]>>()

export const docsMethodsLoad = (resource: string): boolean =>
  Object.hasOwn(DOCS_METHOD_LOADERS, resource)

export const docsMethodsLoading = (resource: string): Promise<DashboardDocsMethod[]> =>
  keptPromise(
    loading,
    resource,
    unlessReloading(
      DOCS_METHOD_LOADERS[resource] ?? (() => Promise.reject(new Error(resource))),
    ),
  )

export const docsMethodLoaded = (
  resource: string | undefined,
  call: string | undefined,
): DashboardDocsMethod | undefined =>
  keptValue(loading.get(resource ?? ''))?.find((method) => method.call === call)

export const docsFaceMethodOf = (
  face: DocsFace,
  resource: string | undefined,
  call: string | undefined,
): DashboardDocsMethodSummary | undefined =>
  docsFaceMethods(face, docsFaceResourceOf(face, resource)?.methods ?? []).find(
    (method) => method.call === call,
  )
