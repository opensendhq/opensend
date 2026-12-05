import type { SegmentedTabItem, SegmentedTabsSize } from '#ui/types/types/ui'

export interface SegmentedToggleProps<T extends string> {
  items: SegmentedTabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  size?: SegmentedTabsSize
  iconOnly?: boolean
  className?: string
  'aria-label': string
}
