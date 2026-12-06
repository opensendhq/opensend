import { BLOG_COVER_PLATE_CLASS } from '@/constants/blog-covers'
import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import type { BlogCoverStickerSlot } from '@/types/interfaces/blog'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import { FEATURE_TONES, STICKER_TILTS } from '@repo/ui/constants/tones'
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

export const SITE_SHARE_PLATFORM_IDS: string[] = [
  'email-api',
  'templates',
  'broadcasts',
  'audiences',
  'automations',
  'metrics',
]

export const SITE_SHARE_PLATFORM_LINKS: HomepageSiteLink[] = SITE_SHARE_PLATFORM_IDS.flatMap((id) =>
  HOMEPAGE_SITE_LINKS.filter((link) => link.id === id).slice(0, 1),
)

export const SITE_SHARE_STICKER_TOP_LEFT: BlogCoverStickerSlot = {
  className: 'absolute left-[52px] top-[44px] z-40 origin-top-left scale-[2]',
  tilt: STICKER_TILTS.LEFT,
}

export const SITE_SHARE_STICKER_TOP_RIGHT: BlogCoverStickerSlot = {
  className: 'absolute right-[56px] top-[44px] z-40 origin-top-right scale-[2]',
  tilt: STICKER_TILTS.RIGHT,
}

export const SITE_SHARE_CONSOLE_CLASS: string = 'absolute left-[100px] top-[176px] w-[1000px] overflow-hidden'

export const SITE_SHARE_CONSOLE_BAR_CLASS: string =
  'border-tone-edge flex items-center justify-between border-b-[3px] px-8 py-[18px]'

export const SITE_SHARE_CONSOLE_SIDE_CLASS: string =
  'border-tone-edge grid w-[340px] shrink-0 content-start gap-1 border-r-[3px] p-4'

export const SITE_SHARE_CONSOLE_ROW_CLASS: string = 'flex items-center gap-4 rounded-[12px] px-3 py-[7px]'

export const SITE_SHARE_CONSOLE_ROW_ACTIVE_CLASS: string = 'bg-gray-3'

export const SITE_SHARE_CONSOLE_TILE_CLASS: string = 'size-[40px] rounded-[10px] [&_svg]:size-[22px]'

export const SITE_SHARE_CONSOLE_NAME_CLASS: string =
  'text-foreground text-[24px] font-medium tracking-[-0.02em]'

export const SITE_SHARE_CONSOLE_MAIN_CLASS: string = 'grid min-w-0 flex-1 content-start p-8'

export const SITE_SHARE_MAIL_CLASS: string = 'border-gray-5 grid gap-4 rounded-[16px] border-2 p-7'

export const SITE_SHARE_LOGO_PLATE_CLASS: string = 'absolute left-[80px] top-[52px] px-8 py-5'

export const SITE_SHARE_GRID_CLASS: string = 'absolute inset-x-[92px] top-[190px] grid grid-cols-3 gap-7'

export const SITE_SHARE_GRID_PLATE_CLASS: string = 'flex flex-col gap-5 px-7 pt-7 pb-8'

export const SITE_SHARE_GRID_TILE_CLASS: string = 'size-[76px] rounded-[16px] [&_svg]:size-[40px]'

export const SITE_SHARE_GRID_NAME_CLASS: string =
  'text-foreground text-[34px] font-medium leading-none tracking-[-0.03em]'

export const SITE_SHARE_HEADLINE_PLATE_CLASS: string = `${BLOG_COVER_PLATE_CLASS} relative flex h-[490px] w-[1060px] flex-col px-[56px] py-[46px]`

export const SITE_SHARE_HEADLINE_TITLE_CLASS: string =
  'text-foreground mt-8 max-w-[860px] text-[64px] font-medium leading-[1.04] tracking-[-0.045em] text-balance'

export const SITE_SHARE_CHIPS_CLASS: string = 'mt-auto grid grid-cols-3 gap-3'

export const SITE_SHARE_CHIP_CLASS: string =
  'border-gray-5 flex items-center gap-3 rounded-[12px] border-2 px-3 py-2.5'

export const SITE_SHARE_CHIP_TILE_CLASS: string = 'size-[38px] rounded-[9px] [&_svg]:size-[20px]'

export const SITE_SHARE_CHIP_NAME_CLASS: string =
  'text-foreground text-[23px] font-medium tracking-[-0.02em]'
