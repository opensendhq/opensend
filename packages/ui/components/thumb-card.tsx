import { THUMB_CARD_SELECTED_CLASS } from '#ui/constants/thumb-card'
import { cn } from '#ui/lib/utils'
import type { ThumbCardProps } from '#ui/types/interfaces/thumb-card'
import { Link } from 'react-router'

export function ThumbCard({
  title,
  caption,
  detail,
  meta,
  href,
  onClick,
  selected,
  className,
  children,
}: ThumbCardProps) {
  const interactive = Boolean(href || onClick) || selected !== undefined
  const titleClass = cn(
    'text-foreground block truncate text-sm font-medium',
    Boolean(href || onClick) &&
      'focus-visible:after:ring-ring focus-visible:after:ring-offset-background cursor-pointer outline-none after:absolute after:inset-0 after:rounded-xl after:content-[""] focus-visible:after:ring-2 focus-visible:after:ring-offset-4',
  )

  return (
    <div className={cn('group/thumb relative flex min-w-0 flex-col gap-3', className)}>
      <div
        className={cn(
          'bg-gray-a3 relative flex aspect-[16/10] items-end justify-center overflow-hidden rounded-xl border px-8 pt-8',
          interactive && 'group-hover/thumb:border-gray-a7 transition-hover',
          selected && THUMB_CARD_SELECTED_CLASS,
        )}
      >
        {children}
      </div>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          {href ? (
            <Link to={href} className={titleClass}>
              {title}
            </Link>
          ) : onClick ? (
            <button
              type="button"
              onClick={onClick}
              className={cn(titleClass, 'max-w-full text-left')}
            >
              {title}
            </button>
          ) : (
            <p className={titleClass}>{title}</p>
          )}
          {caption ? (
            <p className="text-muted-foreground mt-0.5 truncate font-mono text-xs">{caption}</p>
          ) : null}
          {detail ? (
            <p className="text-muted-foreground mt-0.5 line-clamp-2 text-caption leading-4">
              {detail}
            </p>
          ) : null}
        </div>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
    </div>
  )
}
