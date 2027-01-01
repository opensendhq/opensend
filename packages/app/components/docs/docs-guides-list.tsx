import { DOCS_CELL_CLASS, DOCS_CELLS_CLASS } from '@/constants/docs'
import { DOCS_DNS_ICON, DOCS_DNS_ICONS } from '@/constants/docs-dns-icons'
import { docsPagePath } from '@/constants/docs-nav'
import type { DocsGuidesListProps } from '@/types/interfaces/docs'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsGuidesList({ group }: DocsGuidesListProps) {
  return (
    <ul className={cn(DOCS_CELLS_CLASS, 'bg-card grid-cols-2 sm:grid-cols-3')}>
      {group.heads.map((head) => {
        const Icon = DOCS_DNS_ICONS[head.slug] ?? DOCS_DNS_ICON

        return (
          <li key={head.slug} className="outline-border grid min-w-0 outline">
            <Link
              to={docsPagePath(head.slug)}
              className={cn(DOCS_CELL_CLASS, 'items-center gap-3 px-4 py-3.5')}
            >
              {head.mark ? (
                <LanguageMark language={head.mark} className="size-5" />
              ) : (
                <Icon className="size-5 shrink-0" />
              )}
              <span className="text-foreground min-w-0 text-sm font-medium leading-5">
                {head.label}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
