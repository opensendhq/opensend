import { DOCS_CELL_CLASS, DOCS_CELLS_CLASS } from '@/constants/docs'
import { docsPagePath } from '@/constants/docs-nav'
import type { DocsGuidesListProps } from '@/types/interfaces/docs'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsGuidesList({ group }: DocsGuidesListProps) {
  return (
    <ul className={cn(DOCS_CELLS_CLASS, 'bg-card grid-cols-2 sm:grid-cols-3')}>
      {group.heads.map((head) => (
        <li key={head.slug} className="outline-border grid min-w-0 outline">
          <Link
            to={docsPagePath(head.slug)}
            className={cn(DOCS_CELL_CLASS, 'items-center gap-3 px-4 py-3.5')}
          >
            <LanguageMark language={head.mark} className="size-5" />
            <span className="text-foreground min-w-0 truncate text-sm font-medium">{head.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
