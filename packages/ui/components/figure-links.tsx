import {
  FIGURE_LINK_CELL_CLASS,
  FIGURE_LINK_ITEM_CLASS,
  FIGURE_LINKS_FILLER_CLASS,
  FIGURE_LINKS_FILLER_NARROW_CLASS,
  FIGURE_LINKS_WRAPPED_COLUMNS,
  FIGURE_LINKS_WRAPPED_COLUMNS_NARROW,
  FIGURE_LINKS_WRAPPED_ROW_CLASS,
  FIGURE_LINK_META_CLASS,
  FIGURE_LINK_META_WRAPPED_CLASS,
  FIGURE_LINK_TEXT_CLASS,
  FIGURE_LINK_TEXT_WRAPPED_CLASS,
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
import { SlideSnapshot } from '#ui/components/slide-snapshot'
import { TabIndicator } from '#ui/components/tab-indicator'
import { gridRest } from '#ui/lib/grid-rest'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function FigureLinks({
  items,
  value,
  tone,
  keepLabels = false,
  wrapped = false,
  className,
  'aria-label': ariaLabel,
}: FigureLinksProps) {
  const lineId = useId()
  const textClass = wrapped ? FIGURE_LINK_TEXT_WRAPPED_CLASS : FIGURE_LINK_TEXT_CLASS
  const metaClass = wrapped ? FIGURE_LINK_META_WRAPPED_CLASS : FIGURE_LINK_META_CLASS

  return (
    <nav aria-label={ariaLabel} data-tone={tone} className={className}>
      <SlideSnapshot layoutId={lineId} value={value} />
      <ul
        data-tab-track
        className={wrapped ? FIGURE_LINKS_WRAPPED_ROW_CLASS : FIGURE_TABS_ROW_CLASS}
      >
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
                  <span className={textClass}>
                    <span className={FIGURE_TAB_LABEL_CLASS}>{item.label}</span>
                    {item.meta ? <span className={metaClass}>{item.meta}</span> : null}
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
                  <span className={cn(textClass, shown ? null : 'max-sm:sr-only')}>
                    <span className={FIGURE_TAB_LABEL_CLASS}>{item.label}</span>
                    {item.meta ? <span className={metaClass}>{item.meta}</span> : null}
                  </span>
                </Link>
              )}
            </li>
          )
        })}
        {wrapped
          ? Array.from(
              { length: gridRest(items.length, FIGURE_LINKS_WRAPPED_COLUMNS) },
              (_, index) => (
                <li key={`wide-${index}`} aria-hidden className={FIGURE_LINKS_FILLER_CLASS} />
              ),
            )
          : null}
        {wrapped
          ? Array.from(
              { length: gridRest(items.length, FIGURE_LINKS_WRAPPED_COLUMNS_NARROW) },
              (_, index) => (
                <li
                  key={`narrow-${index}`}
                  aria-hidden
                  className={FIGURE_LINKS_FILLER_NARROW_CLASS}
                />
              ),
            )
          : null}
      </ul>
    </nav>
  )
}
