import type {
  FeatureTones,
  StepListSizes,
  StickerSizes,
  StickerTilts,
  ToneTagSizes,
} from '#ui/types/interfaces/tones'
import type { StepListSize, StickerSize, StickerTilt, ToneTagSize } from '#ui/types/types/tones'

export const FEATURE_TONES: FeatureTones = {
  NEUTRAL: 'neutral',
  BLUE: 'blue',
  VIOLET: 'violet',
  GREEN: 'green',
  AMBER: 'amber',
  CLOUDFLARE: 'cloudflare',
  AMAZON_SES: 'amazon-ses',
  PLATFORM: 'platform',
}

export const TONE_TAG_SIZES: ToneTagSizes = {
  SM: 'sm',
  MD: 'md',
  AUTO: 'auto',
}

export const STICKER_SIZES: StickerSizes = {
  MD: 'md',
  LG: 'lg',
}

export const STICKER_TILTS: StickerTilts = {
  NONE: 'none',
  LEFT: 'left',
  RIGHT: 'right',
}

export const TONE_TAG_SHAPE_CLASS: string =
  '[clip-path:polygon(0_0,calc(100%-0.75rem)_0,100%_50%,calc(100%-0.75rem)_100%,0_100%)]'

export const TONE_TAG_FACE_CLASSES: Record<ToneTagSize, string> = {
  [TONE_TAG_SIZES.SM]: 'gap-1.5 py-[3px] pl-[3px] pr-4 text-[13px]',
  [TONE_TAG_SIZES.MD]: 'gap-2 py-1 pl-1 pr-5 text-[15px]',
  [TONE_TAG_SIZES.AUTO]:
    'gap-1.5 py-[3px] pl-[3px] pr-4 text-[13px] sm:gap-2 sm:py-1 sm:pl-1 sm:pr-5 sm:text-[15px]',
}

export const TONE_TAG_TILE_CLASSES: Record<ToneTagSize, string> = {
  [TONE_TAG_SIZES.SM]: 'size-5 rounded-[4px] [&_svg]:size-3',
  [TONE_TAG_SIZES.MD]: 'size-6 rounded-[5px] [&_svg]:size-3.5',
  [TONE_TAG_SIZES.AUTO]:
    'size-5 rounded-[4px] [&_svg]:size-3 sm:size-6 sm:rounded-[5px] sm:[&_svg]:size-3.5',
}

export const TONE_TAG_LINK_CLASS: string =
  'focus-visible:ring-ring inline-flex rounded-sm no-underline outline-none transition-hover focus-visible:ring-2 motion-safe:hover:-translate-y-px'

export const TONE_TAG_BRAND_CLASS: string = 'bg-gray-a3 text-foreground [&_svg]:size-4'

export const STICKER_FACE_CLASSES: Record<StickerSize, string> = {
  [STICKER_SIZES.MD]: 'gap-2.5 px-2.5 py-1.5',
  [STICKER_SIZES.LG]: 'gap-3 py-2 pl-2.5 pr-3.5',
}

export const STICKER_TILE_CLASSES: Record<StickerSize, string> = {
  [STICKER_SIZES.MD]: 'size-8 rounded-[5px] [&_svg]:size-[18px]',
  [STICKER_SIZES.LG]: 'size-10 rounded-[6px] [&_svg]:size-[23px]',
}

export const STICKER_VALUE_CLASSES: Record<StickerSize, string> = {
  [STICKER_SIZES.MD]: 'text-[15px] leading-5',
  [STICKER_SIZES.LG]: 'text-[18px] leading-6',
}

export const STICKER_TILT_CLASSES: Record<StickerTilt, string> = {
  [STICKER_TILTS.NONE]: '',
  [STICKER_TILTS.LEFT]: '-rotate-3',
  [STICKER_TILTS.RIGHT]: 'rotate-2',
}

export const EDGE_SURFACE_CLASS: string =
  'bg-card text-foreground border-tone-edge rounded-md border-2 shadow-[3px_4px_0_0_var(--tone-edge)]'

export const STRIP_LABEL_CLASS: string = 'text-xs font-medium uppercase tracking-[0.14em]'

export const EDGE_GLASS_FILL_CLASS: string =
  '[--glass-fill:color-mix(in_oklab,var(--foreground)_5%,transparent)]'

export const EDGE_MENU_CLASS: string = `${EDGE_SURFACE_CLASS} ${EDGE_GLASS_FILL_CLASS} space-y-0 overflow-hidden p-0 ds:shadow-[3px_4px_0_0_var(--tone-edge)]`

export const FIGURE_TAB_LINE_CLASS: string = 'bg-tone bottom-0 rounded-none'

export const FIGURE_TABS_ROW_CLASS: string = 'bg-border flex gap-px'

export const FIGURE_TAB_CELL_CLASS: string =
  'group/tab group/nav relative flex h-14 min-w-0 cursor-pointer items-center gap-3 px-4 text-left outline-none transition-hover sm:h-16 sm:flex-1 sm:px-5'

export const FIGURE_TAB_CELL_ACTIVE_CLASS: string = 'bg-card text-foreground flex-1 cursor-default'

export const FIGURE_TAB_CELL_IDLE_CLASS: string =
  'bg-background text-muted-foreground hover:bg-card hover:text-foreground focus-visible:bg-card focus-visible:text-foreground'

export const FIGURE_TAB_TILE_CLASS: string =
  'flex size-8 shrink-0 items-center justify-center rounded-[7px] transition-hover [&_svg]:size-[18px]'

export const FIGURE_TAB_TILE_ACTIVE_CLASS: string =
  'bg-tone text-tone-on shadow-[0_2px_0_0_var(--tone-edge)]'

export const FIGURE_TAB_TILE_IDLE_CLASS: string =
  'bg-gray-a3 text-muted-foreground group-hover/tab:text-foreground'

export const FIGURE_TAB_LABEL_CLASS: string =
  'min-w-0 truncate text-[15px] font-medium tracking-[-0.01em] sm:text-[17px]'

export const FIGURE_TAB_CELL_OFF_CLASS: string =
  'bg-background text-muted-foreground cursor-default'

export const FIGURE_TAB_TILE_OFF_CLASS: string = 'bg-gray-a3 text-muted-foreground'

export const FIGURE_TABS_RAIL_CLASS: string = 'bg-border grid grid-cols-2 gap-px sm:grid-cols-1'

export const FIGURE_TAB_CELL_RAIL_CLASS: string =
  'h-11 w-full gap-2.5 px-3.5 sm:h-10 sm:px-3.5'

export const FIGURE_TAB_LABEL_RAIL_CLASS: string =
  'text-[13.5px] tracking-normal sm:text-[13.5px]'

export const FIGURE_TAB_TILE_RAIL_CLASS: string = 'size-6 rounded-[5px] [&_svg]:size-3.5'

export const FIGURE_TAB_LINE_RAIL_CLASS: string =
  'sm:inset-y-0 sm:right-auto sm:h-auto sm:w-0.5'

export const FIGURE_TABS_ROOMY: number = 4

export const FIGURE_TAB_CELL_CROWDED_ACTIVE_CLASS: string =
  'flex-none gap-2 px-3 sm:flex-none sm:gap-3 sm:px-5 lg:min-w-max lg:flex-1 lg:px-4 xl:px-5'

export const FIGURE_TAB_CELL_CROWDED_IDLE_CLASS: string =
  'flex-1 justify-center px-0 sm:px-0 lg:min-w-max lg:justify-start lg:px-4 xl:px-5'

export const FIGURE_LINK_ITEM_CLASS: string = 'flex min-w-0 sm:flex-1'

export const FIGURE_LINKS_WRAPPED_ROW_CLASS: string =
  'bg-border grid grid-cols-2 gap-px sm:grid-cols-4'

export const FIGURE_LINKS_WRAPPED_COLUMNS: number = 4

export const FIGURE_LINKS_WRAPPED_COLUMNS_NARROW: number = 2

export const FIGURE_LINKS_FILLER_CLASS: string = 'bg-background max-sm:hidden'

export const FIGURE_LINKS_FILLER_NARROW_CLASS: string = 'bg-background sm:hidden'

export const FIGURE_LINK_CELL_CLASS: string = 'w-full no-underline max-sm:gap-2 max-sm:px-3'

export const FIGURE_LINK_TILE_CLASS: string = 'max-sm:size-7 max-sm:[&_svg]:size-4'

export const FIGURE_LINK_TEXT_CLASS: string =
  'flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-3'

export const FIGURE_LINK_TEXT_WRAPPED_CLASS: string =
  'flex min-w-0 flex-1 flex-col lg:flex-row lg:items-center lg:gap-3'

export const FIGURE_LINK_META_WRAPPED_CLASS: string =
  'text-muted-foreground truncate font-mono text-[11px] leading-4 tabular-nums sm:text-xs lg:ml-auto'

export const FIGURE_LINK_META_CLASS: string =
  'text-muted-foreground truncate font-mono text-[11px] leading-4 tabular-nums sm:ml-auto sm:text-xs'

export const EDGE_MENU_ITEM_CLASS: string =
  'items-start gap-3 rounded-none border-t px-3.5 py-2.5 first:border-t-0'

export const EDGE_MENU_CHOICE_CLASS: string = `${EDGE_MENU_ITEM_CLASS} pr-9`

export const EDGE_MENU_STAMP_ROW_CLASS: string = 'border-b px-3.5 py-2'

export const EDGE_MENU_STAMP_LABEL_CLASS: string = `${STRIP_LABEL_CLASS} text-muted-foreground text-[11px] leading-4`

export const TONE_TILE_GROUP_CLASS: string = 'group/tile'

export const TONE_TILE_LIVELY_CLASS: string =
  'transition-hover group-hover/tile:shadow-[3px_3px_0_0_var(--tone-edge)] group-focus-within/tile:shadow-[3px_3px_0_0_var(--tone-edge)] motion-safe:group-hover/tile:-translate-x-0.5 motion-safe:group-hover/tile:-translate-y-0.5 motion-safe:group-focus-within/tile:-translate-x-0.5 motion-safe:group-focus-within/tile:-translate-y-0.5 motion-safe:group-hover/tile:[&_svg]:animate-tile-wiggle'

export const TONE_CELL_CORNER_CLASS: string =
  'text-tone absolute right-0 top-0 size-12 opacity-0 transition-hover group-hover/tile:opacity-100 group-focus-within/tile:opacity-100'

export const DOT_GROUND_CLASS: string =
  'bg-[radial-gradient(var(--gray-a6)_1px,transparent_1px)] [background-size:14px_14px]'

export const TICK_GROUND_CLASS: string =
  'bg-[repeating-linear-gradient(to_right,var(--border)_0,var(--border)_1px,transparent_1px,transparent_14px)]'

export const TABLE_FRAME_CLASS: string = 'bg-card rounded-surface min-w-0 overflow-hidden border'

export const TABLE_FLUSH_FRAME_CLASS: string = 'bg-background min-w-0 overflow-hidden'

export const TABLE_SCROLL_FRAME_CLASS: string =
  'focus-visible:ring-ring overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset'

export const TABLE_SCROLL_WIDTH_CLASS: string = 'min-w-89'

export const TABLE_SCROLL_COLUMNS: number = 5

export const TABLE_FLUSH_EDGE_CLASS: string =
  'first:pl-6 last:pr-6 sm:first:pl-10 sm:last:pr-10 lg:first:pl-16 lg:last:pr-16'

export const TABLE_FLUSH_INSET_CLASS: string = 'px-6 sm:px-10'

export const TABLE_HEAD_ROW_CLASS: string = `${DOT_GROUND_CLASS} border-b`

export const TABLE_HEAD_CELL_CLASS: string = `${STRIP_LABEL_CLASS} text-foreground py-3 text-left align-bottom text-[11px] leading-4 [&:not(:first-child)]:border-l`

export const TABLE_ROW_CLASS: string = 'border-t align-top first:border-t-0'

export const TABLE_ROW_LINKED_CLASS: string =
  'hover:bg-foreground/[0.03] focus-within:bg-foreground/[0.03] relative transition-hover'

export const TABLE_RAISED_CELL_CLASS: string = 'relative z-[1]'

export const TABLE_CELL_CLASS: string = 'py-3 [&:not(:first-child)]:border-l'

export const TABLE_LEAD_CELL_CLASS: string = 'text-foreground font-medium'

export const TABLE_WIDE_AREA_CLASS: string =
  'focus-visible:ring-ring rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset data-[fade-left]:[--fade-left:0px]'

export const TABLE_WIDE_LEAD_CLASS: string =
  "bg-card sticky left-0 z-[1] max-sm:max-w-36 max-sm:whitespace-normal after:absolute after:inset-y-0 after:-right-px after:w-px after:bg-border after:content-['']"

export const TABLE_STAMPED_CLASS: string =
  '[&_td:not(:first-child)]:border-l [&_th:not(:first-child)]:border-l'

export const TABLE_STAMPED_HEAD_CLASS: string = `${TABLE_HEAD_ROW_CLASS} ${STRIP_LABEL_CLASS} text-foreground text-[11px] leading-4`

export const TABLE_GROUP_CLASS: string = `${DOT_GROUND_CLASS} ${STRIP_LABEL_CLASS} text-muted-foreground px-4 py-2 text-left text-[11px] leading-4`

export const BAND_GRID_CLASS: string =
  'bg-[linear-gradient(to_right,color-mix(in_oklab,var(--tone-band-ink)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--tone-band-ink)_6%,transparent)_1px,transparent_1px)] [background-size:6.75rem_6.75rem]'

export const TONE_BAND_EDGE_CLASS: string =
  'text-tone-band pointer-events-none absolute inset-y-0 hidden w-[calc(50vw-600px)] min-[1240px]:block'

export const STEP_LIST_DURATION_MS: number = 7000

export const STEP_LIST_NUMBER_WIDTH: number = 2

export const STEP_LIST_NUMBER_PAD: string = '0'

export const STEP_LIST_SIZES: StepListSizes = {
  DEFAULT: 'default',
  COMPACT: 'compact',
}

export const STEP_LIST_ITEM_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'px-6 py-6 sm:px-10 lg:px-16',
  [STEP_LIST_SIZES.COMPACT]: 'px-4 py-3.5 sm:px-5',
}

export const STEP_LIST_NUMBER_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'w-6 text-[13px]',
  [STEP_LIST_SIZES.COMPACT]: 'w-5 text-xs',
}

export const STEP_LIST_TITLE_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'text-[21px] leading-7 tracking-[-0.02em]',
  [STEP_LIST_SIZES.COMPACT]: 'text-[15px] leading-6',
}

export const STEP_LIST_ICON_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'size-5',
  [STEP_LIST_SIZES.COMPACT]: 'size-4',
}

export const STEP_LIST_DESCRIPTION_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'pl-10 text-[15px] leading-6',
  [STEP_LIST_SIZES.COMPACT]: 'pl-9 text-sm leading-6',
}

export const STEP_LIST_SENTENCE_CLASSES: Record<StepListSize, string> = {
  [STEP_LIST_SIZES.DEFAULT]: 'max-w-[38ch] pt-2',
  [STEP_LIST_SIZES.COMPACT]: 'pt-1',
}
