import { cn } from '#ui/lib/utils'
import type { BreadcrumbsProps } from '#ui/types/interfaces/shell'
import { CaretRight } from '@phosphor-icons/react'
import { PageLink } from '#ui/components/page-link'

export function Breadcrumbs({
  items,
  ancestors = false,
  'aria-label': ariaLabel,
  className,
}: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} className={cn('min-w-0', className)}>
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {items.map((item, index) => {
          const last = !ancestors && index === items.length - 1

          return (
            <li
              key={item.id}
              className={cn(
                'flex items-center gap-1.5',
                last || index === items.length - 1 ? 'min-w-0' : 'shrink-0',
              )}
            >
              {index > 0 ? (
                <CaretRight aria-hidden className="text-muted-foreground/60 size-3 shrink-0" />
              ) : null}
              {item.href && !last ? (
                <PageLink
                  to={item.href}
                  viewTransition
                  className="text-muted-foreground hover:text-foreground no-underline"
                >
                  {item.label}
                </PageLink>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cn('truncate', last ? 'text-foreground font-medium' : 'text-muted-foreground')}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
