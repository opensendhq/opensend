import { DOCS_SPACE_RUNS, DOCS_TEXT_TAGS, DOCS_TEXT_TICKS } from '@/constants/docs'

export const docsPlain = (text: string): string =>
  text.replace(DOCS_TEXT_TAGS, '').replace(DOCS_TEXT_TICKS, '').replace(DOCS_SPACE_RUNS, ' ').trim()
