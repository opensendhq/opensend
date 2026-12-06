import { TabIndicator } from '#ui/components/tab-indicator'
import {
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
import { ICON_LIFT_CLASS, TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { FigureTabsProps } from '#ui/types/interfaces/tones'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { useId } from 'react'
import type { CSSProperties } from 'react'

export function FigureTabs<T extends string>({
  items,
  value,
  onValueChange,
  tone,
  turn,
  className,
  'aria-label': ariaLabel,
}: FigureTabsProps<T>) {
  const lineId = useId()

  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T)
      }}
      aria-label={ariaLabel}
      data-tone={tone}
      className={cn(FIGURE_TABS_ROW_CLASS, className)}
    >
      {items.map((item) => {
        const active = item.value === value

        return (
          <ToggleGroupPrimitive.Item
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              FIGURE_TAB_CELL_CLASS,
              active ? FIGURE_TAB_CELL_ACTIVE_CLASS : FIGURE_TAB_CELL_IDLE_CLASS,
            )}
          >
            <span
              aria-hidden
              className={cn(
                FIGURE_TAB_TILE_CLASS,
                active ? FIGURE_TAB_TILE_ACTIVE_CLASS : FIGURE_TAB_TILE_IDLE_CLASS,
              )}
            >
              <item.icon className={ICON_LIFT_CLASS} />
            </span>
            <span
              className={cn(FIGURE_TAB_LABEL_CLASS, active ? null : 'max-sm:sr-only')}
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
                className={FIGURE_TAB_LINE_CLASS}
              />
            ) : null}
          </ToggleGroupPrimitive.Item>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
