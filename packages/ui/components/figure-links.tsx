import {
  FIGURE_LINK_CELL_CLASS,
  FIGURE_LINK_ITEM_CLASS,
  FIGURE_LINK_META_CLASS,
  FIGURE_LINK_TEXT_CLASS,
  FIGURE_LINK_TILE_CLASS,
  FIGURE_TAB_CELL_ACTIVE_CLASS,
  FIGURE_TAB_CELL_CLASS,
  FIGURE_TAB_CELL_IDLE_CLASS,
  FIGURE_TAB_LABEL_CLASS,
  FIGURE_TAB_LINE_CLASS,
  FIGURE_TAB_TILE_ACTIVE_CLASS,
  FIGURE_TAB_TILE_CLASS,
  FIGURE_TAB_TILE_IDLE_CLASS,
  FIGURE_TABS_ROW_CLASS,
} from '#ui/constants/tones'
import { ICON_LIFT_CLASS, PAGE_SCROLL_KEEP_STATE, TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import type { FigureLinksProps } from '#ui/types/interfaces/tones'
import { TabIndicator } from '#ui/components/tab-indicator'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function FigureLinks({
  items,
  value,
  tone,
  keepLabels = false,
  className,
  'aria-label': ariaLabel,
}: FigureLinksProps) {
  const lineId = useId()

  return (
    <nav aria-label={ariaLabel} data-tone={tone} className={className}>
      <ul className={FIGURE_TABS_ROW_CLASS}>
        {items.map((item) => {
          const active = item.value === value
          const shown = active || keepLabels

          return (
            <li key={item.value} className={cn(FIGURE_LINK_ITEM_CLASS, shown ? 'flex-1' : null)}>
              {active ? (
                <span
                  aria-current="page"
                  className={cn(
                    FIGURE_TAB_CELL_CLASS,
                    FIGURE_LINK_CELL_CLASS,
                    FIGURE_TAB_CELL_ACTIVE_CLASS,
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      FIGURE_TAB_TILE_CLASS,
                      FIGURE_LINK_TILE_CLASS,
                      FIGURE_TAB_TILE_ACTIVE_CLASS,
                    )}
                  >
                    <item.icon />
                  </span>
                  <span className={FIGURE_LINK_TEXT_CLASS}>
                    <span className={FIGURE_TAB_LABEL_CLASS}>{item.label}</span>
                    {item.meta ? <span className={FIGURE_LINK_META_CLASS}>{item.meta}</span> : null}
                  </span>
                  <TabIndicator
                    layoutId={lineId}
                    variant={TAB_INDICATOR_VARIANTS.UNDERLINE}
                    className={FIGURE_TAB_LINE_CLASS}
                  />
                </span>
              ) : (
                <Link
                  to={item.href}
                  preventScrollReset
                  state={PAGE_SCROLL_KEEP_STATE}
                  className={cn(
                    FIGURE_TAB_CELL_CLASS,
                    FIGURE_LINK_CELL_CLASS,
                    FIGURE_TAB_CELL_IDLE_CLASS,
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      FIGURE_TAB_TILE_CLASS,
                      FIGURE_LINK_TILE_CLASS,
                      FIGURE_TAB_TILE_IDLE_CLASS,
                    )}
                  >
                    <item.icon className={ICON_LIFT_CLASS} />
                  </span>
                  <span className={cn(FIGURE_LINK_TEXT_CLASS, shown ? null : 'max-sm:sr-only')}>
                    <span className={FIGURE_TAB_LABEL_CLASS}>{item.label}</span>
                    {item.meta ? <span className={FIGURE_LINK_META_CLASS}>{item.meta}</span> : null}
                  </span>
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
