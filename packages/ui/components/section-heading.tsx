import type { SectionHeadingProps } from '#ui/types/interfaces/ui'
import { DocsLink } from '#ui/components/settings/docs-link'
import { DOCS_LINK_INLINE_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export function SectionHeading({
  title,
  description,
  docs,
  action,
  className,
}: SectionHeadingProps) {
  const stacked = Boolean(description || docs)

  return (
    <div
      className={cn(
        'mb-3 flex flex-wrap justify-between gap-x-8 gap-y-2.5',
        stacked ? 'items-start' : 'items-center',
        className,
      )}
    >
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="text-foreground break-words text-[15px] font-medium ds:text-base">{title}</h2>
        {(description || docs) && (
          <p className="text-muted-foreground mt-0.5 break-words text-support leading-snug ds:text-sm">
            {description}
            {docs && (
              <DocsLink
                slug={docs.slug}
                label={docs.label}
                className={cn(DOCS_LINK_INLINE_CLASS, description && 'ml-1.5')}
              />
            )}
          </p>
        )}
      </div>
      {action && <div className={cn('max-w-full shrink-0', stacked && 'mt-0.5')}>{action}</div>}
    </div>
  )
}
