import { TONE_TAG_LINK_CLASS, TONE_TAG_SIZES } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { BreadcrumbsProps } from '#ui/types/interfaces/shell'
import { CaretRight } from '@phosphor-icons/react'
import { PageLink } from '#ui/components/page-link'
import { ToneTag } from '#ui/components/tone-tag'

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
          const end = index === items.length - 1
          const last = end && !ancestors
          const label = item.icon ? (
            <ToneTag icon={item.icon} plain={item.plain} size={TONE_TAG_SIZES.SM}>
              {item.label}
            </ToneTag>
          ) : (
            item.label
          )

          return (
            <li
              key={item.id}
              className={cn('flex items-center gap-1.5', end ? 'min-w-0' : 'shrink-0')}
            >
              {index > 0 ? (
                <CaretRight aria-hidden className="text-muted-foreground/60 size-3 shrink-0" />
              ) : null}
              {item.href && !last ? (
                <PageLink
                  to={item.href}
                  viewTransition
                  className={
                    item.icon
                      ? cn(TONE_TAG_LINK_CLASS, 'mt-[3px]')
                      : cn(
                          'text-muted-foreground hover:text-foreground touch-target no-underline [--touch-reach-y:0.75rem]',
                          end && 'pointer-fine:truncate',
                        )
                  }
                >
                  {label}
                </PageLink>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={
                    item.icon
                      ? 'mt-[3px] inline-flex'
                      : cn(
                          'truncate',
                          last ? 'text-foreground font-medium' : 'text-muted-foreground',
                        )
                  }
                >
                  {label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
