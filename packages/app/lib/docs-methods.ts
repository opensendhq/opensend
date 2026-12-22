import { docsFaceMethods } from '@/constants/docs-faces'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
import type { DocsFace } from '@/types/types/docs'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const docsMethodsOf = (id: string): DashboardDocsMethod[] => DOCS_METHODS[id] ?? []

export const docsFaceMethodOf = (
  face: DocsFace,
  resource: string | undefined,
  call: string | undefined,
): DashboardDocsMethod | undefined =>
  docsFaceMethods(face, docsMethodsOf(resource ?? '')).find((method) => method.call === call)
