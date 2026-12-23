import { Tabs as TabsPrimitive } from 'radix-ui'
import * as React from 'react'
import { TabIndicator } from '#ui/components/tab-indicator'
import { Hint } from '#ui/components/hint'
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
import type { SegmentedTabsProps } from '#ui/types/types/ui'
import { TabsContent } from '#ui/components/tabs'

export function SegmentedTabs<T extends string>({
  items,
  size = SEGMENTED_TABS_SIZES.DEFAULT,
  value,
  defaultValue,
  onValueChange,
  iconOnly = false,
  className,
  listClassName,
  barClassName,
  trailing,
  'aria-label': ariaLabel,
  children,
}: SegmentedTabsProps<T>) {
  const indicatorId = React.useId()

  const [ownValue, setOwnValue] = React.useState<T | undefined>(defaultValue)
  const selected = value ?? ownValue
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const list = listRef.current
    if (!list || list.scrollWidth <= list.clientWidth) return
    const active = list.querySelector<HTMLElement>('[data-state="active"]')
    if (!active) return
    const frame = list.getBoundingClientRect()
    const box = active.getBoundingClientRect()
    if (box.left >= frame.left && box.right <= frame.right) return
    list.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2
  }, [selected])

  const list = (
    <TabsPrimitive.List
      ref={listRef}
      aria-label={ariaLabel}
      data-glass-track
      className={cn(
        SEGMENTED_TABS_LIST_CLASS,
        SEGMENTED_TABS_LIST_CLASSES[size],
        listClassName,
      )}
    >
      {items.map((item) => {
        return (
          <Hint key={item.value} label={iconOnly ? item.label : undefined}>
            <TabsPrimitive.Trigger
              value={item.value}
              disabled={item.disabled}
              aria-label={iconOnly && typeof item.label === 'string' ? item.label : undefined}
              data-state={item.value === selected ? 'active' : 'inactive'}
              data-glass-item
              {...(children ? {} : { 'aria-controls': undefined })}
              className={cn(
                SEGMENTED_TABS_TRIGGER_CLASS,
                SEGMENTED_TABS_TRIGGER_CLASSES[size],
                iconOnly && SEGMENTED_TABS_ICON_ONLY_CLASSES[size],
              )}
            >
              {item.value === selected && (
                <TabIndicator
                  layoutId={indicatorId}
                  variant={TAB_INDICATOR_VARIANTS.PILL}
                  withinTrack
                />
              )}

              <span aria-hidden className="relative z-10 flex shrink-0">
                <item.icon className={SEGMENTED_TABS_ICON_CLASSES[size]} />
              </span>
              {iconOnly ? null : <span className="relative z-10">{item.label}</span>}
            </TabsPrimitive.Trigger>
          </Hint>
        )
      })}
    </TabsPrimitive.List>
  )

  return (
    <TabsPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        setOwnValue(next as T)
        onValueChange?.(next as T)
      }}
      className={className}
    >
      {barClassName || trailing ? (
        <div className={barClassName}>
          {list}
          {trailing}
        </div>
      ) : (
        list
      )}
      {children}
    </TabsPrimitive.Root>
  )
}

export { TabsContent }
