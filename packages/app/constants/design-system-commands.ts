import {
  DESIGN_SYSTEM_COMPONENT_EXPORTS,
  DESIGN_SYSTEM_COVERAGE,
} from '@/constants/design-system-inventory.generated'
import {
  DESIGN_SYSTEM_PAGE_COMMANDS,
  DESIGN_SYSTEM_PAGES,
  designSystemPagePath,
} from '@/constants/design-system-pages'
import type { CommandMenuSection } from '@repo/ui/types/interfaces/shell'

const pageTitleOf = (id: string): string =>
  DESIGN_SYSTEM_PAGES.find((page) => page.id === id)?.title ?? id

export const DESIGN_SYSTEM_COMMANDS: CommandMenuSection[] = [
  ...DESIGN_SYSTEM_PAGE_COMMANDS,
  {
    key: 'components',
    heading: 'Components',
    items: Object.entries(DESIGN_SYSTEM_COVERAGE).map(([file, page]) => ({
      id: `component:${file}`,
      label: file,
      hint: pageTitleOf(page),
      keywords: DESIGN_SYSTEM_COMPONENT_EXPORTS[file] ?? [],
      href: designSystemPagePath(page),
    })),
  },
]
