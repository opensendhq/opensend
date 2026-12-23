import { TABLE_CELL_CLASS, TABLE_HEAD_CELL_CLASS } from '@repo/ui/constants/tones'
import type { UseInViewOptions } from 'motion/react'

export const SITE_PROGRESS_CLASS: string = 'pointer-events-none sticky top-[57px] z-[39] h-0'

export const SITE_DISPLAY_CLASS: string =
  'text-foreground text-[clamp(2.25rem,4.6vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.04em]'

export const SITE_HERO_SPLIT_CLASS: string =
  'grid items-center gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'

export const SITE_HERO_STEADY_LEDE_CLASS: string = 'max-sm:min-h-[3lh] sm:min-h-[2lh]'

export const SITE_RELATED_COLUMNS: number[] = [3, 4, 2]

export const SITE_RELATED_COLUMNS_CLASSES: Record<number, string> = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

export const SITE_STEPS_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'

export const SITE_STEPS_REVERSED_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'

export const SITE_STEP_CYCLE_MS: number = 6400

export const SITE_STEPS_STAGE_CLASS: string =
  'grid min-w-0 content-start p-4 pt-14 sm:p-8 sm:pt-14'

export const SITE_STEPS_FIGURE_CLASS: string =
  'col-start-1 row-start-1 grid min-w-0 content-start [&_:where(pre)]:max-h-[13.5rem] [&_:where(pre)]:overflow-y-auto sm:[&_:where(pre)]:max-h-[18.5rem]'

export const SITE_STEPS_HELD_CLASS: string = `${SITE_STEPS_FIGURE_CLASS} invisible`

export const SITE_TABLE_CLASS: string = 'rounded-surface shadow-raised min-w-0'

export const SITE_LINKS_CLASS: string = 'flex flex-wrap items-center gap-x-6 gap-y-2'

export const SITE_CARD_CLASS: string =
  'bg-card rounded-surface shadow-raised min-w-0 border p-5 sm:p-6'

export const SITE_FIGURE_PAD_CLASS: string = 'grid min-w-0 gap-4 p-4 pt-14 sm:p-8 sm:pt-14'

export const SITE_GATE_MARGIN: NonNullable<UseInViewOptions['margin']> = '240px 0px'

export const SITE_GATE_FAR_MARGIN: NonNullable<UseInViewOptions['margin']> = '1600px 0px'

export const SITE_GATE_VIEW_CLASS: string = 'grid min-w-0'

export const SITE_SAMPLES_SLOT_CLASS: string = 'min-h-[22rem]'

export const SITE_SAMPLE_ZONE: string = 'UTC'

export const SITE_SAMPLE_NOW: number = Date.UTC(2026, 11, 22)

export const SITE_METHODS_SLOT_CLASS: string = 'min-h-[8rem]'

export const SITE_METHOD_CELL_CLASS: string = `${TABLE_CELL_CLASS} px-4 align-middle`

export const SITE_METHOD_HEAD_CLASS: string = `${TABLE_HEAD_CELL_CLASS} px-4`

export const SITE_MS_PER_DAY: number = 86_400_000

export const SITE_MS_PER_HOUR: number = 3_600_000

export const SITE_STEP_CELLS_CLASS: string = 'bg-border grid gap-px'

export const SITE_STEP_CELLS_COLUMNS: Record<number, string> = {
  3: 'lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

export const SITE_STEP_CELL_CLASS: string =
  'bg-background px-6 py-9 sm:px-10 lg:py-11 lg:first:pl-16 lg:last:pr-16'

export const SITE_STEP_CELL_TITLE_CLASS: string =
  'text-foreground mt-6 text-[19px] font-medium leading-6 tracking-[-0.02em]'

export const SITE_STEP_CELL_LINE_CLASS: string = 'text-muted-foreground mt-2 text-[15px] leading-6'

export const SITE_STEP_CELL_NUMBER_CLASS: string =
  'text-muted-foreground font-mono text-xs tabular-nums'

export const SITE_STEP_CELL_NUMBER_WIDTH: number = 2

export const SITE_STEP_CELL_NUMBER_PAD: string = '0'

export const SITE_CARD_HEAD_CLASS: string =
  'text-foreground flex items-center gap-2 border-b px-5 py-3 text-[11px] leading-4'

export const SITE_MARK_TILE_CLASS: string =
  'bg-card border-tone-edge rounded-md border-2 [&_svg]:size-6'

export const SITE_SETTING_SIGN: string = '='

export const SITE_SETTING_SENDER: string = 'hello@mail.example.com'
