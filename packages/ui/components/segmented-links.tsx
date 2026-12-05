import {
  PAGE_SCROLL_KEEP_STATE,
  SEGMENTED_LINKS_ITEM_CLASS,
  SEGMENTED_LINKS_LINK_CLASS,
  SEGMENTED_LINKS_LIST_CLASS,
  SEGMENTED_TABS_ICON_CLASSES,
  SEGMENTED_TABS_LIST_CLASSES,
  SEGMENTED_TABS_SIZES,
  SEGMENTED_TABS_TRIGGER_CLASS,
  SEGMENTED_TABS_TRIGGER_CLASSES,
  TAB_INDICATOR_VARIANTS,
} from '#ui/constants/ui'
import type { SegmentedLinksProps } from '#ui/types/interfaces/ui'
import { TabIndicator } from '#ui/components/tab-indicator'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function SegmentedLinks({
  items,
  value,
  size = SEGMENTED_TABS_SIZES.DEFAULT,
  indicatorId,
  className,
  listClassName,
  'aria-label': ariaLabel,
}: SegmentedLinksProps) {
  const ownIndicatorId = useId()
  const layoutId = indicatorId ?? ownIndicatorId

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul
        data-glass-track
        className={cn(SEGMENTED_LINKS_LIST_CLASS, SEGMENTED_TABS_LIST_CLASSES[size], listClassName)}
      >
        {items.map((item) => {
          const active = item.value === value

          return (
            <li key={item.value} className={SEGMENTED_LINKS_ITEM_CLASS}>
              <Link
                to={item.href}
                preventScrollReset
                state={PAGE_SCROLL_KEEP_STATE}
                aria-current={active ? 'page' : undefined}
                data-state={active ? 'active' : 'inactive'}
                data-glass-item
                className={cn(
                  SEGMENTED_TABS_TRIGGER_CLASS,
                  SEGMENTED_TABS_TRIGGER_CLASSES[size],
                  SEGMENTED_LINKS_LINK_CLASS,
                )}
              >
                {active && (
                  <TabIndicator
                    layoutId={layoutId}
                    variant={TAB_INDICATOR_VARIANTS.PILL}
                    className="max-md:rounded-2xl"
                    withinTrack
                  />
                )}
                <span aria-hidden className="relative z-10 flex shrink-0 max-sm:hidden">
                  <item.icon className={SEGMENTED_TABS_ICON_CLASSES[size]} />
                </span>
                <span className="relative z-10">{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
