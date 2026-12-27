import { DOCS_JSON, docsCode, docsSamples, docsSamplesOf } from '@/constants/docs'
import type { DocsCodeBlock, DocsSamplesBlock } from '@/types/interfaces/docs'
import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const docsExample = (sample: DashboardDocsSample): DocsSamplesBlock =>
  docsSamples(docsSamplesOf(sample))

export const docsAnswer = ({ name, example }: DashboardDocsSample): DocsCodeBlock =>
  docsCode(DOCS_JSON, example.response, name)
