import { TABLE_CELL_CLASS, TABLE_HEAD_CELL_CLASS } from '@repo/ui/constants/tones'
import type { UseInViewOptions } from 'motion/react'

export const SITE_DISPLAY_CLASS: string =
  'text-foreground text-[clamp(2.25rem,4.6vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.04em]'

export const SITE_HERO_SPLIT_CLASS: string =
  'grid items-center gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'

export const SITE_HERO_STEADY_LEDE_CLASS: string = 'max-sm:min-h-[3lh] sm:min-h-[2lh]'

export const SITE_STEPS_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'

export const SITE_STEPS_REVERSED_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'

export const SITE_STEP_CYCLE_MS: number = 6400

export const SITE_FIGURE_PAD_CLASS: string = 'grid min-w-0 gap-4 p-4 pt-14 sm:p-8 sm:pt-14'

export const SITE_GATE_MARGIN: NonNullable<UseInViewOptions['margin']> = '240px 0px'

export const SITE_SAMPLES_SLOT_CLASS: string = 'min-h-[22rem]'

export const SITE_METHODS_SLOT_CLASS: string = 'min-h-[8rem]'

export const SITE_METHOD_CELL_CLASS: string = `${TABLE_CELL_CLASS} px-4 align-middle`

export const SITE_METHOD_HEAD_CLASS: string = `${TABLE_HEAD_CELL_CLASS} px-4`

export const SITE_MS_PER_DAY: number = 86_400_000

export const SITE_MS_PER_HOUR: number = 3_600_000
