import { PageLink } from '#ui/components/page-link'
import { STRIP_LABEL_CLASS } from '#ui/constants/tones'
import { CHOICE_CHIPS_CLASS, CHOICE_LINK_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { ChoiceLinksProps } from '#ui/types/interfaces/ui'
import { useId } from 'react'

export function ChoiceLinks({
  items,
  value,
  title,
  rel,
  className,
  listClassName,
  'aria-label': ariaLabel,
}: ChoiceLinksProps) {
  const titleId = useId()

  return (
    <nav
      aria-label={title ? undefined : ariaLabel}
      aria-labelledby={title ? titleId : undefined}
      className={className}
    >
      {title ? (
        <p id={titleId} className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground mb-3.5')}>
          {title}
        </p>
      ) : null}
      <ul className={cn(CHOICE_CHIPS_CLASS, listClassName)}>
        {items.map(({ value: page, label, href, icon: Icon }) => (
          <li key={page} className="flex">
            <PageLink
              to={href}
              rel={rel}
              current={value === undefined ? undefined : page === value}
              className={CHOICE_LINK_CLASS}
            >
              {Icon ? <Icon aria-hidden /> : null}
              {label}
            </PageLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
