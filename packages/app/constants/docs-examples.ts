import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'
import { DOCS_JSON, docsCode, docsSamples, docsSamplesOf } from '@/constants/docs'
import type { DocsCodeBlock, DocsSamplesBlock } from '@/types/interfaces/docs'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'

export const docsMethodNamed = (name: string): DashboardDocsMethod | undefined =>
  Object.values(DOCS_METHODS)
    .flat()
    .find((method) => method.name === name)

export const docsExample = (name: string): DocsSamplesBlock =>
  docsSamples(docsSamplesOf(docsMethodNamed(name)))

export const docsAnswer = (name: string): DocsCodeBlock =>
  docsCode(DOCS_JSON, docsMethodNamed(name)?.example.response ?? '', `${name}`)
