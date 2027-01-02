import { ICON_LIFT_CLASS, SCROLL_FADE_AREA_CLASS } from '#ui/constants/ui'
import type {
  IconTileSizes,
  PropertyListVariants,
  ShellContextValue,
  ShellTitleTags,
  TimelineTones,
} from '#ui/types/interfaces/shell'
import type { IconTileSize, IconTileTone, TimelineTone } from '#ui/types/types/shell'

export const TIMELINE_TONES: TimelineTones = {
  NEUTRAL: 'neutral',
  SUCCESS: 'success',
  WARNING: 'warning',
  DANGER: 'danger',
  INFO: 'info',
}

export const ICON_TILE_SIZES: IconTileSizes = {
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
}

export const INERT_SHELL: ShellContextValue = {
  collapsed: false,
  setCollapsed: () => undefined,
  mobileOpen: false,
  setMobileOpen: () => undefined,
  transitions: false,
  studio: false,
  setStudio: () => undefined,
  framed: false,
}

export const SHELL_SIDEBAR_CLASS: string =
  'bg-sidebar text-sidebar-foreground border-sidebar-border flex h-full shrink-0 flex-col border-r [@media(max-height:35rem)]:overflow-y-auto transition-[width] duration-200 ease-out motion-reduce:transition-none'

export const SHELL_SIDEBAR_WIDTH_CLASS: string = 'w-60'

export const SHELL_SIDEBAR_COLLAPSED_WIDTH_CLASS: string = 'w-14'

export const SHELL_NAV_ITEM_CLASS: string =
  'text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring aria-[current=page]:text-foreground group/nav relative isolate flex h-[calc(2rem+1.5*var(--control-grow))] w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm font-medium no-underline outline-none transition-hover focus-visible:ring-2 aria-disabled:pointer-events-none aria-disabled:opacity-50'

export const SHELL_NAV_ICON_CLASS: string = `size-4 shrink-0 ${ICON_LIFT_CLASS}`

export const SHELL_NAV_INDICATOR_CLASS: string = 'bg-accent -z-10 rounded-md'

export const SHELL_NAV_FOCUS_SELECTOR: string = 'a[href], button:not([aria-disabled="true"])'

export const SHELL_NAV_CURRENT_SELECTOR: string = 'nav [aria-current="page"]'

export const SHELL_SELECTOR: string = '[data-shell]'

export const SHELL_MAIN_SELECTOR: string = '[data-shell-main]'

export const SHELL_COLLAPSE_HOTKEY: string = 'mod+b'

export const SHELL_COLLAPSE_KEYS: string[] = ['mod', 'b']

export const SHELL_SKIP_CLASS: string =
  'bg-primary text-primary-foreground focus-visible:ring-ring ring-offset-background absolute left-3 top-3 z-50 -translate-y-16 cursor-pointer rounded-md px-3 py-2 text-sm font-medium outline-none transition-hover focus-visible:translate-y-0 focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none'

export const SHELL_NAV_LABEL_CLASS: string =
  'text-muted-foreground px-2 pb-2 text-[11px] font-medium uppercase leading-4 tracking-[0.12em]'

export const SHELL_TRIGGER_CLASS: string =
  'hover:bg-accent focus-visible:ring-ring data-[state=open]:bg-accent flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg p-1.5 text-left outline-none focus-visible:ring-2 pointer-coarse:min-h-11'

export const TIMELINE_DOT_CLASSES: Record<TimelineTone, string> = {
  [TIMELINE_TONES.NEUTRAL]: 'bg-gray-8',
  [TIMELINE_TONES.SUCCESS]: 'bg-success',
  [TIMELINE_TONES.WARNING]: 'bg-warning',
  [TIMELINE_TONES.DANGER]: 'bg-danger',
  [TIMELINE_TONES.INFO]: 'bg-info',
}

export const ICON_TILE_SIZE_CLASSES: Record<IconTileSize, string> = {
  [ICON_TILE_SIZES.SM]: 'size-7 rounded-md [&_svg]:size-3.5',
  [ICON_TILE_SIZES.MD]: 'size-9 rounded-lg [&_svg]:size-4',
  [ICON_TILE_SIZES.LG]: 'size-11 rounded-xl [&_svg]:size-5',
}

export const ICON_TILE_TONE_CLASSES: Record<IconTileTone, string> = {
  [TIMELINE_TONES.NEUTRAL]: 'border-gray-a5 bg-gray-a3 text-foreground',
  [TIMELINE_TONES.SUCCESS]: 'border-success-border bg-success-surface text-success-text',
  [TIMELINE_TONES.WARNING]: 'border-warning-border bg-warning-surface text-warning-text',
  [TIMELINE_TONES.DANGER]: 'border-danger-border bg-danger-surface text-danger-text',
  [TIMELINE_TONES.INFO]: 'border-info-border bg-info-surface text-info-text',
}

export const ICON_TILE_BRAND_CLASS: string = 'bg-background [&_svg]:size-1/2'

export const USAGE_WARN_SHARE: number = 0.8

export const COMMAND_MENU_KEYS: string[] = ['mod', 'k']

export const COMMAND_MENU_CLASS: string =
  'bg-popover text-popover-foreground shadow-overlay top-[14%] flex max-h-[min(34rem,72dvh)] translate-y-0 flex-col overflow-hidden p-0 sm:max-w-[580px]'

export const COMMAND_MENU_FIELD_WRAP_CLASS: string = 'border-b px-3 py-0'

export const COMMAND_MENU_FIELD_CLASS: string =
  'h-12 rounded-none border-0 px-1 focus-within:border-transparent md:[&_input]:text-sm [&>svg]:size-4'

export const COMMAND_MENU_LIST_CLASS: string = 'max-h-none min-h-0 flex-1 px-1.5 py-1.5'

export const COMMAND_MENU_OPTION_CLASS: string = 'h-9 rounded-md px-2.5 pointer-coarse:h-11'

export const PROPERTY_LIST_DEFAULT_COLUMNS: number = 3

export const PROPERTY_LIST_VARIANTS: PropertyListVariants = {
  GRID: 'grid',
  ROWS: 'rows',
}

export const PROPERTY_ROW_CLASS: string =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-5 py-3.5'

export const PROPERTY_ROW_COPY_CLASS: string =
  'min-w-24 max-sm:min-w-0 max-sm:px-2 max-sm:[&>span]:sr-only'

export const PROPERTY_LIST_COLUMN_CLASSES: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

export const SHELL_WIDE_QUERY: string = '(min-width: 1024px)'

export const SHELL_PANEL_PRESENCE_MS: number = 300

export const SHELL_MOTION_CLASS: string =
  'duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'

export const SHELL_PANEL_CLASS: string = `text-sidebar-foreground h-full shrink-0 overflow-clip transition-[width,opacity] ${SHELL_MOTION_CLASS}`

export const SHELL_PANEL_OPEN_CLASS: string = 'w-[400px]'

export const SHELL_PANEL_WIDE_CLASS: string = 'w-[520px]'

export const SHELL_PANEL_CLOSED_CLASS: string = 'w-0 opacity-0'

export const SHELL_PANEL_BODY_CLASS: string = 'flex h-full w-[400px] flex-col'

export const SHELL_PANEL_BODY_WIDE_CLASS: string = 'flex h-full w-[520px] flex-col'

export const SHELL_PANEL_SURFACE_CLASS: string =
  'bg-sidebar text-sidebar-foreground flex h-full min-h-0 w-full min-w-0 flex-col outline-none'

export const SHELL_PANEL_HEAD_CLASS: string =
  'flex h-12 shrink-0 items-center justify-between gap-2 pl-4 pr-2'

export const SHELL_PANEL_TITLE_CLASS: string =
  'text-foreground min-w-0 truncate text-sm font-semibold'

export const SHELL_ROOT_CLASS: string = `text-foreground bg-background relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-clip transition-[background-color] ${SHELL_MOTION_CLASS}`

export const SHELL_ROOT_FRAMED_CLASS: string = 'bg-(--shell-outer)'

export const SHELL_ROW_CLASS: string = `flex min-h-0 min-w-0 flex-1 gap-0 transition-[padding,gap] ${SHELL_MOTION_CLASS}`

export const SHELL_ROW_FRAMED_CLASS: string = 'gap-2 px-2 pt-2'

export const SHELL_MAIN_CLASS: string = `relative flex-1 outline-none ${SCROLL_FADE_AREA_CLASS}`

export const SHELL_TITLE_TAGS: ShellTitleTags = {
  PAGE: 'h1',
  PANEL: 'h3',
  FIGURE: 'div',
}

export const SHELL_PAGE_CLASS: string = 'mx-auto w-full max-w-[1320px] px-5 py-8 md:px-8'

export const SHELL_TOOLBAR_CLASS: string = 'flex flex-wrap items-center gap-2 sm:justify-end'

export const SHELL_STATUS_BAR_CLASS: string =
  'text-muted-foreground flex h-9 shrink-0 items-center justify-between gap-3 px-1 text-support leading-5'

export const SHELL_FRAME_CLASS: string = `flex min-h-0 min-w-0 flex-1 overflow-clip transition-[border-radius,box-shadow,background-color] ${SHELL_MOTION_CLASS}`

export const SHELL_FRAME_SURFACE_CLASS: string = 'bg-background ring-border ring-1'

export const SHELL_FRAME_ROUNDED_CLASS: string = 'rounded-2xl'

export const SHELL_FOOTER_CLASS: string = 'shrink-0 px-1'

export const SHELL_SIDEBAR_SLOT_CLASS: string =
  'hidden h-full min-h-0 shrink-0 grid-rows-[minmax(0,1fr)] transition-[grid-template-columns] duration-200 ease-out motion-reduce:transition-none lg:grid'

export const SHELL_SIDEBAR_SLOT_OPEN_CLASS: string = 'grid-cols-[1fr]'

export const SHELL_SIDEBAR_SLOT_TUCKED_CLASS: string = 'grid-cols-[0fr]'

export const SHELL_SIDEBAR_SLOT_BODY_CLASS: string = 'flex h-full min-h-0 min-w-0 overflow-clip'

export const STUDIO_CLASS: string = 'flex h-full min-h-0 min-w-0 flex-col'

export const STUDIO_BAR_CLASS: string = `flex min-h-13 shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2 max-sm:pointer-coarse:[--control-grow:0.25rem] transition-[padding,min-height] ${SHELL_MOTION_CLASS}`

export const STUDIO_BAR_FRAMED_CLASS: string = 'min-h-11 px-1 pt-0'

export const STUDIO_HEAD_CLASS: string = 'flex min-w-0 flex-1 basis-40 items-center gap-2'

export const STUDIO_META_CLASS: string = 'flex shrink-0 items-center gap-2 whitespace-nowrap'

export const STUDIO_ACTIONS_CLASS: string =
  'ml-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2 max-sm:gap-1.5'

export const STUDIO_ICON_ACTION_CLASS: string =
  'max-sm:w-[calc(2rem+var(--control-grow))] max-sm:px-0'

export const STUDIO_WELL_CLASS: string = 'min-h-0 flex-1'

export const STUDIO_FRAME_CLASS: string = `bg-card relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden border border-x-transparent border-b-transparent transition-[border-color,border-radius] ${SHELL_MOTION_CLASS}`

export const STUDIO_FRAME_FRAMED_CLASS: string = 'border-border rounded-2xl'

export const STUDIO_TITLE_CLASS: string =
  'text-foreground min-w-0 truncate px-1.5 text-sm font-medium leading-7'

export const STUDIO_TITLE_HOLD_CLASS: string =
  'text-foreground min-w-0 text-sm font-medium leading-7'

export const STUDIO_TITLE_BUTTON_CLASS: string =
  'hover:bg-accent focus-visible:ring-ring block max-w-full cursor-text truncate rounded-md px-1.5 pointer-coarse:leading-9 text-left outline-none transition-hover focus-visible:ring-2'

export const STUDIO_TITLE_FIELD_CLASS: string =
  'inline-grid min-w-8 max-w-full text-sm font-medium leading-7'

export const STUDIO_TITLE_MIRROR_CLASS: string =
  'invisible col-start-1 row-start-1 overflow-hidden whitespace-pre px-1.5'

export const STUDIO_TITLE_INPUT_CLASS: string =
  'bg-card text-foreground ring-input focus-visible:ring-ring col-start-1 row-start-1 h-7 w-full min-w-0 rounded-md px-1.5 outline-none ring-1 focus-visible:ring-2'

export const STUDIO_TITLE_BLANK: string = '\u00a0'

export const STUDIO_BACK_CLASS: string =
  'text-muted-foreground hover:text-foreground hover:bg-accent focus-visible:ring-ring touch-target flex h-[calc(1.75rem+var(--control-grow))] shrink-0 items-center gap-1.5 rounded-md px-1.5 text-sm font-medium no-underline outline-none transition-hover focus-visible:ring-2 [&_svg]:size-4'

export const STUDIO_TITLE_MAX: number = 120

export const STUDIO_FIGURES_CLASS: string =
  'flex min-w-0 items-center gap-x-5 gap-y-1 overflow-hidden max-sm:flex-wrap max-sm:py-2.5'

export const STUDIO_FIGURE_CLASS: string =
  'focus-visible:ring-ring flex items-baseline gap-1.5 whitespace-nowrap rounded-sm outline-none focus-visible:ring-2'

export const STUDIO_PANE_CLASS: string = 'flex h-full min-h-0 min-w-0 flex-col'

export const STUDIO_PANE_HEAD_CLASS: string =
  'flex h-11 shrink-0 items-center justify-between gap-3 border-b px-3'

export const STUDIO_PANE_TITLE_CLASS: string = 'text-foreground min-w-0 truncate text-support font-medium'

export const STUDIO_PANE_BODY_CLASS: string = 'min-h-0 min-w-0 flex-1'
