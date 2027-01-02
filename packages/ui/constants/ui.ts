import type { FaqStates, PanelTitleSizes, TooltipLooks } from '#ui/types/interfaces/ui'
import type { LayoutStorage } from 'react-resizable-panels'
import type {
  BoxSide,
  BulkBarAnchor,
  ButtonSize,
  ButtonVariant,
  DataCellKind,
  DataColumnAlign,
  DataHideBelow,
  EmptySlotSize,
  EntityAvatarVariant,
  EntityKind,
  KbdTone,
  SegmentedTabsSize,
  StatusTone,
  TabIndicatorVariant,
  Tone,
  RevealTag,
  RevealFrom,
  RevealWhen,
  TextShimmerProps,
  ControlTriggerSize,
  ControlTriggerWidth,
} from '#ui/types/types/ui'
import { MagnifyingGlass, Prohibit, Tray, WarningCircle } from '@phosphor-icons/react'
import type { QrCodeGenerateOptions } from 'uqr'
import type {
  ButtonKeyHint,
  EmptySlotSizes,
  ProgressTones,
  PageScrollState,
  SegmentedTabsSizes,
  TabIndicatorVariants,
  HintProps,
  ScrollBarProps,
  SheetContentProps,
  AvatarLoadingStatuses,
  BulkActionKinds,
  BulkBarAnchors,
  DataCellKinds,
  DataColumnAligns,
  DataHideBelows,
  DataRowTones,
  DropdownMenuItemVariants,
  EntityKinds,
  EntityAvatarVariants,
  MoreLinkTones,
  KbdSeparators,
  MenuBelowPadding,
  PopoverAligns,
  PopoverSurfaces,
  RevealAmounts,
  SocialPlatforms,
  StatusTones,
  ToneValues,
  InputModalities,
  PointerKinds,
  ControlTriggerSizes,
  ControlTriggerWidths,
  MenuSectionTones,
  BoxSidesSet,
  SpacingRingVariants,
  MenuPointerPlacement,
  RevealStates,
  RevealTags,
  RevealTravel,
  RevealWhens,
} from '#ui/types/interfaces/ui'
import { PAGE_SIZES } from '#ui/constants/lib'
import { TABLE_STAMPED_HEAD_CLASS } from '#ui/constants/tones'
import { m } from '@repo/messages/paraglide/messages'
import type { BezierDefinition } from 'motion/react'
import type { Select, Separator } from 'radix-ui'

export const AVATAR_LOADING_STATUSES: AvatarLoadingStatuses = {
  IDLE: 'idle',
  LOADING: 'loading',
  LOADED: 'loaded',
  ERROR: 'error',
}

export const PANEL_TITLE_SIZES: PanelTitleSizes = {
  PAGE: 'page',
  COMPACT: 'compact',
}

export const BULK_ACTION_KINDS: BulkActionKinds = {
  BUTTON: 'button',
  MENU: 'menu',
  DESTRUCTIVE: 'destructive',
}

export const BULK_BAR_ANCHORS: BulkBarAnchors = {
  PANEL: 'panel',
  VIEWPORT: 'viewport',
}

const BULK_BAR_FRAME: string =
  'pointer-events-none z-30 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]'

export const BULK_BAR_POSITION: Record<BulkBarAnchor, string> = {
  [BULK_BAR_ANCHORS.PANEL]: `absolute inset-x-0 bottom-0 ${BULK_BAR_FRAME}`,
  [BULK_BAR_ANCHORS.VIEWPORT]: `fixed inset-x-0 bottom-0 ${BULK_BAR_FRAME}`,
}

export const BULK_BAR_SHELL: string =
  'pointer-events-auto flex min-w-0 max-w-full items-center gap-0.5 rounded-full border bg-panelLight px-1.5 py-1 shadow-[0_8px_32px_rgba(0,0,0,0.10)] duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[state=open]:slide-in-from-bottom-2 data-[state=closed]:slide-out-to-bottom-2 data-[state=closed]:pointer-events-none dark:bg-panelDark dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]'

export const BULK_BAR_ACTION_STRIP: string =
  'flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

export const BULK_BAR_MENU_SURFACE: string =
  'max-h-[min(50vh,var(--radix-dropdown-menu-content-available-height))] w-56 overflow-y-auto'

export const COPY_REVEAL_CLASS: string = 'copy-reveal'

export const COPY_REVEAL_GROUP_CLASS: string = 'group/copy'

export const DATA_CELL_KINDS: DataCellKinds = {
  PRIMARY: 'primary',
  TEXT: 'text',
  MONO: 'mono',
  DATE: 'date',
  NUMBER: 'number',
  BADGE: 'badge',
  CONTROL: 'control',
  ACTIONS: 'actions',
}

export const DATA_COLUMN_ALIGNS: DataColumnAligns = {
  START: 'start',
  END: 'end',
}

export const DATA_HIDE_BELOWS: DataHideBelows = {
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
  XL: 'xl',
  XL2: '2xl',
  XL3: '3xl',
  XL4: '4xl',
  XL5: '5xl',
}

export const DATA_ROW_TONES: DataRowTones = {
  DEFAULT: 'default',
  MUTED: 'muted',
}

export const SEGMENTED_TABS_SIZES: SegmentedTabsSizes = {
  DEFAULT: 'default',
  COMPACT: 'compact',
  PANEL: 'panel',
  TOOLBAR: 'toolbar',
  LARGE: 'large',
}

export const SEGMENTED_TABS_LIST_CLASS: string =
  'bg-muted/60 inline-flex w-fit items-center gap-1 rounded-control max-md:max-w-full max-md:overflow-x-auto max-md:overflow-y-hidden dark:bg-[#161616]'

export const SEGMENTED_TABS_TRIGGER_CLASS: string =
  'touch-target [--touch-reach-x:0px] [--touch-reach-y:0.375rem] ring-offset-background focus-visible:ring-ring text-muted-foreground hover:text-foreground data-[state=active]:text-foreground relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-control-inset font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-default'

export const SEGMENTED_LINKS_LIST_CLASS: string =
  'bg-muted/60 flex w-full items-stretch gap-1 rounded-[1.25rem] max-md:h-auto dark:bg-[#161616] md:inline-flex md:w-fit md:items-center md:rounded-control'

export const SEGMENTED_LINKS_ITEM_CLASS: string = 'flex min-w-0 flex-1 md:flex-none'

export const SEGMENTED_LINKS_LINK_CLASS: string =
  'w-full max-md:h-auto max-md:min-h-9 max-md:whitespace-normal max-md:rounded-2xl max-md:px-2 max-md:py-1.5 max-md:text-center max-md:leading-snug'

export const SEGMENTED_TABS_LIST_CLASSES: Record<SegmentedTabsSize, string> = {
  [SEGMENTED_TABS_SIZES.DEFAULT]: 'h-[calc(2.5rem+var(--control-grow))] p-1.5',
  [SEGMENTED_TABS_SIZES.COMPACT]: 'h-[calc(1.75rem+var(--control-grow))] p-0.5',
  [SEGMENTED_TABS_SIZES.PANEL]: 'h-[calc(2rem+var(--control-grow))] p-0.5',
  [SEGMENTED_TABS_SIZES.TOOLBAR]: 'h-[calc(2.25rem+var(--control-grow))] p-0.5',
  [SEGMENTED_TABS_SIZES.LARGE]: 'h-11 p-1',
}

export const SEGMENTED_TABS_TRIGGER_CLASSES: Record<SegmentedTabsSize, string> = {
  [SEGMENTED_TABS_SIZES.DEFAULT]: 'h-[calc(1.75rem+var(--control-grow))] px-4 text-[12.5px] leading-5 ds:text-support',
  [SEGMENTED_TABS_SIZES.COMPACT]: 'h-[calc(1.5rem+var(--control-grow))] px-2.5 text-caption leading-4',
  [SEGMENTED_TABS_SIZES.PANEL]: 'h-[calc(1.75rem+var(--control-grow))] px-2.5 text-[13px] leading-5',
  [SEGMENTED_TABS_SIZES.TOOLBAR]: 'h-[calc(2rem+var(--control-grow))] px-3 text-support leading-5 ds:text-sm',
  [SEGMENTED_TABS_SIZES.LARGE]: 'h-9 px-4 text-[13.5px] leading-5',
}

export const SEGMENTED_TABS_ICON_ONLY_CLASSES: Record<SegmentedTabsSize, string> = {
  [SEGMENTED_TABS_SIZES.DEFAULT]: 'size-[calc(1.75rem+var(--control-grow))] px-0',
  [SEGMENTED_TABS_SIZES.COMPACT]: 'size-[calc(1.5rem+var(--control-grow))] px-0',
  [SEGMENTED_TABS_SIZES.PANEL]: 'size-[calc(1.75rem+var(--control-grow))] px-0',
  [SEGMENTED_TABS_SIZES.TOOLBAR]: 'size-[calc(2rem+var(--control-grow))] px-0',
  [SEGMENTED_TABS_SIZES.LARGE]: 'size-9 px-0',
}

export const SEGMENTED_TABS_ICON_CLASSES: Record<SegmentedTabsSize, string> = {
  [SEGMENTED_TABS_SIZES.DEFAULT]: 'size-3.5',
  [SEGMENTED_TABS_SIZES.COMPACT]: 'size-3',
  [SEGMENTED_TABS_SIZES.PANEL]: 'size-3.5',
  [SEGMENTED_TABS_SIZES.TOOLBAR]: 'size-3.5',
  [SEGMENTED_TABS_SIZES.LARGE]: 'size-4',
}

export const DROPDOWN_MENU_ITEM_VARIANTS: DropdownMenuItemVariants = {
  DEFAULT: 'default',
  WARNING: 'warning',
  DESTRUCTIVE: 'destructive',
}

export const ENTITY_KINDS: EntityKinds = {
  PERSON: 'person',
  ORG: 'org',
}

export const ENTITY_AVATAR_VARIANTS: EntityAvatarVariants = {
  BEAM: 'beam',
  BAUHAUS: 'bauhaus',
}

export const MORE_LINK_TONES: MoreLinkTones = {
  DEFAULT: 'default',
  PAPER: 'paper',
}

export const SEARCH_FOCUS_KEY: string = '/'

export const KBD_SEPARATORS: KbdSeparators = {
  AUTO: 'auto',
  NONE: 'none',
}

export const UNDO_KEYS: string[] = ['mod', 'z']

export const REDO_KEYS: string[] = ['mod', 'shift', 'z']

export const TAB_INDICATOR_VARIANTS: TabIndicatorVariants = {
  PILL: 'pill',
  UNDERLINE: 'underline',
  MARKER: 'marker',
}

export const TAB_INDICATOR_CLASSES: Record<TabIndicatorVariant, string> = {
  [TAB_INDICATOR_VARIANTS.PILL]: 'absolute inset-0 rounded-control-inset bg-[var(--accent-wash)]/55',
  [TAB_INDICATOR_VARIANTS.UNDERLINE]:
    'bg-foreground absolute inset-x-0 -bottom-px h-0.5 rounded-full',
  [TAB_INDICATOR_VARIANTS.MARKER]: 'absolute inset-y-1.5 w-0.5 rounded-full',
}

export const POPOVER_ALIGNS: PopoverAligns = {
  START: 'start',
  CENTER: 'center',
  END: 'end',
}

export const POPOVER_SURFACES: PopoverSurfaces = {
  SOFT: 'soft',
  EDGE: 'edge',
}

export const REVEAL_AMOUNTS: RevealAmounts = {
  SOME: 'some',
  ALL: 'all',
}

export const SOCIAL_PLATFORMS: SocialPlatforms = {
  GITHUB: 'github',
  TWITTER: 'twitter',
  LINKEDIN: 'linkedin',
}

export const CHOICE_ROW_CLASS: string =
  'hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-hover'

export const STATUS_TONES: StatusTones = {
  GOOD: 'good',
  WARN: 'warn',
  MUTED: 'muted',
  BAD: 'bad',
}

export const TONE_VALUES: ToneValues = {
  EMPTY: 'empty',
  ERROR: 'error',
  SEARCH: 'search',
  DENIED: 'denied',
}

export const INTERACTIVE: ReadonlySet<DataCellKind> = new Set<DataCellKind>([
  DATA_CELL_KINDS.CONTROL,
  DATA_CELL_KINDS.ACTIONS,
])

export const HIDE_BELOW: Record<DataHideBelow, string> = {
  sm: 'hidden @sm:table-cell',
  md: 'hidden @md:table-cell',
  lg: 'hidden @lg:table-cell',
  xl: 'hidden @xl:table-cell',
  '2xl': 'hidden @2xl:table-cell',
  '3xl': 'hidden @3xl:table-cell',
  '4xl': 'hidden @4xl:table-cell',
  '5xl': 'hidden @5xl:table-cell',
}

export const STACKED_BELOW: Record<DataHideBelow, string> = {
  sm: '@sm:hidden',
  md: '@md:hidden',
  lg: '@lg:hidden',
  xl: '@xl:hidden',
  '2xl': '@2xl:hidden',
  '3xl': '@3xl:hidden',
  '4xl': '@4xl:hidden',
  '5xl': '@5xl:hidden',
}

export const DATA_TABLE_LEAD_CELL_CLASS: string = '@max-md:w-full @max-md:min-w-32 @max-md:max-w-0'

export const MORE_MENU_SPLIT_CLASS: string = 'inline-flex shrink-0 items-stretch'

export const MORE_MENU_SPLIT_ACTION_CLASS: string =
  'relative rounded-r-none pr-2.5 focus-visible:z-10'

export const MORE_MENU_SPLIT_DOTS_CLASS: string =
  'border-primary-foreground/20 data-[state=open]:bg-primary/80 relative w-9 rounded-l-none border-l pl-0.5 pr-1.5 focus-visible:z-10'

export const DATA_TABLE_FLOATING_CELL: string =
  'sticky right-0 z-[2] [clip-path:inset(1px_0_1px_-1.5rem)]'

export const KIND: Record<
  DataCellKind,
  { size: string; cell: string; inner: string; align: DataColumnAlign; floating?: string }
> = {
  primary: {
    size: 'w-[26%]',
    cell: 'text-foreground text-support font-medium ds:text-sm',
    inner: 'truncate',
    align: DATA_COLUMN_ALIGNS.START,
  },
  text: {
    size: 'w-[20%]',
    cell: 'text-muted-foreground max-w-[240px] text-support ds:text-sm',
    inner: 'truncate',
    align: DATA_COLUMN_ALIGNS.START,
  },
  mono: {
    size: 'w-[18%]',
    cell: 'text-muted-foreground max-w-[240px] font-mono text-caption',
    inner: 'truncate',
    align: DATA_COLUMN_ALIGNS.START,
  },
  date: {
    size: 'w-[116px] ds:w-[148px]',
    cell: 'text-muted-foreground whitespace-nowrap text-caption tabular-nums ds:text-support',
    inner: 'truncate',
    align: DATA_COLUMN_ALIGNS.START,
  },
  number: {
    size: 'w-[80px]',
    cell: 'text-muted-foreground whitespace-nowrap text-support tabular-nums ds:text-sm',
    inner: 'truncate',
    align: DATA_COLUMN_ALIGNS.END,
  },
  badge: {
    size: 'w-[116px] @max-md:w-px',
    cell: '',
    inner: 'flex flex-wrap items-center gap-1.5 [&>*]:whitespace-nowrap',
    align: DATA_COLUMN_ALIGNS.START,
  },
  control: {
    size: 'w-[92px]',
    cell: '',
    inner: 'flex items-center gap-2',
    align: DATA_COLUMN_ALIGNS.END,
  },
  actions: {
    size: 'w-[100px]',
    cell: '',
    inner: 'flex items-center gap-1',
    align: DATA_COLUMN_ALIGNS.END,
    floating: DATA_TABLE_FLOATING_CELL,
  },
}

export const DATA_TABLE_GHOST_WIDTHS: readonly string[] = ['62%', '44%', '78%', '52%', '68%', '38%']

export const SLOT_CLASS: string = 'py-12'

export const EMPTY_SLOT_SIZES: EmptySlotSizes = {
  DEFAULT: 'default',
  COMPACT: 'compact',
  MENU: 'menu',
}

export const EMPTY_SLOT_SIZE_CLASSES: Record<
  EmptySlotSize,
  {
    root: string
    body: string
    tile: string
    icon: string
    title: string
    description: string
    actions: string
    content: string
  }
> = {
  [EMPTY_SLOT_SIZES.DEFAULT]: {
    root: 'px-6 py-16',
    body: 'max-w-[420px]',
    tile: 'size-11 rounded-xl',
    icon: 'size-5',
    title: 'mt-4 text-base leading-6',
    description: 'text-sm leading-relaxed',
    actions: 'mt-3',
    content: 'mt-5',
  },
  [EMPTY_SLOT_SIZES.COMPACT]: {
    root: 'min-h-0 px-4 py-7',
    body: 'max-w-[320px]',
    tile: 'size-9 rounded-lg',
    icon: 'size-4',
    title: 'mt-3 text-support leading-5',
    description: 'mt-0.5 text-caption leading-relaxed',
    actions: 'mt-3',
    content: 'mt-4',
  },
  [EMPTY_SLOT_SIZES.MENU]: {
    root: 'min-h-0 px-3 pb-2 pt-3',
    body: 'max-w-[232px]',
    tile: 'size-8 rounded-lg',
    icon: 'size-4',
    title: 'mt-2 text-support leading-5',
    description: 'text-caption leading-snug',
    actions: 'mt-2',
    content: 'mt-2',
  },
}

export const DATA_TABLE_GHOST_KEYS: string[] = Array.from(
  { length: Math.max(...PAGE_SIZES) },
  (_unused, index) => `ghost-row-${index}`,
)

export const ROW_ACTIONS_REVEAL: string =
  'opacity-0 transition-hover group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 any-pointer-coarse:opacity-100'

export const ROW_ACTIONS_TRIGGER_REVEAL: string = `${ROW_ACTIONS_REVEAL} translate-x-1 group-hover/row:translate-x-0 focus-visible:translate-x-0 data-[state=open]:translate-x-0 any-pointer-coarse:translate-x-0`

export const DESTRUCTIVE_ITEM: string =
  '[--menu-destructive:var(--destructive)] dark:[--menu-destructive:oklch(from_var(--destructive)_max(l,0.7)_c_h)] text-[color:var(--menu-destructive)] focus:text-[color:var(--menu-destructive)] [&_svg]:fill-current'

export const BULK_BAR_DESTRUCTIVE: string = `${DESTRUCTIVE_ITEM} hover:text-[color:var(--menu-destructive)]`

export const BULK_BAR_GLYPH_BUTTON: string =
  'shrink-0 gap-1.5 text-support font-normal hover:bg-[var(--glass-fill)]'

export const WARNING_ITEM: string =
  'text-amber-600 focus:text-amber-600 dark:text-amber-500 dark:focus:text-amber-500 [&_svg]:fill-current'

export const TONES: Record<
  Tone,
  { icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  empty: { icon: Tray, className: 'text-muted-foreground' },
  search: { icon: MagnifyingGlass, className: 'text-muted-foreground' },
  denied: { icon: Prohibit, className: 'text-amber-600 dark:text-amber-500' },
  error: { icon: WarningCircle, className: 'text-red-600 dark:text-red-500' },
}

export const ENTITY_AVATAR_COLORS: string[] = ['#0a0a0a', '#262626', '#525252', '#a3a3a3', '#e5e5e5']

export const ENTITY_AVATAR_VARIANT: Record<EntityKind, EntityAvatarVariant> = {
  person: ENTITY_AVATAR_VARIANTS.BEAM,
  org: ENTITY_AVATAR_VARIANTS.BAUHAUS,
}

export const AVATAR_FALLBACK_CLASS: string = 'size-full rounded-[inherit] bg-transparent p-0'

export const AVATAR_SKELETON_CLASS: string = 'size-full rounded-[inherit]'

export const AVATAR_PHOTO_CLASS: string =
  'absolute inset-0 size-full rounded-[inherit] object-cover transition-opacity duration-150'

export const AVATAR_PHOTO_HIDDEN_CLASS: string = 'opacity-0'

export const NOTICE_TEXT_CLASS: string = 'min-w-48 flex-1'

export const FILE_TILE_CLASS: string =
  'bg-muted/60 flex max-w-[240px] items-center gap-2 rounded-xl border py-1 pl-1 pr-1.5'

export const FILE_TILE_THUMB_CLASS: string =
  'bg-background relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border'

export const FILE_TILE_PREVIEW_CLASS: string = 'size-full object-cover'

export const FILE_TILE_PLAY_CLASS: string =
  'pointer-events-none absolute size-3.5 text-white drop-shadow-sm'

export const FILE_TILE_REMOVE_CLASS: string =
  'text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:ring-ring flex size-6 shrink-0 items-center justify-center rounded-control-inset transition-hover focus-visible:outline-none focus-visible:ring-2'

export const VIDEO_POSTER_FRAGMENT: string = '#t=0.1'

export const MAC: Record<string, string> = {
  mod: '⌘',
  meta: '⌘',
  cmd: '⌘',
  command: '⌘',
  ctrl: '⌃',
  control: '⌃',
  alt: '⌥',
  option: '⌥',
  shift: '⇧',
}

export const PC: Record<string, string> = {
  mod: 'Ctrl',
  meta: 'Ctrl',
  cmd: 'Ctrl',
  command: 'Ctrl',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
}

export const UNIVERSAL: Record<string, string> = {
  enter: '↵',
  return: '↵',
  backspace: '⌫',
  delete: '⌦',
  escape: 'Esc',
  esc: 'Esc',
  space: 'Space',
  tab: '⇥',
  up: '↑',
  arrowup: '↑',
  down: '↓',
  arrowdown: '↓',
  left: '←',
  arrowleft: '←',
  right: '→',
  arrowright: '→',
}

export const SPOKEN: Record<string, string> = {
  '/': 'Slash',
  mod: 'Command',
  meta: 'Command',
  cmd: 'Command',
  command: 'Command',
  ctrl: 'Control',
  control: 'Control',
  alt: 'Alt',
  option: 'Option',
  shift: 'Shift',
  enter: 'Enter',
  return: 'Enter',
  backspace: 'Backspace',
  delete: 'Delete',
  escape: 'Escape',
  esc: 'Escape',
  space: 'Space',
  tab: 'Tab',
}

export const MODIFIERS: Set<string> = new Set([
  'mod',
  'meta',
  'cmd',
  'command',
  'ctrl',
  'control',
  'alt',
  'option',
  'shift',
])

export const SHORTCUT_MODIFIER_ALIASES: Record<string, string> = {
  mod: 'mod',
  meta: 'mod',
  cmd: 'mod',
  command: 'mod',
  ctrl: 'mod',
  control: 'mod',
  alt: 'alt',
  option: 'alt',
  shift: 'shift',
}

export const SHORTCUT_MODIFIER_ORDER: string[] = ['mod', 'alt', 'shift']

export const MENU_SHORTCUT_MARK_SELECTOR: string = '[data-menu-shortcut]'

export const MENU_ITEM_SELECTOR: string =
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'

export const SCROLL_EDGE_TOLERANCE_PX: number = 2

export const SCROLL_TRAP_SLACK_PX: number = 1

export const SCROLL_TRAP_OVERFLOWS: string[] = ['auto', 'scroll']

export const SCROLL_TRAP_POSITIONS: string[] = ['sticky', 'fixed']

export const SCROLL_FADE_CLASS: string =
  '[--fade-top:0px] [--fade-bottom:0px] data-[fade-top]:[--fade-top:32px] data-[fade-bottom]:[--fade-bottom:32px] [mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-top),black_calc(100%_-_var(--fade-bottom)),transparent)]'

export const SCROLL_FADE_AREA_CLASS: string = `min-h-0 scroll-py-8 overflow-y-auto overscroll-contain ${SCROLL_FADE_CLASS}`

export const SCROLL_FADE_X_CLASS: string =
  '[--fade-left:0px] [--fade-right:0px] data-[fade-left]:[--fade-left:24px] data-[fade-right]:[--fade-right:24px] [mask-image:linear-gradient(to_right,transparent,black_var(--fade-left),black_calc(100%_-_var(--fade-right)),transparent)]'

export const SCROLL_FADE_REACHED_CLASS: string =
  'focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-inset'

export const SCROLL_FADE_X_AREA_CLASS: string = `min-w-0 scroll-px-6 overflow-x-auto overflow-y-hidden overscroll-x-contain ${SCROLL_FADE_X_CLASS}`

export const MENU_SIDE_OFFSET: number = 8

export const MENU_BELOW_MARGIN: number = 12

export const MENU_BELOW_PADDING: MenuBelowPadding = {
  top: MENU_BELOW_MARGIN,
  right: MENU_BELOW_MARGIN,
  bottom: -10000,
  left: MENU_BELOW_MARGIN,
}

export const MENU_SUB_SIDE_OFFSET: number = MENU_SIDE_OFFSET + 6

export const MENU_SUB_ALIGN_OFFSET: number = -5

export const MENU_COLLISION_PADDING: number = 8

export const MENU_POINTER_PLACEMENT: MenuPointerPlacement = {
  side: 'right',
  align: 'start',
  sideOffset: 2,
  alignOffset: 0,
}

export const MENU_CONTENT_RADIUS: string = 'rounded-xl'

export const PLACEHOLDER_INERT_CLASS: string = 'pointer-events-none cursor-default select-none'

export const MENU_ITEM_RADIUS: string = 'rounded-lg'

export const MENU_ITEM_GAP: string = 'space-y-0.5'

export const MENU_GROUP_LABEL_CLASS: string =
  'text-muted-foreground text-[11px] font-medium uppercase tracking-[0.1em]'

export const TOOLTIP_SURFACE_CLASS: string =
  'bg-foreground border border-transparent dark:border-white/25 dark:bg-neutral-700'

export const TOOLTIP_ARROW_CLASS: string = 'fill-foreground dark:fill-neutral-700'

export const TOOLTIP_ARROW_EDGE_CLASS: string = 'fill-none stroke-transparent dark:stroke-white/25'

export const TOOLTIP_LOOKS: TooltipLooks = {
  DEFAULT: 'default',
  DETAIL: 'detail',
  EDGE: 'edge',
}

export const MENU_MOTION_CLASS: string = 'menu-liquid'

export const ICON_LIFT_CLASS: string =
  'transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover/nav:-rotate-6 motion-safe:group-hover/nav:scale-[1.15] motion-safe:group-focus-visible/nav:-rotate-6 motion-safe:group-focus-visible/nav:scale-[1.15] motion-safe:group-data-[highlighted]/nav:-rotate-6 motion-safe:group-data-[highlighted]/nav:scale-[1.15]'

export const MENU_ITEM_ICON_LIFT: string =
  '[&>svg:first-child]:transition-transform [&>svg:first-child]:duration-300 [&>svg:first-child]:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:data-[highlighted]:[&>svg:first-child]:-rotate-6 motion-safe:data-[highlighted]:[&>svg:first-child]:scale-[1.15]'

export const MENU_ITEM_UNAVAILABLE: string = 'aria-disabled:opacity-45'

export const CHECKBOX_BOX: string =
  'border-primary bg-card inline-flex size-4 shrink-0 items-center justify-center rounded-sm border transition-none'

export const CHECKBOX_BOX_ON: string = 'bg-primary text-primary-foreground'

export const CHECKBOX_UNAVAILABLE: string = 'aria-disabled:cursor-default aria-disabled:opacity-45'

export const MENU_ITEM_CHECKED: string = 'data-[state=checked]:bg-[var(--accent-wash)]/55'

export const NESTED_LAYER_ATTR: string = 'data-nested-layer'

export const NESTED_LAYER_SELECTOR: string = `[${NESTED_LAYER_ATTR}]`

export const REVEAL_DISTANCE: number = 16

export const REVEAL_DURATION: number = 0.6

export const REVEAL_MARGIN: string = '100000px 0px -40px 0px'

export const REVEAL_STAGGER: number = 0.06

export const REVEAL_STAGGER_CAP: number = 3

export const REVEAL_EASE: BezierDefinition = [0.22, 1, 0.36, 1]

export const REVEAL_UNIT: string = 's'

export const REVEAL_LENGTH_UNIT: string = 'px'

export const REVEAL_ATTRIBUTE: string = 'data-reveal'

export const REVEAL_WHENS: RevealWhens = {
  LOAD: 'load',
  SEEN: 'seen',
}

export const REVEAL_STATES: RevealStates = {
  LOAD: 'load',
  REST: 'rest',
  WAIT: 'wait',
  SHOW: 'show',
}

export const TAGS: RevealTags = {
  div: 'div',
  section: 'section',
  article: 'article',
  aside: 'aside',
  header: 'header',
  footer: 'footer',
  ul: 'ul',
  ol: 'ol',
  li: 'li',
  span: 'span',
  p: 'p',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  figure: 'figure',
  thead: 'thead',
  tbody: 'tbody',
  tr: 'tr',
}

export const TRAVEL: RevealTravel = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  still: { x: 0, y: 0 },
}

export const INPUT_MODALITY_ATTRIBUTE: string = 'data-input'

export const INPUT_MODALITIES: InputModalities = {
  POINTER: 'pointer',
  KEYBOARD: 'keyboard',
}

export const POINTER_KINDS: PointerKinds = {
  MOUSE: 'mouse',
  PEN: 'pen',
  TOUCH: 'touch',
}

export const KEYBOARD_MODALITY_KEYS: ReadonlySet<string> = new Set([
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
])

export const SCRIM_CLASS: string = 'bg-black/50 backdrop-blur-sm'

export const DIALOG_MAX_HEIGHT_CLASS: string = 'max-h-[min(40rem,calc(100dvh-4rem))]'

export const FRAME_RADIUS: string = 'rounded-[18px] ds:rounded-xl'

export const CODE_FOLD_FROM_LINES: number = 32

export const CODE_FOLD_CLASS: string = 'max-h-80 print:max-h-none'

export const TERMINAL_PROMPT: string = '$ '

export const TERMINAL_LINES_CLASS: string = 'min-w-0 px-4 leading-[1.7]'

export const TERMINAL_JSON_LINE: RegExp = /^\s*[{}[\]"]/

export const TERMINAL_REQUEST_LINE: RegExp = /^(?:GET|POST|PATCH|PUT|DELETE) /

export const DIALOG_OUTER_BOX_UTILITY_PATTERN: RegExp =
  /^-?(?:(?:size|w|h|min-w|max-w|min-h|max-h|z|inset(?!-shadow|-ring)|top|right|bottom|left|start|end|translate|m[xytrblse]?)-|(?:static|fixed|absolute|relative|sticky)$)/

export const PAGINATION_SIBLINGS: number = 1

export const PAGINATION_MAX_NUMBERS: number = 7

export const DOCS_LINK_INLINE_CLASS: string = 'text-support'

const STATUS_TONE_BASE: string = 'gap-1 text-[11px] font-medium'

export const STATUS_TONE: Record<StatusTone, string> = {
  good: `${STATUS_TONE_BASE} border-emerald-500/40 text-emerald-700 dark:text-emerald-400`,
  warn: `${STATUS_TONE_BASE} border-amber-500/40 text-amber-700 dark:text-amber-500`,
  muted: `${STATUS_TONE_BASE} border-foreground/25 text-muted-foreground dark:text-muted-foreground`,
  bad: `${STATUS_TONE_BASE} border-rose-500/40 text-rose-700 dark:text-rose-400`,
}

export const TOAST_ICON: string = 'size-4'

const TOAST_ICON_BUTTON_CLASS: string =
  'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center self-center rounded-md text-muted-foreground transition-hover hover:bg-[var(--glass-fill)] hover:text-foreground'

export const TOAST_CLOSE_BUTTON_CLASS: string = `order-last ${TOAST_ICON_BUTTON_CLASS}`

export const TOAST_ACTION_BUTTON_CLASS: string =
  'inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 self-center rounded-md px-2 text-xs font-medium text-foreground transition-hover hover:bg-[var(--glass-fill)]'

export const TOAST_STACK_GAP_PX: number = 7

export const TOAST_DURATION_MS: number = 6000

export const DATA_TABLE_ROW_LINK_CLASS: string =
  'cursor-pointer outline-none after:absolute after:inset-0 after:content-[""] focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset'

export const DATA_TABLE_SELECT_CELL: string = 'w-px whitespace-nowrap pl-4 pr-1 text-left leading-none'

export const DATA_TABLE_HEAD_ROW_CLASS: string =
  'text-muted-foreground border-b text-xs leading-4 [--row-fill:var(--card)]'

export const DATA_TABLE_GRIDDED_HEAD_ROW_CLASS: string = `${TABLE_STAMPED_HEAD_CLASS} [--row-fill:var(--card)]`

export const DATA_TABLE_ROW_HOVER_CLASS: string =
  'hover:bg-accent/50 hover:[--row-fill:color-mix(in_oklab,var(--accent)_50%,var(--background))]'

export const DATA_TABLE_ROW_PICKED_CLASS: string =
  'bg-accent/40 [--row-fill:color-mix(in_oklab,var(--accent)_40%,var(--background))]'

export const FIELD_ERROR_CLASS: string =
  'mt-1.5 text-caption leading-4 text-red-600 ds:text-danger-text'

export const FIELD_ERROR_COMPACT_CLASS: string =
  'text-[11px] leading-snug text-red-600 ds:text-danger-text'

export const REQUIRED_MARK_CLASS: string = 'text-destructive ml-0.5'

export const BLOCKED_CONTROL_CLASS: string = 'opacity-50'

export const FIELD_ERROR_MOTION_CLASS: string =
  'transition-[opacity,translate] duration-200 ease-out will-change-[opacity,translate] ' +
  'opacity-0 -translate-y-1 ' +
  'data-[visible=true]:opacity-100 data-[visible=true]:translate-y-0 ' +
  'motion-reduce:transition-none motion-reduce:translate-y-0'

export const FIELD_ERROR_COLLAPSE_CLASS: string =
  'grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out ' +
  'data-[visible=true]:grid-rows-[1fr] motion-reduce:transition-none'

export const NAVIGATION_MENU_ITEM_TITLE_CLASS: string = 'text-foreground text-support font-medium leading-5'

export const NAVIGATION_MENU_LIST_ITEM_CLASS: string =
  'group/item group/nav flex select-none items-start gap-3 px-4 py-2 no-underline transition-hover'

export const CONTROL_BOX_CLASS: string = 'border-input bg-card rounded-control border'

export const CONTROL_TRIGGER_CLASS: string = `${CONTROL_BOX_CLASS} text-foreground data-placeholder:text-muted-foreground flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-hover hover:bg-accent data-[state=open]:bg-accent disabled:pointer-events-none disabled:cursor-default disabled:opacity-50 aria-invalid:border-destructive/60 aria-invalid:focus-visible:ring-destructive/30 [&>[data-select-value]]:line-clamp-1`

export const CONTROL_TRIGGER_SIZES: ControlTriggerSizes = {
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
}

export const MENU_SECTION_TONES: MenuSectionTones = {
  FILTER: 'filter',
  GROUP: 'group',
  STAMP: 'stamp',
}

export const CONTROL_TRIGGER_WIDTHS: ControlTriggerWidths = {
  FILL: 'fill',
  FILTER: 'filter',
  FIT: 'fit',
}

export const CONTROL_TRIGGER_SIZE_CLASSES: Record<ControlTriggerSize, string> = {
  [CONTROL_TRIGGER_SIZES.SM]: 'h-[calc(2rem+var(--control-grow))] px-3 text-sm',
  [CONTROL_TRIGGER_SIZES.MD]: 'h-[calc(2.25rem+var(--control-grow))] px-3 text-sm',
  [CONTROL_TRIGGER_SIZES.LG]: 'h-11 px-4 text-[15px]',
}

export const CONTROL_TRIGGER_WIDTH_CLASSES: Record<ControlTriggerWidth, string> = {
  [CONTROL_TRIGGER_WIDTHS.FILL]: 'w-full',
  [CONTROL_TRIGGER_WIDTHS.FILTER]: 'w-44 max-sm:w-auto max-sm:min-w-36 max-sm:flex-1',
  [CONTROL_TRIGGER_WIDTHS.FIT]: 'w-auto shrink-0',
}

export const CONTROL_TRIGGER_ICON_ONLY_CLASSES: Record<ControlTriggerSize, string> = {
  [CONTROL_TRIGGER_SIZES.SM]: 'size-[calc(2rem+var(--control-grow))] justify-center gap-0 px-0',
  [CONTROL_TRIGGER_SIZES.MD]: 'size-[calc(2.25rem+var(--control-grow))] justify-center gap-0 px-0',
  [CONTROL_TRIGGER_SIZES.LG]: 'size-11 justify-center gap-0 px-0',
}

export const CONTROL_TRIGGER_ICON_CLASS: string = 'text-muted-foreground size-3.5 shrink-0'

export const SEARCH_SHELL_CLASS: string = `${CONTROL_BOX_CLASS} text-muted-foreground flex h-[calc(2.25rem+var(--control-grow))] min-w-0 items-center gap-2 px-3 transition-hover`

export const SEARCH_BUTTON_CLASS: string =
  'touch-target text-muted-foreground hover:bg-muted hover:text-foreground flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-hover'

export const SEARCH_TOOLBAR_CLASS: string = 'min-w-[220px] flex-1 sm:mr-auto sm:max-w-sm'

export const FILTER_CHIP_CLASS: string = `${CONTROL_BOX_CLASS} flex h-[calc(2.25rem+var(--control-grow))] min-w-0 max-w-full items-center gap-1.5 py-1 pl-3 pr-1 text-sm`

export const FILTER_CHIP_REMOVE_CLASS: string =
  'text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:ring-ring touch-target flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control-inset transition-hover focus-visible:outline-none focus-visible:ring-2'

export const CHIP_REMOVE_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring touch-target -mr-1 shrink-0 cursor-pointer rounded-full p-0.5 [--touch-reach-x:0.75rem] [--touch-reach-y:0.75rem] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-default'

export const TAB_PANEL_ENTER_CLASS: string =
  'animate-in fade-in-0 duration-(--glass-duration) ease-(--glass-ease) motion-safe:slide-in-from-bottom-1 motion-reduce:duration-[120ms]'


export const SELECT_CARET_CLASS: string = 'text-muted-foreground ms-auto size-3 shrink-0'

export const SUBMENU_CARET_CLASS: string = 'ms-auto shrink-0 opacity-60'

export const UNIT_CARET_CLASS: string = 'size-2.5 shrink-0 opacity-60'

export const COLLAPSIBLE_CONTENT_CLASS: string =
  'data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden'

export const FAQ_LIST_CLASS: string = 'divide-y border-t border-b'

export const FAQ_GRID_CLASS: string = 'grid items-start gap-x-10 border-b md:grid-cols-2'

export const FAQ_ROW_CLASS: string = 'min-w-0 pb-2'

export const FAQ_ROW_GRID_CLASS: string = 'min-w-0 border-t pb-2'

export const FAQ_TRIGGER_CLASS: string =
  'text-foreground flex w-full cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[15px] leading-snug'

export const FAQ_SIGN_CLASS: string =
  'text-muted-foreground shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45'

export const FAQ_ANSWER_CLASS: string = 'text-muted-foreground pb-3 text-[13.5px] leading-relaxed'

export const FAQ_PANEL_CLASS: string =
  '-mt-2 grid grid-rows-[0fr] transition-[grid-template-rows] data-[state=open]:grid-rows-[1fr]'

export const FAQ_STATES: FaqStates = {
  OPEN: 'open',
  CLOSED: 'closed',
}

export const FAQ_ANSWER_WIDE_CLASS: string = 'max-w-[68ch]'

export const PAGE_SCROLL_KEEP_STATE: PageScrollState = { keepScroll: true }

export const REDUCED_MOTION_QUERY: string = '(prefers-reduced-motion: reduce)'

export const RESIZE_GRIP_CLASS: string =
  'bg-sidebar border-border text-muted-foreground relative z-10 flex h-7 w-4 shrink-0 items-center justify-center rounded-full border opacity-0 shadow-sm transition-hover group-hover/resize:opacity-100 group-focus-visible/resize:opacity-100'

export const PANEL_RESIZE_GRIP_CLASS: string = `${RESIZE_GRIP_CLASS} group-data-[separator=hover]/resize:opacity-100 group-data-[separator=active]/resize:opacity-100 group-aria-[orientation=horizontal]/resize:rotate-90`

export const RESIZABLE_UNSAVED_STORAGE: LayoutStorage = {
  getItem: () => null,
  setItem: () => undefined,
}

export const BOX_SIDES: BoxSidesSet = {
  TOP: 'top',
  RIGHT: 'right',
  BOTTOM: 'bottom',
  LEFT: 'left',
}

export const BOX_SIDE_ORDER: readonly BoxSide[] = [
  BOX_SIDES.TOP,
  BOX_SIDES.RIGHT,
  BOX_SIDES.BOTTOM,
  BOX_SIDES.LEFT,
]

export const BOX_SIDE_LABEL = (): Record<BoxSide, string> => ({
  [BOX_SIDES.TOP]: m['app.templates.option.top'](),
  [BOX_SIDES.RIGHT]: m['app.templates.option.right'](),
  [BOX_SIDES.BOTTOM]: m['app.templates.option.bottom'](),
  [BOX_SIDES.LEFT]: m['app.templates.option.left'](),
})

export const SPACING_RING_VARIANTS: SpacingRingVariants = {
  OUTER: 'outer',
  INNER: 'inner',
}

export const SPACING_UNITS: string[] = ['px', 'pt', 'em', 'rem', '%']

export const SPACING_MARGIN_KEYWORDS: string[] = ['auto']

export const DEFAULT_LENGTH_UNIT: string = 'px'

export const UNITLESS_UNIT_KEY: string = '__unitless__'

export const UNITLESS_LABEL: string = '-'

export const UNIT_STEPS: Record<string, number> = { '': 0.1, em: 0.1, rem: 0.1 }

export const COMPACT_FIELD_CLASS: string =
  'border-input bg-card focus-within:ring-ring flex h-[calc(2rem+var(--control-grow))] min-w-0 items-center rounded-lg border text-caption transition-hover focus-within:ring-1 data-[invalid=true]:border-destructive/60'

export const COMPACT_INPUT_CLASS: string =
  'placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none pointer-coarse:text-base'

export const SCRUB_HANDLE_CLASS: string =
  'text-muted-foreground hover:text-foreground flex h-full shrink-0 cursor-ew-resize touch-none select-none items-center justify-center'

export const SCRUB_VALUE_CLASS: string =
  'min-w-8 cursor-ew-resize touch-none select-none rounded px-1 py-0.5 text-center text-[11px] tabular-nums hover:bg-[var(--glass-fill)] focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-1'

export const HUE_MAX: number = 360

export const HUE_TRACK_GRADIENT: string =
  'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'

export const COLOR_AREA_OVERLAY: string =
  'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)'

export const COLOR_AREA_KEY_STEP: number = 0.01

export const COLOR_INPUT_EMPTY_HEX: string = '#000000'

export const HUE_SLIDER_CLASS: string =
  'h-3 w-full cursor-ew-resize appearance-none rounded-full [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.35)] [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.35)]'

export const COLOR_THUMB_CLASS: string =
  'pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]'

export const COLOR_SWATCH_CLASS: string = 'border-input size-5 shrink-0 rounded-md border'

export const ROW_MENU_ATTRIBUTE: string = 'data-row-menu'

export const ROW_MENU_SCOPE_SELECTOR: string = `[${ROW_MENU_ATTRIBUTE}]`

export const ROW_MENU_NATIVE_SELECTOR: string =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export const ROW_MENU_LONG_PRESS_MS: number = 500

export const ROW_MENU_LONG_PRESS_SLOP_PX: number = 5

export const ROW_MENU_RELEASE_GUARD_MS: number = 400

export const ROW_MENU_MOUSE_POINTER: string = 'mouse'

export const ROW_LINK_ATTRIBUTE: string = 'data-row-link'

export const ROW_LINK_SELECTOR: string = `[${ROW_LINK_ATTRIBUTE}]`

export const ROW_CONTROL_SELECTOR: string =
  'a[href], button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="switch"], [role="link"], [role="menuitem"], [contenteditable]:not([contenteditable="false"])'

export const PROGRESS_TONES: ProgressTones = {
  DEFAULT: 'default',
  SUCCESS: 'success',
  WARN: 'warn',
  ERROR: 'error',
}

export const TYPED_TEXT_CHARS_PER_SECOND: number = 90

export const HINT_TAP_GRACE_MS: number = 450

export const HINT_OWN_ACTION_SELECTOR: string =
  'a[href], button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"]'

export const HINT_INERT_SELECTOR: string = ':disabled, [aria-disabled="true"]'

export const DIALOG_DEFAULT_ACTION_KEYS: string[] = ['enter']

export const DIALOG_DEFAULT_ACTION_SHORTCUT: string = 'Enter'

export const DIALOG_DEFAULT_ACTION_SELECTOR: string = '[data-dialog-default-action]'

export const DIALOG_CLOSE_SELECTOR: string = '[data-dialog-close]'

export const DIALOG_FIRST_FIELD_SELECTOR: string =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [role="combobox"]:not([disabled])'

export const DIALOG_ENTER_OWNER_SELECTOR: string =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"][aria-multiline="true"], [role="combobox"]:not([aria-expanded="false"]), [role="listbox"], [role="option"], [role="menu"], [role="menubar"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="tree"], [role="treeitem"], [role="grid"], [role="treegrid"]'

export const DIALOG_ENTER_CONTROL_SELECTOR: string =
  'button, a[href], summary, input[type="checkbox"], input[type="radio"], input[type="button"], input[type="submit"], input[type="reset"], input[type="file"], input[type="image"], input[type="range"], input[type="color"], [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"], [role="slider"]'

export const BUTTON_KEY_HINTS: Partial<Record<ButtonSize, ButtonKeyHint>> = {
  sm: { size: 'sm', className: 'sm:pr-1.5' },
  md: { size: 'sm', className: 'sm:pr-2' },
  lg: { size: 'md', className: 'sm:pr-2.5' },
}

export const BUTTON_KEY_HINT_TONES: Record<ButtonVariant, KbdTone> = {
  default: 'inverted',
  destructive: 'destructive',
  outline: 'default',
  secondary: 'default',
  ghost: 'default',
  quiet: 'default',
  frame: 'ghost',
  link: 'ghost',
  main: 'default',
  brand: 'brand',
  auth: 'brand',
  brandOutline: 'brandLight',
  authOutline: 'brandLight',
  brandLight: 'brandLight',
  destructiveOutline: 'default',
  cloudflare: 'default',
  dropdownItem: 'ghost',
  rowAction: 'ghost',
}

export const OTP_CODE_LENGTH: number = 6

export const BULK_BAR_DEFAULT_INLINE_COUNT: number = 3

export const CALENDAR_DEFAULT_YEAR_RANGE: number = 10

export const DIALOG_ZERO_PADDING_PATTERN: RegExp = /\bp-0\b/

export const HINT_DEFAULT_ALIGN: NonNullable<HintProps['align']> = 'center'

export const REVEAL_DEFAULT_TAG: RevealTag = 'div'

export const REVEAL_DEFAULT_FROM: RevealFrom = 'up'

export const REVEAL_DEFAULT_WHEN: RevealWhen = 'seen'

export const SCROLL_BAR_DEFAULT_ORIENTATION: NonNullable<ScrollBarProps['orientation']> = 'vertical'

export const SELECT_CONTENT_DEFAULT_POSITION: NonNullable<Select.SelectContentProps['position']> = 'popper'

export const SEPARATOR_DEFAULT_ORIENTATION: NonNullable<Separator.SeparatorProps['orientation']> = 'horizontal'

export const SHEET_DEFAULT_SIDE: NonNullable<SheetContentProps['side']> = 'right'

export const OTP_FIRST_GROUP_SLOTS: number[] = [0, 1, 2]

export const OTP_SECOND_GROUP_SLOTS: number[] = [3, 4, 5]

export const TEXT_SHIMMER_DEFAULT_TAG: NonNullable<TextShimmerProps['as']> = 'p'

export const TEXT_SHIMMER_DEFAULT_DURATION: number = 2

export const TEXT_SHIMMER_DEFAULT_SPREAD: number = 2

export const VIRTUAL_GRID_SCROLLER: string = '[data-radix-scroll-area-viewport]'

export const VIRTUAL_GRID_OVERSCAN: number = 3

export const ROOT_FONT_SIZE_FALLBACK_PX: number = 16

export const BULK_BAR_PRESENCE_MS: number = 150

export const SLIDER_ROOT_CLASS: string =
  'relative flex h-5 w-full touch-none select-none items-center data-[disabled]:opacity-50'

export const SLIDER_TRACK_CLASS: string =
  'relative h-1 w-full grow overflow-hidden rounded-full bg-foreground/15'

export const SLIDER_RANGE_CLASS: string = 'absolute h-full bg-foreground/70 ds:bg-foreground'

export const SLIDER_THUMB_CLASS: string =
  'block size-4 cursor-grab rounded-full border border-foreground/20 bg-background shadow-sm ds:border-2 ds:border-background ds:bg-foreground transition-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-110 active:cursor-grabbing'

export const EASED_UNDERLINE_CLASS: string =
  'underline decoration-transparent underline-offset-4 transition-hover hover:decoration-current'

export const CHOICE_CHIPS_CLASS: string = 'flex flex-wrap gap-1.5'

export const CHOICE_CHIP_FACE_CLASS: string =
  'border-input bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground focus-visible:ring-ring rounded-control inline-flex h-8 items-center gap-1.5 border px-2.5 text-[13px] font-medium transition-hover focus-visible:outline-none focus-visible:ring-2 [&_svg]:size-3.5 [&_svg]:shrink-0'

export const CHOICE_CHIP_CLASS: string = `${CHOICE_CHIP_FACE_CLASS} data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background cursor-pointer disabled:pointer-events-none disabled:opacity-50`

export const CHOICE_LINK_CLASS: string = `${CHOICE_CHIP_FACE_CLASS} aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background whitespace-nowrap no-underline`

export const QR_CODE_OPTIONS: QrCodeGenerateOptions = { ecc: 'M', border: 4 }

export const QR_CODE_CLASS: string = 'size-48 shrink-0 rounded-lg border bg-white text-black'
