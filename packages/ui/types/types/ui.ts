import type {
  PanelTitleSizes,
  RevealStates,
  RevealWhens,
  TooltipLooks,
} from '#ui/types/interfaces/ui'
import type {
  AVATAR_LOADING_STATUSES,
  BULK_ACTION_KINDS,
  BULK_BAR_ANCHORS,
  DATA_CELL_KINDS,
  DATA_COLUMN_ALIGNS,
  DATA_HIDE_BELOWS,
  DATA_ROW_TONES,
  DROPDOWN_MENU_ITEM_VARIANTS,
  ENTITY_AVATAR_VARIANTS,
  ENTITY_KINDS,
  KBD_SEPARATORS,
  INPUT_MODALITIES,
  CONTROL_TRIGGER_SIZES,
  CONTROL_TRIGGER_WIDTHS,
  POINTER_KINDS,
  POPOVER_ALIGNS,
  REVEAL_AMOUNTS,
  MORE_LINK_TONES,
  SIDEBAR_COLLAPSIBLES,
  SIDEBAR_MENU_SUB_BUTTON_SIZES,
  SIDEBAR_SIDES,
  SIDEBAR_VARIANTS,
  SOCIAL_PLATFORMS,
  STATUS_TONES,
  TAGS,
  TONE_VALUES,
  TRAVEL,
  BOX_SIDES,
  SPACING_RING_VARIANTS,
} from '#ui/constants/ui'
import type {
  EmptySlotSizes,
  PopoverSurfaces,
  SegmentedTabsSizes,
  TabIndicatorVariants,
} from '#ui/types/interfaces/ui'
import type {
  Dialog as DialogPrimitive,
  DropdownMenu as DropdownMenuPrimitive,
  NavigationMenu as NavigationMenuPrimitive,
  Popover as PopoverPrimitive,
  Tabs as TabsPrimitive,
} from 'radix-ui'
import type { methodTagVariants } from '#ui/components/method-tag'
import type { inputOtpSlotVariants } from '#ui/components/input-otp'
import type { buttonVariants } from '#ui/components/button'
import type { capVariants } from '#ui/components/kbd'
import type { SpringOptions } from 'motion/react'
import type * as ResizablePrimitive from 'react-resizable-panels'
import type { VariantProps } from 'class-variance-authority'
import type {
  MenuPoint,
  ScrubValueEditorProps,
  ScrubValueProps,
  UnitInputProps,
} from '#ui/types/interfaces/ui'
import type { DayPicker } from 'react-day-picker'
import type { ReactNode } from 'react'
import type * as React from 'react'
import type { useBulkActionBar } from '#ui/hooks/use-bulk-action-bar'

export type DropdownMenuProps = React.ComponentProps<typeof DropdownMenuPrimitive.Root>

export type PopoverProps = React.ComponentProps<typeof PopoverPrimitive.Root>

export type PopoverSurface = PopoverSurfaces[keyof PopoverSurfaces]

export type PopoverContentProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> & {
  surface?: PopoverSurface
}

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>

export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>

export type KbdTone = NonNullable<VariantProps<typeof capVariants>['tone']>

export type KbdSize = NonNullable<VariantProps<typeof capVariants>['size']>

export type AnimatedNumberProps = {
  value: number
  className?: string
  springOptions?: SpringOptions
  as?: React.ElementType
}

export type AvatarLoadingStatus =
  (typeof AVATAR_LOADING_STATUSES)[keyof typeof AVATAR_LOADING_STATUSES]

export type BulkActionKind = (typeof BULK_ACTION_KINDS)[keyof typeof BULK_ACTION_KINDS]

export type BulkBarAnchor = (typeof BULK_BAR_ANCHORS)[keyof typeof BULK_BAR_ANCHORS]

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  yearRange?: number
}

export type DataTableSlot = {
  icon?: React.ComponentType<{ className?: string }>
  tone?: Tone
  title: string
  description?: ReactNode
  action?: {
    label: string
    onClick?: () => void
    href?: string
    icon?: React.ComponentType<{ className?: string }>
  }
  content?: ReactNode
}

export type DataCellKind = (typeof DATA_CELL_KINDS)[keyof typeof DATA_CELL_KINDS]

export type DataColumnAlign = (typeof DATA_COLUMN_ALIGNS)[keyof typeof DATA_COLUMN_ALIGNS]

export type DataHideBelow = (typeof DATA_HIDE_BELOWS)[keyof typeof DATA_HIDE_BELOWS]

export type DataRowTone = (typeof DATA_ROW_TONES)[keyof typeof DATA_ROW_TONES]

export type DataColumn<T> = {
  id: string
  header: string
  headerLabel?: string
  kind?: DataCellKind
  cell: (item: T, index: number) => ReactNode
  width?: string
  align?: DataColumnAlign
  hideBelow?: DataHideBelow
  className?: string
}

export type DateTimeFieldsChoice = { value: string; label: string }

export type DialogFrameNaming =
  | { framed?: true; frameTitle: string; frameHeading?: never }
  | { framed?: true; frameHeading: React.ReactNode; frameTitle?: never }
  | { framed: false; frameTitle?: never; frameHeading?: never }

export type DialogContentProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> &
  DialogFrameNaming & {
    hideClose?: boolean
    frameActions?: React.ReactNode
    depth?: number
    staysDuringStepUp?: boolean
    onFormSubmit?: () => void
  }

export type DropdownMenuItemVariant =
  (typeof DROPDOWN_MENU_ITEM_VARIANTS)[keyof typeof DROPDOWN_MENU_ITEM_VARIANTS]

export type StatusTone = (typeof STATUS_TONES)[keyof typeof STATUS_TONES]

export type Tone = (typeof TONE_VALUES)[keyof typeof TONE_VALUES]

export type EmptySlotSize = EmptySlotSizes[keyof EmptySlotSizes]

export type RetryHandler = () => unknown

export type EmptySlotAction = {
  label: string
  onClick?: RetryHandler
  href?: string
  icon?: React.ComponentType<{ className?: string }>
  retry?: boolean
}

export type EntityAvatarVariant =
  (typeof ENTITY_AVATAR_VARIANTS)[keyof typeof ENTITY_AVATAR_VARIANTS]

export type EntityKind = (typeof ENTITY_KINDS)[keyof typeof ENTITY_KINDS]

export type FilterSelectItem<T extends string> = {
  value: T
  label: string
  description?: string
}

export type FilterSelectProps<T extends string> = {
  items: readonly FilterSelectItem<T>[]
  value: T
  defaultValue?: T
  onValueChange: (value: T) => void
  heading: string
  'aria-label': string
  edge?: boolean
  className?: string
}

export type InputOtpVariant = NonNullable<VariantProps<typeof inputOtpSlotVariants>['variant']>

export type OtpContextValue = {
  value: string
  maxLength: number
  disabled?: boolean
  variant?: InputOtpVariant
  register: (index: number, element: HTMLInputElement | null) => void
  focusSlot: (index: number, select?: boolean) => void
  writeDigits: (from: number, digits: string) => void
  clearSlot: (index: number) => void
}

export type InputOTPProps = {
  maxLength: number
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  autoFocus?: boolean
  variant?: InputOtpVariant
  label?: string
  containerClassName?: string
  children: React.ReactNode
}

export type KbdSeparator = (typeof KBD_SEPARATORS)[keyof typeof KBD_SEPARATORS] | string

export type MethodTagVariants = VariantProps<typeof methodTagVariants>

export type TabIndicatorVariant = TabIndicatorVariants[keyof TabIndicatorVariants]

export type NavPanelNudge = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type NavigationMenuContentProps = React.ComponentPropsWithoutRef<
  typeof NavigationMenuPrimitive.Content
> & {
  nudge?: NavPanelNudge
}

export type NavigationMenuTriggerProps = React.ComponentPropsWithoutRef<
  typeof NavigationMenuPrimitive.Trigger
> & {
  href?: string
}

export type PageTabItem<T extends string = string> = {
  value: T
  label: React.ReactNode | (() => React.ReactNode)
  icon: React.ComponentType<{ className?: string }>
  disabled?: boolean
  href?: string
}

export type PageTabsProps<T extends string> = {
  items: readonly PageTabItem<T>[]
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  className?: string
  listClassName?: string
  barClassName?: string
  trailing?: React.ReactNode
  hideList?: boolean
  'aria-label'?: string
  children?: React.ReactNode
}

export type InputModality = (typeof INPUT_MODALITIES)[keyof typeof INPUT_MODALITIES]

export type PointerKind = (typeof POINTER_KINDS)[keyof typeof POINTER_KINDS]

export type ControlTriggerSize = (typeof CONTROL_TRIGGER_SIZES)[keyof typeof CONTROL_TRIGGER_SIZES]

export type ControlTriggerWidth = (typeof CONTROL_TRIGGER_WIDTHS)[keyof typeof CONTROL_TRIGGER_WIDTHS]

export type PopoverAlign = (typeof POPOVER_ALIGNS)[keyof typeof POPOVER_ALIGNS]

export type ResizablePanelProps = React.ComponentProps<typeof ResizablePrimitive.Panel> & {
  solo?: boolean
  minPx?: number
  maxPx?: number
}

export type RevealAmount = (typeof REVEAL_AMOUNTS)[keyof typeof REVEAL_AMOUNTS]

export type RevealTag = keyof typeof TAGS

export type RevealFrom = keyof typeof TRAVEL

export type RevealWhen = RevealWhens[keyof RevealWhens]

export type RevealState = RevealStates[keyof RevealStates]

export type RevealProps = React.ComponentPropsWithoutRef<'div'> & {
  as?: RevealTag
  from?: RevealFrom
  when?: RevealWhen
  enabled?: boolean
  delay?: number
  index?: number
  stagger?: number
  distance?: number
  duration?: number
  once?: boolean
  amount?: number | RevealAmount
  margin?: string
}

export type SegmentedTabItem<T extends string = string> = {
  value: T
  label: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
  disabled?: boolean
}

export type SegmentedTabsSize = SegmentedTabsSizes[keyof SegmentedTabsSizes]

export type SegmentedTabsProps<T extends string> = {
  items: readonly SegmentedTabItem<T>[]
  size?: SegmentedTabsSize
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  iconOnly?: boolean
  className?: string
  listClassName?: string
  barClassName?: string
  trailing?: React.ReactNode
  'aria-label'?: string
  children?: React.ReactNode
}

export type SidebarCollapsible = (typeof SIDEBAR_COLLAPSIBLES)[keyof typeof SIDEBAR_COLLAPSIBLES]

export type SidebarMenuSubButtonSize =
  (typeof SIDEBAR_MENU_SUB_BUTTON_SIZES)[keyof typeof SIDEBAR_MENU_SUB_BUTTON_SIZES]

export type SidebarSide = (typeof SIDEBAR_SIDES)[keyof typeof SIDEBAR_SIDES]

export type SidebarVariant = (typeof SIDEBAR_VARIANTS)[keyof typeof SIDEBAR_VARIANTS]

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[keyof typeof SOCIAL_PLATFORMS]

export type TabsContentProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content> & {
  animated?: boolean
}

export type TextShimmerProps = {
  children: string
  as?: React.ElementType
  className?: string
  duration?: number
  spread?: number
}

export type MoreLinkTone = (typeof MORE_LINK_TONES)[keyof typeof MORE_LINK_TONES]

export type BoxSide = (typeof BOX_SIDES)[keyof typeof BOX_SIDES]

export type BoxSides = readonly [
  string | undefined,
  string | undefined,
  string | undefined,
  string | undefined,
]

export type SpacingRingVariant = (typeof SPACING_RING_VARIANTS)[keyof typeof SPACING_RING_VARIANTS]

export type ControlFlip<Value> = { from: Value; to: Value }

export type RowMenuTriggerRegister = (node: HTMLElement | null) => void

export type RowContextMenuOpen = (trigger: HTMLElement, point: MenuPoint | null) => void

export type UseScrubValueOptions = Pick<ScrubValueProps, 'value' | 'onChange' | 'keywords' | 'min'>

export type UseScrubValueEditorOptions = Omit<
  ScrubValueEditorProps,
  'problem' | 'ariaLabel' | 'className'
>

export type UseUnitInputOptions = Pick<
  UnitInputProps,
  'value' | 'onChange' | 'units' | 'keywords' | 'min'
>

export type UseBulkActionBarResult = ReturnType<typeof useBulkActionBar>

export type PanelTitleSize = PanelTitleSizes[keyof PanelTitleSizes]

export type TooltipLook = TooltipLooks[keyof TooltipLooks]
