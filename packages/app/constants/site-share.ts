import { BLOG_COVER_PLATE_CLASS } from '@/constants/blog-covers'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export const SHARE_CARD_HOME_ID: string = 'home'

export const SHARE_CARD_ID_GAPS: RegExp = /[^a-z0-9]+/g

export const SHARE_CARD_ID_ENDS: RegExp = /^-+|-+$/g

export const SHARE_CARD_ID_JOIN: string = '-'

export const SHARE_CARD_TONES: FeatureTone[] = [
  FEATURE_TONES.BLUE,
  FEATURE_TONES.VIOLET,
  FEATURE_TONES.GREEN,
  FEATURE_TONES.AMBER,
]

export const SHARE_CARD_PLATE_CLASS: string = `${BLOG_COVER_PLATE_CLASS} relative flex h-[470px] w-[1040px] flex-col px-[60px] py-[52px]`

export const SHARE_CARD_BRAND_CLASS: string = 'flex items-center justify-between gap-6'

export const SHARE_CARD_LOGO_CLASS: string = 'h-[44px]'

export const SHARE_CARD_LABEL_CLASS: string =
  'bg-tone text-tone-on border-tone-edge rounded-[8px] border-2 px-4 py-1.5 font-mono text-[20px] font-medium uppercase tracking-[0.12em] shadow-[3px_4px_0_0_var(--tone-edge)]'

export const SHARE_CARD_TITLE_CLASS: string =
  'text-foreground mt-auto line-clamp-2 text-[76px] font-medium leading-[1.02] tracking-[-0.045em] text-balance'

export const SHARE_CARD_TITLE_LONG_CLASS: string =
  'text-foreground mt-auto line-clamp-3 text-[58px] font-medium leading-[1.05] tracking-[-0.04em] text-balance'

export const SHARE_CARD_TITLE_LONG_FROM: number = 34

export const SHARE_CARD_LEDE_CLASS: string =
  'text-muted-foreground mt-5 line-clamp-2 text-[28px] leading-[1.32] tracking-[-0.01em]'

export const SHARE_SHEET_CLASS: string =
  'bg-background text-foreground grid min-h-dvh justify-items-start gap-10 p-10 text-sm'
