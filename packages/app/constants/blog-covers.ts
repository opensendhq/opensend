import type {
  BlogCoverCodeLine,
  BlogCoverLane,
  BlogCoverRow,
  BlogCoverStickerSlot,
  BlogCoverWindowRow,
} from '@/types/interfaces/blog'
import { STICKER_TILTS } from '@repo/ui/constants/tones'
import type { CSSProperties } from 'react'

export const BLOG_COVER_CELL: number = 22

export const BLOG_COVER_SEED_STEP: number = 31

export const BLOG_COVER_SEED_SPAN: number = 9973

export const BLOG_COVER_ART_CLASS: string =
  'bg-tone text-tone-on relative isolate flex h-[630px] w-[1200px] shrink-0 items-center justify-center overflow-hidden'

export const BLOG_COVER_NEUTRAL_EDGE: CSSProperties = {
  '--tone-edge': 'var(--gray-9)',
} as CSSProperties

export const BLOG_COVER_FIELD_CLASS: string = 'absolute inset-0 -z-10 opacity-25'

export const BLOG_COVER_SCENE_CLASS: string = 'relative flex items-center justify-center pt-[72px]'

export const BLOG_COVER_PLATE_CLASS: string =
  'bg-card text-foreground border-tone-edge rounded-[16px] border-[3px] shadow-[10px_12px_0_0_var(--tone-edge)]'

export const BLOG_COVER_TILE_CLASS: string =
  'flex size-[104px] shrink-0 items-center justify-center rounded-[20px] [&_svg]:size-[54px]'

export const BLOG_COVER_TILE_LOUD_CLASS: string = 'bg-tone text-tone-on'

export const BLOG_COVER_TILE_QUIET_CLASS: string = 'bg-gray-3 text-foreground'

export const BLOG_COVER_TILE_SMALL_CLASS: string = 'size-[84px] rounded-[16px] [&_svg]:size-[44px]'

export const BLOG_COVER_TILE_MINI_CLASS: string = 'size-[60px] rounded-[12px] [&_svg]:size-[32px]'

export const BLOG_COVER_BAR_CLASS: string = 'block h-[18px] rounded-[6px]'

export const BLOG_COVER_WORD_CLASS: string =
  'text-[42px] font-semibold leading-none tracking-[-0.035em]'

export const BLOG_COVER_ARROW_CLASS: string =
  'bg-card text-foreground border-tone-edge flex size-[84px] shrink-0 items-center justify-center rounded-[16px] border-[3px] shadow-[6px_7px_0_0_var(--tone-edge)] [&_svg]:size-[40px]'

export const BLOG_COVER_GHOST_CLASS: string =
  'border-tone-on/45 bg-tone-on/10 text-tone-on grid size-[150px] place-items-center rounded-[16px] border-[3px] [&_svg]:size-[62px]'

export const BLOG_COVER_STICKER_SLOTS: BlogCoverStickerSlot[] = [
  {
    className: 'absolute left-[52px] top-[44px] z-40 origin-top-left scale-[2]',
    tilt: STICKER_TILTS.LEFT,
  },
  {
    className: 'absolute bottom-[50px] right-[56px] z-40 origin-bottom-right scale-[2]',
    tilt: STICKER_TILTS.RIGHT,
  },
]

export const BLOG_COVER_QUIET_ROWS: BlogCoverRow[] = [
  { id: 'first', className: 'bg-gray-5 w-full' },
  { id: 'second', className: 'bg-gray-4 w-4/5' },
  { id: 'third', className: 'bg-gray-4 w-3/5' },
]

export const BLOG_COVER_LEAD_ROWS: BlogCoverRow[] = [
  { id: 'first', className: 'bg-tone w-3/5' },
  { id: 'second', className: 'bg-gray-5 w-full' },
  { id: 'third', className: 'bg-gray-4 w-4/5' },
]

export const BLOG_COVER_STACK_STEPS: BlogCoverRow[] = [
  { id: 'top', className: 'relative z-30 -translate-x-[64px]' },
  { id: 'middle', className: 'relative z-20 -mt-[12px]' },
  { id: 'base', className: 'relative z-10 -mt-[12px] translate-x-[64px]' },
]

export const BLOG_COVER_WINDOW_DOTS: BlogCoverRow[] = [
  { id: 'first', className: 'bg-gray-7' },
  { id: 'second', className: 'bg-gray-6' },
  { id: 'third', className: 'bg-gray-5' },
]

export const BLOG_COVER_WINDOW_MARKS: string[] = ['first', 'second', 'third', 'fourth']

export const BLOG_COVER_WINDOW_ROWS: BlogCoverWindowRow[] = [
  { id: 'first', dot: 'bg-tone', line: 'w-[280px]' },
  { id: 'second', dot: 'bg-tone', line: 'w-[220px]' },
  { id: 'third', dot: 'bg-gray-6', line: 'w-[310px]' },
  { id: 'fourth', dot: 'bg-tone', line: 'w-[190px]' },
  { id: 'fifth', dot: 'bg-gray-6', line: 'w-[250px]' },
]

export const BLOG_COVER_CODE_LINES: BlogCoverCodeLine[] = [
  {
    id: 'first',
    className: '',
    tokens: [
      { id: 'a', className: 'bg-tone w-[92px]' },
      { id: 'b', className: 'bg-gray-11 w-[168px]' },
      { id: 'c', className: 'bg-gray-6 w-[74px]' },
    ],
  },
  {
    id: 'second',
    className: 'pl-[46px]',
    tokens: [
      { id: 'a', className: 'bg-gray-6 w-[118px]' },
      { id: 'b', className: 'bg-tone w-[206px]' },
    ],
  },
  {
    id: 'third',
    className: 'pl-[46px]',
    tokens: [
      { id: 'a', className: 'bg-gray-6 w-[84px]' },
      { id: 'b', className: 'bg-gray-11 w-[132px]' },
      { id: 'c', className: 'bg-gray-6 w-[96px]' },
    ],
  },
  {
    id: 'fourth',
    className: 'pl-[46px]',
    tokens: [
      { id: 'a', className: 'bg-gray-6 w-[146px]' },
      { id: 'b', className: 'bg-tone w-[88px]' },
    ],
  },
  {
    id: 'fifth',
    className: '',
    tokens: [{ id: 'a', className: 'bg-gray-11 w-[58px]' }],
  },
]

export const BLOG_COVER_BAR_STEPS: BlogCoverRow[] = [
  { id: 'first', className: 'bg-gray-4 h-[58px]' },
  { id: 'second', className: 'bg-gray-5 h-[102px]' },
  { id: 'third', className: 'bg-gray-6 h-[150px]' },
  { id: 'fourth', className: 'bg-tone h-[204px]' },
]

export const BLOG_COVER_HUB_SLOTS: BlogCoverRow[] = [
  { id: 'west', className: 'left-0 top-1/2 -translate-y-1/2' },
  { id: 'east', className: 'right-0 top-1/2 -translate-y-1/2' },
  { id: 'north', className: 'left-1/2 top-0 -translate-x-1/2' },
  { id: 'south', className: 'bottom-0 left-1/2 -translate-x-1/2' },
]

export const BLOG_COVER_LANES: BlogCoverLane[] = [
  {
    id: 'left',
    className: '-rotate-2',
    rows: [
      { id: 'first', className: 'bg-gray-5 w-full' },
      { id: 'second', className: 'bg-gray-4 w-3/4' },
      { id: 'third', className: 'bg-gray-4 w-1/2' },
    ],
  },
  {
    id: 'right',
    className: 'rotate-2',
    rows: [
      { id: 'first', className: 'bg-tone w-full' },
      { id: 'second', className: 'bg-tone w-full opacity-70' },
      { id: 'third', className: 'bg-tone w-full opacity-45' },
    ],
  },
]

export const BLOG_COVER_GRID_CELLS: string[] = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
]

export const BLOG_COVER_GRID_PICK: string = 'sixth'

export const BLOG_COVER_TALLY_ROWS: string[] = ['first', 'second', 'third', 'fourth', 'fifth']

export const BLOG_COVER_TALLY_WIDE: number = 16

export const BLOG_COVER_SQUARE_CLASS: string = 'block size-[26px] rounded-[6px]'

export const BLOG_COVER_SQUARE_EMPTY_CLASS: string = 'bg-gray-4'

export const BLOG_COVER_LINE_CLASS: string =
  'flex items-center whitespace-pre text-[74px] font-semibold leading-none tracking-[-0.045em]'

export const BLOG_COVER_LINE_PICK: number = 1

export const BLOG_COVER_LINE_PICK_CLASS: string =
  'bg-tone text-tone-on -my-3 rounded-[12px] px-3 py-3'

export const BLOG_COVER_IMAGE_CLASS: string =
  'bg-muted rounded-surface block aspect-[1200/630] w-full border object-cover'

export const BLOG_COVER_LEAD_SIZES: string = '(min-width: 800px) 736px, 100vw'

export const BLOG_COVER_ROW_SIZES: string =
  '(min-width: 1024px) 288px, (min-width: 576px) 448px, 100vw'

export const BLOG_COVER_WIDTH_UNIT: string = 'w'
