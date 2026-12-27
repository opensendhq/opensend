import { DOCS_CELL_CLASS, DOCS_CELLS_CLASS } from '@/constants/docs'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { docsResourcePath } from '@/constants/docs-nav'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsResourcesList() {
  return (
    <ul className={cn(DOCS_CELLS_CLASS, 'grid-cols-1 sm:grid-cols-2')}>
      {DOCS_RESOURCES.map((resource) => (
        <li key={resource.id} className="bg-card grid min-w-0">
          <Link
            to={docsResourcePath(resource.id)}
            className={cn(DOCS_CELL_CLASS, 'flex-col gap-1.5 px-4 py-3.5')}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-foreground text-sm font-medium">{resource.title}</span>
              <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                {resource.methods.length === 1
                  ? m['docs.resource.countOne']()
                  : m['docs.resource.count']({ count: resource.methods.length })}
              </span>
            </span>
            <span className="text-muted-foreground text-[13px] leading-5">{resource.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
