import type { TemplateDevices } from '@/types/interfaces/templates'
import type { TemplateDevice } from '@/types/types/templates'

export const TEMPLATE_DEVICES: TemplateDevices = {
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const TEMPLATE_DEVICE_CLASSES: Record<TemplateDevice, string> = {
  [TEMPLATE_DEVICES.DESKTOP]: 'max-w-[44rem]',
  [TEMPLATE_DEVICES.PHONE]: 'max-w-[24.375rem]',
}

export const TEMPLATE_THUMB_WIDTH: number = 640

export const TEMPLATE_THUMB_HEIGHT: number = 800

export const TEMPLATE_CARD_WIDTH: number = 1200

export const TEMPLATE_CARD_HEIGHT: number = 630

export const TEMPLATE_GRID_CLASS: string =
  'grid min-w-0 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'

export const TEMPLATE_THUMB_IMAGE_CLASS: string =
  'absolute inset-0 h-full w-full object-cover object-top'

export const TEMPLATE_ALL_KINDS: string = 'all'

export const TEMPLATE_FRAME_CLASS: string =
  'mx-auto block h-[46rem] w-full rounded-lg border bg-white'

export const TEMPLATE_KIND_CLASS: string =
  'bg-card text-foreground rounded-md border px-2 py-1 font-mono text-xs'

export const TEMPLATE_TEXT_CLASS: string =
  'bg-card text-muted-foreground rounded-surface max-h-[26rem] overflow-auto whitespace-pre-wrap border p-5 font-mono text-[13px] leading-6'

export const TEMPLATE_WORDS_CLASS: string = 'mt-6 min-h-[12rem]'

export const TEMPLATE_VARIABLE_CLASS: string =
  '-my-1 inline-flex min-w-0 items-center gap-1 font-mono text-xs'

export const TEMPLATE_LIST_ID: string = 'templates'

export const TEMPLATE_WORK_ID: string = 'template'

export const TEMPLATE_LANGUAGE: string = 'en'

export const TEMPLATE_FEATURED_COUNT: number = 6

export const TEMPLATE_RELATED_COUNT: number = 3

export const TEMPLATE_NAMED_COUNT: number = 3

export const TEMPLATE_NAME_CAPITALS: RegExp = /^[A-Z]{2}/

export const TEMPLATE_LINK_CLASS: string =
  '[&_a]:text-foreground [&_a]:decoration-border [&_a]:hover:decoration-foreground [&_a]:underline [&_a]:underline-offset-4'

export const TEMPLATE_NOTES_CLASS: string =
  'bg-border grid gap-px bg-clip-padding lg:grid-cols-2'

export const TEMPLATE_NOTES_CELL_CLASS: string =
  'bg-background relative min-w-0 px-6 py-10 sm:px-10 lg:px-16 lg:py-12'

export const TEMPLATE_NOTES_TEXT_CLASS: string = `${TEMPLATE_LINK_CLASS} text-muted-foreground max-w-[56ch] text-[15px] leading-[1.7] text-pretty`

export const TEMPLATE_NOTES_LIST_CLASS: string =
  'marker:text-muted-foreground/60 list-disc space-y-2 pl-5'

export const TEMPLATE_NOTES_SUBJECT_CLASS: string =
  'text-foreground flex min-h-11 items-center justify-between gap-3 py-1.5 text-[15px] leading-6'

export const TEMPLATE_NOTE_TAG_BREAKS: RegExp = /-([a-z])/g
