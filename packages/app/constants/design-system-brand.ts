import type { DesignSystemBrandMailScheme } from '@/types/interfaces/design-system-brand'

export const DESIGN_SYSTEM_BRAND_CAPTION_CLASS: string = 'text-muted-foreground text-support leading-5'

export const DESIGN_SYSTEM_BRAND_TILE_CLASS: string =
  'flex min-h-24 flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-lg border px-6 py-5'

export const DESIGN_SYSTEM_BRAND_MARK_SIZES: string[] = ['size-4', 'size-6', 'size-8', 'size-12']

export const DESIGN_SYSTEM_BRAND_MAIL_FRAME_CLASS: string = 'block h-[540px] w-full border-0'

export const DESIGN_SYSTEM_BRAND_MAIL_SANDBOX: string = 'allow-same-origin'

export const DESIGN_SYSTEM_BRAND_MAIL_SCHEMES: DesignSystemBrandMailScheme[] = [
  { id: 'light', label: 'Light', className: '[color-scheme:light]' },
  { id: 'dark', label: 'Dark', className: '[color-scheme:dark]' },
]
