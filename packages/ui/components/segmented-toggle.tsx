import { Hint } from '#ui/components/hint'
import { TabIndicator } from '#ui/components/tab-indicator'
import {
  SEGMENTED_TABS_ICON_CLASSES,
  SEGMENTED_TABS_ICON_ONLY_CLASSES,
  SEGMENTED_TABS_LIST_CLASS,
  SEGMENTED_TABS_LIST_CLASSES,
  SEGMENTED_TABS_SIZES,
  SEGMENTED_TABS_TRIGGER_CLASS,
  SEGMENTED_TABS_TRIGGER_CLASSES,
  TAB_INDICATOR_VARIANTS,
} from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { SegmentedToggleProps } from '#ui/types/interfaces/segmented-toggle'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { useId } from 'react'

export function SegmentedToggle<T extends string>({
  items,
  value,
  onValueChange,
  size = SEGMENTED_TABS_SIZES.TOOLBAR,
  iconOnly = false,
  className,
  'aria-label': ariaLabel,
}: SegmentedToggleProps<T>) {
  const indicatorId = useId()

  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T)
      }}
      aria-label={ariaLabel}
      data-glass-track
      className={cn(SEGMENTED_TABS_LIST_CLASS, SEGMENTED_TABS_LIST_CLASSES[size], className)}
    >
      {items.map((item) => {
        const chosen = item.value === value

        return (
          <Hint key={item.value} label={iconOnly ? item.label : undefined}>
            <ToggleGroupPrimitive.Item
              value={item.value}
              disabled={item.disabled}
              aria-label={iconOnly && typeof item.label === 'string' ? item.label : undefined}
              data-state={chosen ? 'active' : 'inactive'}
              data-glass-item
              className={cn(
                SEGMENTED_TABS_TRIGGER_CLASS,
                SEGMENTED_TABS_TRIGGER_CLASSES[size],
                iconOnly && SEGMENTED_TABS_ICON_ONLY_CLASSES[size],
                'aria-checked:text-foreground cursor-pointer',
              )}
            >
              {chosen ? (
                <TabIndicator
                  layoutId={indicatorId}
                  variant={TAB_INDICATOR_VARIANTS.PILL}
                  withinTrack
                />
              ) : null}
              <span aria-hidden className="relative z-10 flex shrink-0">
                <item.icon className={SEGMENTED_TABS_ICON_CLASSES[size]} />
              </span>
              {iconOnly ? null : <span className="relative z-10">{item.label}</span>}
            </ToggleGroupPrimitive.Item>
          </Hint>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
