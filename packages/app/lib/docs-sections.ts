import type { DocsPage } from '@/types/interfaces/docs'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'

export const docsSectionBlocks = (
  page: DocsPage,
  section: string,
  kind?: DocsBlockKind,
): DocsBlock[] =>
  page.sections
    .filter((entry) => entry.id === section)
    .flatMap((entry) => entry.blocks)
    .filter((block) => !kind || block.kind === kind)
