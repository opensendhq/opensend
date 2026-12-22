import type { PanelTitleSize } from '#ui/types/types/ui'
import type { Transition } from 'motion/react'
import type { ListCountKey } from '#ui/types/types/list-counts'
import type { CodeSample } from '#ui/types/interfaces/code-samples'
import type {
  BulkActionKind,
  BulkBarAnchor,
  DataColumn,
  DataRowTone,
  DataTableSlot,
  DropdownMenuItemVariant,
  EmptySlotAction,
  EmptySlotSize,
  EntityKind,
  KbdSeparator,
  KbdSize,
  MethodTagVariants,
  PopoverAlign,
  SegmentedTabsSize,
  SidebarCollapsible,
  MoreLinkTone,
  SidebarMenuSubButtonSize,
  SidebarSide,
  SidebarVariant,
  SocialPlatform,
  StatusTone,
  TabIndicatorVariant,
  Tone,
  BoxSides,
  SpacingRingVariant,
  RetryHandler,
  AvatarLoadingStatus,
  InputOtpVariant,
} from '#ui/types/types/ui'
import type {
  Checkbox as CheckboxPrimitive,
  Dialog as SheetPrimitive,
  DropdownMenu as DropdownMenuPrimitive,
  Label as LabelPrimitive,
  ScrollArea as ScrollAreaPrimitive,
  Select as SelectPrimitive,
  Slider as SliderPrimitive,
  Tooltip as TooltipPrimitive,
} from 'radix-ui'
import type { ComponentPropsWithoutRef, ReactElement, ReactNode, Ref, RefCallback } from 'react'
import type { RowSelection, RowToggleOptions, TablePagination } from '#ui/types/interfaces/hooks'
import type { TooltipContent, TooltipTrigger } from '#ui/components/tooltip'
import type { sidebarMenuButtonVariants } from '#ui/components/sidebar'
import type { copyButtonVariants } from '#ui/components/copy-button'
import type { SelectCustom } from '#ui/types/interfaces/select'
import type { copyFieldVariants } from '#ui/components/copy-field'
import type { controlTriggerVariants } from '#ui/lib/control-trigger'
import type { ControlTriggerSize, ControlTriggerWidth } from '#ui/types/types/ui'
import type { textareaVariants } from '#ui/components/textarea'
import type { tooltipVariants } from '#ui/components/tooltip'
import type { VariantProps } from 'class-variance-authority'
import type { buttonVariants } from '#ui/components/button'
import type { progressIndicatorVariants, progressVariants } from '#ui/components/progress'
import type {
  menuSectionHeadingVariants,
  menuSectionLabelVariants,
} from '#ui/components/menu-section-heading'
import type { sheetVariants } from '#ui/components/sheet'
import type { labelVariants } from '#ui/components/label'
import type { inputVariants } from '#ui/components/input'
import type { checkboxVariants } from '#ui/components/checkbox'
import type { badgeVariants } from '#ui/components/badge'
import type { capVariants } from '#ui/components/kbd'
import type { Language } from '#ui/types/types/docs'
import type { Icon } from '@phosphor-icons/react'
import type { PageSize } from '#ui/types/types/lib'
import type * as React from 'react'
import type {
  UseBulkActionBarResult,
  CalendarProps,
  DataCellKind,
  DataColumnAlign,
  DialogContentProps,
} from '#ui/types/types/ui'
import type { LengthRules, PageItem, ParsedLength } from '#ui/types/interfaces/lib'

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
  defaultAction?: boolean
}

export interface ButtonKeyHint {
  size: KbdSize
  className: string
}

export interface ProgressTones {
  DEFAULT: 'default'
  SUCCESS: 'success'
  WARN: 'warn'
  ERROR: 'error'
}

export interface BulkActionOption {
  id: string
  label: string
  icon?: Icon
  swatch?: string
  checked?: boolean
  disabled?: boolean
  onSelect: () => void | Promise<void>
}

export interface BulkActionConfirm {
  title: string
  description: string
  actionLabel: string
  confirmWord?: string
}

export interface BulkAction {
  id: string
  label: string
  icon: Icon
  kind: BulkActionKind
  onRun?: () => void | Promise<void>
  options?: BulkActionOption[]
  emptyLabel?: string
  confirm?: BulkActionConfirm
  keys?: string | string[]
  disabled?: boolean
  hidden?: boolean
  keepSelection?: boolean
}

export interface SelectionBulkBarProps {
  selection: RowSelection
  actions: BulkAction[]
  countLabel?: (count: number) => string
}

export interface RowSelectCheckboxProps {
  label: string
  checked: boolean
  unavailable?: boolean
  reason?: string
  onToggle: (options: RowToggleOptions) => void
  className?: string
}

export interface BulkSelectionExtension {
  label: string
  busy: boolean
  onExtend: () => void
  keys?: string | string[]
}

export interface BulkActionBarProps {
  count: number
  actions: BulkAction[]
  onClear: () => void
  total?: number
  onSelectAll?: () => void
  extend?: BulkSelectionExtension
  countLabel?: (count: number) => string
  selectAllLabel?: string
  clearLabel?: string
  anchor?: BulkBarAnchor
  inlineCount?: number
  className?: string
}

export interface CheckboxProps
  extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    VariantProps<typeof checkboxVariants> {}

export interface DocsPointer {
  slug: string
  label: string
}

export interface SectionHeadingProps {
  title: React.ReactNode
  description?: React.ReactNode
  docs?: DocsPointer
  action?: React.ReactNode
  className?: string
}

export interface LoadMoreRowProps {
  label: string
  busy?: boolean
  onLoadMore: () => void
  className?: string
}

export interface RichTextProps {
  text: string
  links?: Record<string, string>
  renderers?: Record<string, (inner: string) => ReactNode>
}

export interface MenuPoint {
  x: number
  y: number
}

export interface RowMenuPointer {
  trigger: HTMLElement
  point: MenuPoint
  fresh: boolean
}

export interface LayerScopeProps {
  children?: React.ReactNode
}

export interface OpenLayer {
  close: () => void
}

export interface LayerOpenProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface LayerOpenState {
  open: boolean
  setOpen: (open: boolean) => void
  chain: readonly string[]
}

export interface RowDropdownMenuProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  modal?: boolean
  children: React.ReactNode
}

export interface RowActionsProps {
  label: string
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  always?: boolean
  contentClassName?: string
}

export interface TitledHintProps {
  title: ReactNode
  hint: ReactNode
  children: ReactElement
}

export interface MenuActionItemProps {
  icon: Icon
  label: string
  reason?: string | null
  variant?: DropdownMenuItemVariant
  className?: string
  onSelect: () => void
}

export interface CopyButtonProps extends VariantProps<typeof copyButtonVariants> {
  value: string
  id?: string
  label?: string
  copiedLabel?: string
  className?: string
  hint?: boolean
  reveal?: boolean
  onCopied?: (ok: boolean) => void
  face?: ButtonProps['variant']
  children?: ReactNode
}

export interface CodeTabItem {
  value: string
  label: string
  mark: string
}

export interface CodeTabListProps {
  items: CodeTabItem[]
  value: string
  onValueChange: (value: string) => void
  label: string
}

export interface CodeSamplesProps {
  samples: CodeSample[]
  className?: string
}

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  onPageSize: (pageSize: PageSize) => void
  pageSizes?: readonly PageSize[]
  noun?: string
  isLoading?: boolean
  className?: string
}

export interface DataTableProps<T> {
  items: T[] | undefined
  columns: DataColumn<T>[]
  itemKey: (item: T, index: number) => string
  isLoading?: boolean
  isError?: boolean
  onRetry?: RetryHandler
  rowHref?: (item: T) => string | undefined
  rowState?: (item: T) => unknown
  onRowClick?: (item: T) => void
  rowLabel?: (item: T) => string
  rowTone?: (item: T) => DataRowTone
  rowCurrent?: (item: T) => boolean
  empty: DataTableSlot
  error?: Partial<DataTableSlot> & { tone?: Tone }
  loading?: { count?: number; label?: string }
  pagination?: TablePagination
  paginationNoun?: string
  minWidth?: string
  footer?: ReactNode
  className?: string
  fill?: boolean
  selection?: RowSelection
  selectLabel?: (item: T) => string
  selectable?: (item: T) => boolean
  unselectableReason?: (item: T) => string | undefined
  bulkActions?: BulkAction[]
  bulkCountLabel?: (count: number) => string
  countKey?: ListCountKey
  gridded?: boolean
}

export interface ConfirmDestructiveProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description: React.ReactNode
  confirmWord?: string
  actionLabel: string
  actionIcon?: Icon
  actionDemo?: string
  cancelLabel?: string
  frameTitle?: string
  onConfirm: () => void
  busy?: boolean
  actionDisabled?: boolean
  children?: React.ReactNode
}

export interface AvatarPhotoProps {
  src?: string | null
  className?: string
  onLoadingStatusChange?: (status: AvatarLoadingStatus) => void
}

export interface FileTileProps {
  name: string
  size: number
  file?: File | null
  disabled?: boolean
  onRemove?: () => void
  className?: string
}

export interface FilterChipProps {
  icon: Icon
  label: string
  value: string
  removeLabel: string
  onRemove: () => void
}

export interface EntityAvatarProps {
  id: string
  src?: string | null
  name?: string
  kind?: EntityKind
  className?: string
  square?: boolean
  resolving?: boolean
}

export interface HintProps
  extends Omit<ComponentPropsWithoutRef<typeof TooltipTrigger>, 'asChild' | 'children'> {
  label?: ReactNode
  keys?: string | string[]
  children: ReactElement
  className?: string
  side?: ComponentPropsWithoutRef<typeof TooltipContent>['side']
  align?: ComponentPropsWithoutRef<typeof TooltipContent>['align']
  sideOffset?: number
  variant?: ComponentPropsWithoutRef<typeof TooltipContent>['variant']
  delayDuration?: number
}

export interface SelectTriggerProps
  extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>,
    VariantProps<typeof controlTriggerVariants> {}

export interface TextareaProps
  extends React.ComponentProps<'textarea'>,
    VariantProps<typeof textareaVariants> {}

export interface InputProps
  extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size'>,
    VariantProps<typeof inputVariants> {}

export interface KbdProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'children'>,
    VariantProps<typeof capVariants> {
  keys: string | string[]
  separator?: KbdSeparator
  srLabel?: string
}

export interface SelectAllState {
  allSelected: boolean
  onToggle: (select: boolean) => void
}

export interface SelectAllToggleProps extends SelectAllState {
  className?: string
}

export interface MenuSectionReset {
  label: string
  onClick: () => void
}

export interface MenuSectionHeadingProps
  extends VariantProps<typeof menuSectionHeadingVariants>,
    VariantProps<typeof menuSectionLabelVariants> {
  children: ReactNode
  selectAll?: SelectAllState
  reset?: MenuSectionReset
  className?: string
}

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  hideScrollbar?: boolean
}

export interface ScrollBarProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar> {
  hideScrollbar?: boolean
}

export interface SearchFieldProps
  extends Omit<React.ComponentPropsWithoutRef<'input'>, 'onChange' | 'type' | 'value'> {
  value: string
  onChange: (value: string) => void
  'aria-label': string
  clearable?: boolean
  shortcut?: boolean
  className?: string
  trailing?: React.ReactNode
}

export interface SpinnerProps {
  size?: number
  className?: string
}

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants> {}

export interface TooltipContentProps
  extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
    VariantProps<typeof tooltipVariants> {}

export interface EscapeCloseButtonProps extends Omit<ButtonProps, 'variant' | 'size' | 'children'> {
  label?: string
}

export interface UndoRedoButtonsProps {
  canUndo: boolean
  canRedo: boolean
  undoStep: string | null
  redoStep: string | null
  onUndo: () => void
  onRedo: () => void
  className?: string
}

export interface FilterTriggerLabelProps {
  iconOnly?: boolean
  text?: string
  icon?: Icon
}

export interface BrandMarkProps {
  className?: string
  mono?: boolean
  label?: string
}

export interface BrandGradientStop {
  offset: number
  color: string
}

export interface BrandGradient {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  stops: BrandGradientStop[]
}

export interface CalendarRangeSelection {
  from?: unknown
}

export interface CodeFileCaptionProps {
  name: string
  icon?: boolean
  className?: string
}

export interface CodeFigureProps {
  code: string
  language?: Language
  caption?: ReactNode
  actions?: ReactNode
  plain?: boolean
  tabbed?: boolean
  fold?: boolean
  className?: string
}

export interface TerminalSession {
  typed: string
  printed: string
}

export interface TerminalFigureProps {
  sessions: TerminalSession[]
  label: string
  compact?: boolean
  className?: string
}

export interface CopyFieldProps extends VariantProps<typeof copyFieldVariants> {
  value: string
  name: string
  copyLabel?: string
  copiedLabel?: string
  className?: string
  reveal?: boolean
  onCopied?: (ok: boolean) => void
}

export interface DataTableRowLinkProps {
  href?: string
  state?: unknown
  onClick?: () => void
  label?: string
  current?: boolean
  children: ReactNode
}

export interface DateFieldProps {
  value: string
  onChange: (next: string) => void
  pattern?: string
  disabled?: boolean
  id?: string
  min?: string
  max?: string
  placeholder?: string
  clearable?: boolean
  compact?: boolean
  align?: PopoverAlign
  className?: string
}

export interface DropdownMenuSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> {
  inset?: boolean
}

export interface DropdownMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> {
  inset?: boolean
  variant?: DropdownMenuItemVariant
}

export interface DropdownMenuLabelProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> {
  inset?: boolean
}

export interface EmptySlotSizes {
  DEFAULT: 'default'
  COMPACT: 'compact'
  MENU: 'menu'
}

export interface EmptySlotProps {
  tone?: Tone
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description?: ReactNode
  action?: EmptySlotAction
  secondaryAction?: EmptySlotAction
  className?: string
  framed?: boolean
  size?: EmptySlotSize
  page?: boolean
  children?: ReactNode
}

export interface SlotButtonProps {
  action: EmptySlotAction
  variant?: 'outline'
}

export interface GeneratedAvatarProps {
  id: string
  name?: string
  kind?: EntityKind
  square?: boolean
}

export interface FieldErrorProps {
  id?: string
  message?: ReactNode
  className?: string
  collapse?: boolean
}

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  htmlFor?: string
  error?: ReactNode
  errorId?: string
  collapseError?: boolean
  children: ReactNode
  className?: string
  labelClassName?: string
}

export interface InputOTPSeparatorProps {
  className?: string
}

export interface InputOTPSlotProps {
  index: number
  className?: string
}

export interface OtpCodeInputProps {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  autoFocus?: boolean
  disabled?: boolean
  variant?: InputOtpVariant
  label?: string
}

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  required?: boolean
}

export interface MethodTagProps {
  method: string
  size?: MethodTagVariants['size']
  decorative?: boolean
  className?: string
}

export interface MoreLinkProps {
  to: string
  children: ReactNode
  tone?: MoreLinkTone
  external?: boolean
  label?: string
  className?: string
}

export interface NavUserIdentityProps {
  userId: string
  name: string
  email: string
  image?: string | null
}

export interface TabIndicatorProps {
  layoutId: string
  variant: TabIndicatorVariant
  transition?: Transition
  className?: string
  withinTrack?: boolean
}

export interface NavigationMenuListItemProps extends React.ComponentPropsWithoutRef<'a'> {
  title: string
  platform?: SocialPlatform
  icon?: React.ComponentType<{ className?: string }>
  badge?: string
  disabled?: boolean
}

export interface ListItemContentProps {
  icon?: React.ComponentType<{ className?: string }> | null
  iconClassName: string
  title: string
  badge?: string
  children: React.ReactNode
}

export interface NoticeProps {
  icon?: React.ComponentType<{ className?: string }>
  children: ReactNode
  className?: string
  tone?: StatusTone
}

export interface PanelTitleProps {
  title: ReactNode
  description?: ReactNode
  size?: PanelTitleSize
  className?: string
}

export interface PanelTitleSizes {
  PAGE: 'page'
  COMPACT: 'compact'
}

export interface PasswordInputProps
  extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'size'>,
    Pick<InputProps, 'variant' | 'size'> {
  shown?: boolean
  onShownChange?: (shown: boolean) => void
}

export interface ScopeChipProps {
  scope: string
  struck?: boolean
  className?: string
}

export interface SelectItemProps
  extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> {
  description?: React.ReactNode
  hint?: React.ReactNode
  keywords?: string
}

export interface SearchSelectOption {
  value: string
  label: string
  description?: string
  hint?: string
  keywords?: string
}

export interface SearchSelectProps {
  id?: string
  value: string
  options: readonly SearchSelectOption[]
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  custom?: SelectCustom
  align?: PopoverAlign
  size?: SelectTriggerProps['size']
  disabled?: boolean
  className?: string
  contentClassName?: string
}

export interface SidebarProps extends React.ComponentProps<'div'> {
  side?: SidebarSide
  variant?: SidebarVariant
  collapsible?: SidebarCollapsible
  collapsed?: boolean
}

export interface SidebarGroupLabelProps extends React.ComponentProps<'div'> {
  asChild?: boolean
}

export interface SidebarGroupActionProps extends React.ComponentProps<'button'> {
  asChild?: boolean
}

export interface SidebarMenuButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof sidebarMenuButtonVariants> {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
}

export interface SidebarMenuActionProps extends React.ComponentProps<'button'> {
  asChild?: boolean
  showOnHover?: boolean
}

export interface SidebarMenuSkeletonProps extends React.ComponentProps<'div'> {
  showIcon?: boolean
}

export interface SidebarMenuSubButtonProps extends React.ComponentProps<'a'> {
  asChild?: boolean
  size?: SidebarMenuSubButtonSize
  isActive?: boolean
}

export interface SegmentedTabsSizes {
  DEFAULT: 'default'
  COMPACT: 'compact'
  PANEL: 'panel'
  TOOLBAR: 'toolbar'
  LARGE: 'large'
}

export interface ScrollFadeProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
  horizontal?: boolean
}

export interface SegmentedLinkItem {
  value: string
  label: ReactNode
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export interface SegmentedLinksProps {
  items: SegmentedLinkItem[]
  value?: string
  size?: SegmentedTabsSize
  indicatorId?: string
  className?: string
  listClassName?: string
  'aria-label'?: string
}

export interface PageScrollState {
  keepScroll: boolean
}

export interface TabIndicatorVariants {
  PILL: 'pill'
  UNDERLINE: 'underline'
  MARKER: 'marker'
}

export interface FaqEntry {
  q: string
  a: string
}

export interface FaqListProps {
  items: readonly FaqEntry[]
  twoColumn?: boolean
  className?: string
}

export interface FaqRowProps {
  entry: FaqEntry
  twoColumn: boolean
}

export interface NewTabMarkProps {
  className?: string
}

export interface CheckboxMarkProps {
  checked?: ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>['checked']
  className?: string
}

export interface ColorPickerProps {
  value: string
  onChange: (next: string) => void
  className?: string
}

export interface RequiredMarkProps {
  className?: string
}

export interface SubmitButtonProps extends ButtonProps {
  blockedReason?: string | null
  hint?: string | null
  onBlocked?: () => void
}

export interface ColorInputProps {
  value: string | undefined
  onChange: (next: string | undefined) => void
  swatches?: readonly string[]
  swatchesLabel?: string
  placeholder?: string
  invalid?: string | null
  'aria-label': string
  className?: string
}

export interface ColorSwatchProps {
  color: string
  selected: boolean
  onSelect: () => void
  label?: string
  disabled?: boolean
  className?: string
}

export interface UnitInputProps {
  value: string | number | undefined
  onChange: (next: string | undefined) => void
  units: readonly string[]
  keywords?: readonly string[]
  icon?: Icon
  min?: number
  placeholder?: string
  'aria-label': string
  className?: string
}

export interface ScrubValueProps {
  value: string | undefined
  onChange: (next: string | undefined) => void
  keywords?: readonly string[]
  min?: number
  'aria-label': string
  className?: string
}

export interface SpacingRingProps {
  label: string
  sides: BoxSides
  onSides: (next: BoxSides) => void
  variant: SpacingRingVariant
  keywords?: readonly string[]
  min?: number
  children?: ReactNode
}

export interface SpacingBoxProps {
  padding: BoxSides
  onPadding: (next: BoxSides) => void
  paddingLabel: string
  margin?: BoxSides
  onMargin?: (next: BoxSides) => void
  marginLabel?: string
  className?: string
}

export interface ProgressProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'>,
    VariantProps<typeof progressVariants>,
    VariantProps<typeof progressIndicatorVariants> {
  value: number | null
}

export interface FileDropZoneProps {
  onFiles: (files: File[]) => void
  disabled?: boolean
  paste?: boolean
  title: string
  hint?: string
  children: ReactNode
  className?: string
}

export interface FilterMenuProps {
  label: string
  text?: string
  icon?: Icon
  size?: ControlTriggerSize
  width?: ControlTriggerWidth
  children: ReactNode
}

export interface ControlTriggerSizes {
  SM: 'sm'
  MD: 'md'
  LG: 'lg'
}

export interface MenuSectionTones {
  FILTER: 'filter'
  GROUP: 'group'
  STAMP: 'stamp'
}

export interface ControlTriggerWidths {
  FILL: 'fill'
  FILTER: 'filter'
  FIT: 'fit'
}

export interface SwitchFieldProps {
  label: ReactNode
  hint?: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

export interface MoreMenuAction {
  label: string
  icon: Icon
  iconOnly?: boolean
  onClick: () => void
}

export interface MoreMenuProps {
  label?: string
  iconOnly?: boolean
  header?: boolean
  busy?: boolean
  contentClassName?: string
  action?: MoreMenuAction
  children: ReactNode
}

export interface MoreMenuSplitProps {
  action: MoreMenuAction
  name: string
}

export interface VirtualGridColumns {
  minRem: number
  count: number
}

export interface VirtualGridProps<T> {
  items: readonly T[]
  itemKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  columns: readonly VirtualGridColumns[]
  rowHeight: number
  rowClassName?: string
  className?: string
}

export interface RichTextLinkProps {
  href: string
  children: string
}

export interface ScrubValueEditorProps {
  editing: string
  problem: string | null
  ariaLabel: string
  className?: string
  setEditing: React.Dispatch<React.SetStateAction<string | null>>
  setProblem: React.Dispatch<React.SetStateAction<string | null>>
  setFocused: React.Dispatch<React.SetStateAction<boolean>>
  cancelledRef: React.RefObject<boolean>
  rules: LengthRules
  unit: string
  min?: number
  onChange: (next: string | undefined) => void
}

export interface UseUnitInputActionsOptions {
  onChange: (next: string | undefined) => void
  keywords?: readonly string[]
  unit: string
  step: number
  parsed: ParsedLength | null
  keyword: string | null
  clamp: (amount: number) => number
  rules: LengthRules
  problem: string | null
  setDraft: React.Dispatch<React.SetStateAction<string | null>>
  setPicked: React.Dispatch<React.SetStateAction<string | null>>
  markBlurred: () => void
}

export interface UnitInputUnitMenuProps {
  options: string[]
  keyword: string | null
  unit: string
  choose: (key: string) => void
}

export interface PaginationPagesProps {
  isLoading: boolean
  page: number
  onPage: (page: number) => void
  numbers: PageItem[]
  pages: number
}

export interface PaginationSummaryProps {
  isLoading: boolean
  total: number
  noun: string
  from: number
  to: number
}

export interface UseBulkActionBarOptions {
  count: BulkActionBarProps['count']
  actions: BulkActionBarProps['actions']
  onClear: BulkActionBarProps['onClear']
  total: BulkActionBarProps['total']
  onSelectAll: BulkActionBarProps['onSelectAll']
  countLabel: NonNullable<BulkActionBarProps['countLabel']>
  inlineCount: number
}

export interface BulkBarOptionBodyProps {
  option: BulkActionOption
}

export interface BulkBarOptionsProps {
  action: BulkAction
  runAction: UseBulkActionBarResult['runAction']
}

export interface BulkBarGlyphButtonProps extends ButtonProps {
  action: BulkAction
  isBusy: boolean
  busyId: string | null
  ref?: Ref<HTMLButtonElement>
}

export interface BulkBarInlineActionProps {
  action: BulkAction
  bar: UseBulkActionBarResult
}

export interface BulkBarOverflowActionProps {
  action: BulkAction
  bar: UseBulkActionBarResult
}

export interface BulkBarOverflowMenuProps {
  bar: UseBulkActionBarResult
}

export interface BulkActionToolbarProps {
  bar: UseBulkActionBarResult
  countLabel: NonNullable<BulkActionBarProps['countLabel']>
  selectAllLabel: string
  clearLabel: string
  extend?: BulkSelectionExtension
  onSelectAll?: () => void
  onClear: () => void
  className?: string
}

export interface UseCalendarMonthOptions {
  month: CalendarProps['month']
  defaultMonth: CalendarProps['defaultMonth']
  selected: unknown
  yearRange: number
}

export interface CalendarCaptionProps {
  handlePreviousMonth: (displayMonth: Date) => void
  displayMonth: Date
  handleMonthChange: (monthIndex: string) => void
  handleYearChange: (year: string) => void
  years: number[]
  handleNextMonth: (displayMonth: Date) => void
}

export interface UseConfirmDestructiveOptions {
  open: ConfirmDestructiveProps['open']
  confirmWord: ConfirmDestructiveProps['confirmWord']
}

export interface ConfirmDestructiveWordProps {
  confirmWord: string
  busy: boolean
  spaced: boolean
  inputRef: React.RefObject<HTMLInputElement | null>
  typed: string
  setTyped: (typed: string) => void
  copied: boolean
  copy: () => void
  mismatch: boolean
}

export interface DataTableGhostProps {
  kind: DataCellKind
  row: number
  align: DataColumnAlign
}

export interface DataTableHeadProps<T> {
  columns: DataColumn<T>[]
  selection?: RowSelection
  fill?: boolean
  gridded?: boolean
}

export interface DataTableGhostRowProps<T> {
  rowIndex: number
  columns: DataColumn<T>[]
  selection?: RowSelection
}

export interface DataTableRowProps<T> {
  item: T
  index: number
  rowKey: string
  table: DataTableProps<T>
  picking: boolean
}

export interface DataTableSelectCellProps<T> {
  item: T
  rowKey: string
  picked: boolean
  locked: boolean
  selection: RowSelection
  selectLabel?: DataTableProps<T>['selectLabel']
  unselectableReason?: DataTableProps<T>['unselectableReason']
}

export interface DataTableCellProps<T> {
  column: DataColumn<T>
  item: T
  index: number
  href?: string
  state?: unknown
  clickable: boolean
  current: boolean
  onRowClick?: DataTableProps<T>['onRowClick']
  rowLabel?: DataTableProps<T>['rowLabel']
}

export interface DataTableBodyProps<T> {
  table: DataTableProps<T>
  waiting: boolean
  picking: boolean
  ghostRows: string[]
}

export interface DataTableEmptyStateProps<T> {
  table: DataTableProps<T>
  failed: boolean
}

export interface UseDialogContentOptions {
  className: DialogContentProps['className']
  depthOverride: DialogContentProps['depth']
  staysDuringStepUp: boolean
  onFormSubmit: DialogContentProps['onFormSubmit']
  onKeyDown: DialogContentProps['onKeyDown']
  onOpenAutoFocus: DialogContentProps['onOpenAutoFocus']
}

export interface DialogFrameHeaderProps {
  hideClose: boolean
  frameTitle?: string
  frameHeading?: React.ReactNode
}

export interface DialogFrameProps extends DialogFrameHeaderProps {
  onFormSubmit?: () => void
  submitForm?: (event: React.FormEvent<HTMLElement>) => void
  frameActions?: React.ReactNode
  panel: string
  depth: number
  actionSlot: HTMLDivElement | null
  setActionSlot: (node: HTMLDivElement | null) => void
  children?: React.ReactNode
}

export interface DialogBareBodyProps {
  depth: number
  onFormSubmit?: () => void
  submitForm?: (event: React.FormEvent<HTMLElement>) => void
  children?: React.ReactNode
}

export interface AvatarLoadingStatuses {
  IDLE: 'idle'
  LOADING: 'loading'
  LOADED: 'loaded'
  ERROR: 'error'
}

export interface BulkActionKinds {
  BUTTON: 'button'
  MENU: 'menu'
  DESTRUCTIVE: 'destructive'
}

export interface BulkBarAnchors {
  PANEL: 'panel'
  VIEWPORT: 'viewport'
}

export interface DataCellKinds {
  PRIMARY: 'primary'
  TEXT: 'text'
  MONO: 'mono'
  DATE: 'date'
  NUMBER: 'number'
  BADGE: 'badge'
  CONTROL: 'control'
  ACTIONS: 'actions'
}

export interface DataColumnAligns {
  START: 'start'
  END: 'end'
}

export interface DataHideBelows {
  SM: 'sm'
  MD: 'md'
  LG: 'lg'
  XL: 'xl'
  XL2: '2xl'
  XL3: '3xl'
  XL4: '4xl'
}

export interface DataRowTones {
  DEFAULT: 'default'
  MUTED: 'muted'
}

export interface DropdownMenuItemVariants {
  DEFAULT: 'default'
  WARNING: 'warning'
  DESTRUCTIVE: 'destructive'
}

export interface EntityKinds {
  PERSON: 'person'
  ORG: 'org'
}

export interface EntityAvatarVariants {
  BEAM: 'beam'
  BAUHAUS: 'bauhaus'
}

export interface MoreLinkTones {
  DEFAULT: 'default'
  PAPER: 'paper'
}

export interface KbdSeparators {
  AUTO: 'auto'
  NONE: 'none'
}

export interface PopoverAligns {
  START: 'start'
  CENTER: 'center'
  END: 'end'
}

export interface PopoverSurfaces {
  SOFT: 'soft'
  EDGE: 'edge'
}

export interface ProviderMarks {
  GOOGLE: 'google'
  GITHUB: 'github'
}

export interface ProviderMarkProps {
  provider: string
  className?: string
}

export interface SteadyTextProps {
  sizers: string[]
  className?: string
  children: ReactNode
}

export interface RevealAmounts {
  SOME: 'some'
  ALL: 'all'
}

export interface SidebarCollapsibles {
  OFFCANVAS: 'offcanvas'
  ICON: 'icon'
  NONE: 'none'
}

export interface SidebarMenuSubButtonSizes {
  SM: 'sm'
  MD: 'md'
}

export interface SidebarSides {
  LEFT: 'left'
  RIGHT: 'right'
}

export interface SidebarVariants {
  SIDEBAR: 'sidebar'
  FLOATING: 'floating'
  INSET: 'inset'
}

export interface SocialPlatforms {
  GITHUB: 'github'
  TWITTER: 'twitter'
  LINKEDIN: 'linkedin'
}

export interface StatusTones {
  GOOD: 'good'
  WARN: 'warn'
  MUTED: 'muted'
  BAD: 'bad'
}

export interface ToneValues {
  EMPTY: 'empty'
  ERROR: 'error'
  SEARCH: 'search'
  DENIED: 'denied'
}

export interface InputModalities {
  POINTER: 'pointer'
  KEYBOARD: 'keyboard'
}

export interface PointerKinds {
  MOUSE: 'mouse'
  PEN: 'pen'
  TOUCH: 'touch'
}

export interface BoxSidesSet {
  TOP: 'top'
  RIGHT: 'right'
  BOTTOM: 'bottom'
  LEFT: 'left'
}

export interface SpacingRingVariants {
  OUTER: 'outer'
  INNER: 'inner'
}

export interface FileTypeIconProps {
  filename: string
}

export interface HighlightedTextProps {
  text: string
  highlight: string | readonly string[]
  tight?: boolean
}

export interface MenuPointerPlacement {
  side: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>['side']
  align: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>['align']
  sideOffset: number
  alignOffset: number
}

export interface RevealTags {
  div: 'div'
  section: 'section'
  article: 'article'
  aside: 'aside'
  header: 'header'
  footer: 'footer'
  ul: 'ul'
  ol: 'ol'
  li: 'li'
  span: 'span'
  p: 'p'
  h1: 'h1'
  h2: 'h2'
  h3: 'h3'
  figure: 'figure'
  thead: 'thead'
  tbody: 'tbody'
  tr: 'tr'
}

export interface RevealWhens {
  LOAD: 'load'
  SEEN: 'seen'
}

export interface RevealStates {
  LOAD: 'load'
  REST: 'rest'
  WAIT: 'wait'
  SHOW: 'show'
}

export interface RevealOffset {
  x: number
  y: number
}

export interface RevealTravel {
  up: RevealOffset
  down: RevealOffset
  left: RevealOffset
  right: RevealOffset
  still: RevealOffset
}

export interface KeyedRow {
  key: string
  row: string[]
}

export interface ResponsiveTableGroup {
  label: string
  start: number
}

export interface ResponsiveTableProps {
  label: string
  head: string[]
  rows: string[][]
  cell?: (value: string, column: number, row: number) => ReactNode
  groups?: ResponsiveTableGroup[]
  stacked?: boolean
  flush?: boolean
  wide?: boolean
}

export interface SliderProps extends ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  thumbLabel?: string
  thumbValueText?: string
}

export interface TooltipLooks {
  DEFAULT: 'default'
  DETAIL: 'detail'
  EDGE: 'edge'
}

export interface FaqStates {
  OPEN: 'open'
  CLOSED: 'closed'
}

export interface ChoiceChip {
  value: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface ChoiceChipsProps {
  options: readonly ChoiceChip[]
  value: string
  onValueChange: (value: string) => void
  name?: string
  disabled?: boolean
  className?: string
  'aria-labelledby'?: string
  'aria-label'?: string
}

export interface ChoiceLink {
  value: string
  label: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface ChoiceLinksProps {
  items: ChoiceLink[]
  value?: string
  title?: string
  rel?: string
  className?: string
  listClassName?: string
  'aria-label'?: string
}

export interface QrCodeProps {
  value: string
  label: string
  className?: string
}

export interface QrCodeShape {
  size: number
  path: string
}

export interface MenuBelowPadding {
  top: number
  right: number
  bottom: number
  left: number
}

export interface MenuBelow<Panel extends HTMLElement> {
  ref: RefCallback<Panel>
  sideOffset: number
  collisionPadding: MenuBelowPadding
}
