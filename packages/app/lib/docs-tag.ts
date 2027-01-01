import { DOCS_SLUG_HYPHEN } from '@/constants/docs'

export const docsTagOf = (slug: string): string =>
  slug.replace(DOCS_SLUG_HYPHEN, (_, letter: string) => letter.toUpperCase())
