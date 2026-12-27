import {
  FIGURE_LINK_TILE_CLASS,
  FIGURE_TAB_CELL_ACTIVE_CLASS,
  FIGURE_TAB_CELL_CLASS,
  FIGURE_TAB_CELL_CROWDED_ACTIVE_CLASS,
  FIGURE_TAB_CELL_CROWDED_IDLE_CLASS,
  FIGURE_TAB_CELL_IDLE_CLASS,
  FIGURE_TAB_CELL_OFF_CLASS,
  FIGURE_TAB_CELL_RAIL_CLASS,
  FIGURE_TAB_LABEL_CLASS,
  FIGURE_TAB_LABEL_RAIL_CLASS,
  FIGURE_TAB_LINE_CLASS,
  FIGURE_TAB_LINE_RAIL_CLASS,
  FIGURE_TAB_TILE_ACTIVE_CLASS,
  FIGURE_TAB_TILE_CLASS,
  FIGURE_TAB_TILE_IDLE_CLASS,
  FIGURE_TAB_TILE_OFF_CLASS,
  FIGURE_TAB_TILE_RAIL_CLASS,
  FIGURE_TABS_RAIL_CLASS,
  FIGURE_TABS_ROOMY,
  FIGURE_TABS_ROW_CLASS,
} from '#ui/constants/tones'
import { ICON_LIFT_CLASS, TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import type { FigureTabsProps } from '#ui/types/interfaces/tones'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { SlideSnapshot } from '#ui/components/slide-snapshot'
import { TabIndicator } from '#ui/components/tab-indicator'
import type { CSSProperties } from 'react'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function FigureTabs<T extends string>({
  items,
  value,
  onValueChange,
  tone,
  turn,
  rail = false,
  className,
  'aria-label': ariaLabel,
}: FigureTabsProps<T>) {
  const lineId = useId()
  const crowded = !rail && items.length > FIGURE_TABS_ROOMY

  return (
    <ToggleGroupPrimitive.Root
      type="single"
      orientation={rail ? 'vertical' : undefined}
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T)
      }}
      aria-label={ariaLabel}
      data-tone={tone}
      data-tab-track
      className={cn(rail ? FIGURE_TABS_RAIL_CLASS : FIGURE_TABS_ROW_CLASS, className)}
    >
      <SlideSnapshot layoutId={lineId} value={value} />
      {items.map((item) => {
        const active = item.value === value
        const idleCell = item.disabled ? FIGURE_TAB_CELL_OFF_CLASS : FIGURE_TAB_CELL_IDLE_CLASS
        const idleTile = item.disabled ? FIGURE_TAB_TILE_OFF_CLASS : FIGURE_TAB_TILE_IDLE_CLASS
        const crowdedCell = active
          ? FIGURE_TAB_CELL_CROWDED_ACTIVE_CLASS
          : FIGURE_TAB_CELL_CROWDED_IDLE_CLASS

        return (
          <ToggleGroupPrimitive.Item
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              FIGURE_TAB_CELL_CLASS,
              rail ? FIGURE_TAB_CELL_RAIL_CLASS : null,
              active ? FIGURE_TAB_CELL_ACTIVE_CLASS : idleCell,
              crowded ? crowdedCell : null,
            )}
          >
            <span
              aria-hidden
              className={cn(
                FIGURE_TAB_TILE_CLASS,
                rail ? FIGURE_TAB_TILE_RAIL_CLASS : null,
                crowded ? FIGURE_LINK_TILE_CLASS : null,
                active ? FIGURE_TAB_TILE_ACTIVE_CLASS : idleTile,
              )}
            >
              <item.icon className={item.disabled ? undefined : ICON_LIFT_CLASS} />
            </span>
            <span
              className={cn(
                FIGURE_TAB_LABEL_CLASS,
                rail ? FIGURE_TAB_LABEL_RAIL_CLASS : null,
                active || rail ? null : crowded ? 'max-lg:sr-only' : 'max-sm:sr-only',
              )}
            >
              {item.label}
            </span>
            {active && turn ? (
              <span
                aria-hidden
                data-turn=""
                style={{ '--turn': `${turn}ms` } as CSSProperties}
                className="bg-tone absolute inset-x-0 bottom-0 h-0.5"
              />
            ) : null}
            {active && !turn ? (
              <TabIndicator
                layoutId={lineId}
                variant={TAB_INDICATOR_VARIANTS.UNDERLINE}
                className={cn(FIGURE_TAB_LINE_CLASS, rail ? FIGURE_TAB_LINE_RAIL_CLASS : null)}
              />
            ) : null}
          </ToggleGroupPrimitive.Item>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
