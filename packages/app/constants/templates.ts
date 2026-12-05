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

export const TEMPLATE_CHIPS_CLASS: string = 'flex flex-wrap gap-2'

export const TEMPLATE_CHIP_CLASS: string =
  'text-foreground hover:bg-accent focus-visible:bg-accent aria-[current=page]:bg-foreground aria-[current=page]:text-background rounded-full border px-3 py-1 text-[13px] leading-5 no-underline outline-none transition-hover'

export const TEMPLATE_FRAME_CLASS: string =
  'mx-auto block h-[46rem] w-full rounded-lg border bg-white'

export const TEMPLATE_KIND_CLASS: string =
  'bg-card text-foreground rounded-md border px-2 py-1 font-mono text-xs'

export const TEMPLATE_TEXT_CLASS: string =
  'bg-card text-muted-foreground rounded-surface max-h-[26rem] overflow-auto whitespace-pre-wrap border p-5 font-mono text-[13px] leading-6'

export const TEMPLATE_SCHEMA_CONTEXT: string = 'https://schema.org'

export const TEMPLATE_LANGUAGE: string = 'en'

export const TEMPLATE_FEATURED_COUNT: number = 6

export const TEMPLATE_RELATED_COUNT: number = 3
