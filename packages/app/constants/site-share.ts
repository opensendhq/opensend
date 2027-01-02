import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_PLATE_CLASS } from '@/constants/blog-covers'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { DOCS_BOUNCE_HEADS, DOCS_BOUNCE_HUB } from '@/constants/docs-bounce-heads'
import { DOCS_DNS_GUIDES } from '@/constants/docs-dns-heads'
import { DOCS_GUIDE_PAGES } from '@/constants/docs-guide-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_MOVE_GUIDES } from '@/constants/docs-move-heads'
import { DOCS_WAY_PAGES } from '@/constants/docs-way-heads'
import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import {
  SITE_CHANGELOG_DOTNET_PATH,
  SITE_CHANGELOG_GO_PATH,
  SITE_CHANGELOG_JAVA_PATH,
  SITE_CHANGELOG_LARAVEL_PATH,
  SITE_CHANGELOG_PHP_PATH,
  SITE_CHANGELOG_RUST_PATH,
  SITE_CHANGELOG_PYTHON_PATH,
  SITE_CHANGELOG_RUBY_PATH,
  SITE_CHANGELOG_SERVER_PATH,
} from '@/constants/site-changelog-sets'
import {
  SITE_AMAZON_SES_PATH,
  SITE_CLOUDFLARE_PATH,
  SITE_ENGINE_PATH,
  SITE_OPEN_EMAIL_PATH,
} from '@/constants/site-sending'
import { SITE_TOOLS, siteToolPath } from '@/constants/site-tools'
import type { BlogCoverStickerSlot } from '@/types/interfaces/blog'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'
import { fillPath } from '@repo/api/constants/paths'
import { FEATURE_TONES, STICKER_TILTS } from '@repo/ui/constants/tones'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export const SHARE_CARD_LEDE_MAX: number = 144

export const SHARE_CARD_TONES: FeatureTone[] = [
  FEATURE_TONES.BLUE,
  FEATURE_TONES.VIOLET,
  FEATURE_TONES.GREEN,
  FEATURE_TONES.AMBER,
]

export const SHARE_CARD_APPENDED_PATHS: string[] = [
  DOCS_PATHS.CONNECTIONS,
  APP_PATHS.CONTRIBUTE,
  SITE_CHANGELOG_PYTHON_PATH,
  SITE_CHANGELOG_RUBY_PATH,
  SITE_CHANGELOG_GO_PATH,
  SITE_CHANGELOG_PHP_PATH,
  SITE_CHANGELOG_LARAVEL_PATH,
  SITE_CHANGELOG_SERVER_PATH,
  SITE_CHANGELOG_JAVA_PATH,
  SITE_CHANGELOG_DOTNET_PATH,
  SITE_CHANGELOG_RUST_PATH,
  SITE_OPEN_EMAIL_PATH,
  APP_PATHS.ACCESSIBILITY,
  SITE_CLOUDFLARE_PATH,
  APP_PATHS.HOSTING_CHOICE,
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.GUIDES }),
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.COMPARISONS }),
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.EXPLAINERS }),
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.OPEN_SOURCE }),
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.RESEND }),
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.RESEARCH }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.AI_AGENTS }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.DELIVERABILITY }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.DNS }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.EMAIL_ADDRESSES }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.EMAIL_API }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.PRICING }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.SECURITY }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.SELF_HOSTING }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.TESTING }),
  fillPath(APP_PATHS.FEATURE, { feature: 'cli' }),
  SITE_ENGINE_PATH,
  APP_PATHS.TRANSACTIONAL,
  APP_PATHS.MIGRATE,
  ...DOCS_MOVE_GUIDES.filter((head) => head !== DOCS_HEADS.RESEND).map((head) =>
    fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: head.slug }),
  ),
  ...[DOCS_HEADS.QUICKSTARTS, DOCS_HEADS.MIGRATE].map((head) =>
    fillPath(APP_PATHS.DOCS_TOPIC, { topic: head.slug }),
  ),
  fillPath(APP_PATHS.BLOG_AUTHOR, { author: BLOG_AUTHOR_IDS.BENJAMIN }),
  fillPath(APP_PATHS.BLOG_AUTHOR, { author: BLOG_AUTHOR_IDS.ARTA }),
  fillPath(APP_PATHS.AGENT_CLIENT, { client: 'chatgpt' }),
  fillPath(APP_PATHS.FEATURE, { feature: 'inboxes' }),
  fillPath(APP_PATHS.DOCS_TOPIC, { topic: DOCS_HEADS.INBOXES.slug }),
  fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource: 'inboxes' }),
  fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource: 'threads' }),
  fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource: 'drafts' }),
  fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource: 'labels' }),
  fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource: 'notes' }),
  SITE_AMAZON_SES_PATH,
  ...DOCS_WAY_PAGES.map((head) => fillPath(APP_PATHS.DOCS_TOPIC, { topic: head.slug })),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.AMAZON_SES }),
  fillPath(APP_PATHS.BLOG_TAG, { tag: BLOG_TAG_IDS.CLOUDFLARE }),
  APP_PATHS.SENDING_ENGINE,
  APP_PATHS.SENDING_PLATFORM,
  APP_PATHS.SENDING_OPEN_EMAIL,
  APP_PATHS.SENDING_CLOUDFLARE,
  APP_PATHS.SENDING_AMAZON_SES,
]

export const SHARE_CARD_GUIDE_PATHS: string[] = [
  ...DOCS_MOVE_GUIDES.filter((head) => head !== DOCS_HEADS.RESEND),
  ...DOCS_GUIDE_PAGES,
  DOCS_HEADS.DNS,
  ...DOCS_DNS_GUIDES,
  DOCS_BOUNCE_HUB,
  ...Object.values(DOCS_BOUNCE_HEADS),
].map((head) => fillPath(APP_PATHS.DOCS_TOPIC, { topic: head.slug }))

export const SHARE_CARD_TOOL_PATHS: string[] = [
  APP_PATHS.TOOLS,
  ...SITE_TOOLS.map((tool) => siteToolPath(tool.id)),
]

export const SHARE_CARD_LAST_PATHS: string[] = [
  ...SHARE_CARD_APPENDED_PATHS,
  ...SHARE_CARD_GUIDE_PATHS,
  ...SHARE_CARD_TOOL_PATHS,
]

export const SHARE_CARD_RETIRED_LINKS: Record<string, string> = { status: APP_PATHS.STATUS }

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
  'inboxes',
  'templates',
  'broadcasts',
  'audiences',
  'automations',
]

export const SITE_SHARE_PLATFORM_LINKS: HomepageSiteLink[] = SITE_SHARE_PLATFORM_IDS.flatMap((id) =>
  HOMEPAGE_SITE_LINKS.filter((link) => link.id === id).slice(0, 1),
)

export const SITE_SHARE_STICKER_TOP_RIGHT: BlogCoverStickerSlot = {
  className: 'absolute right-[56px] top-[44px] z-40 origin-top-right scale-[2]',
  tilt: STICKER_TILTS.RIGHT,
}

export const SITE_SHARE_HOME_LOGO_CLASS: string = 'h-[44px] self-start'

export const SITE_SHARE_HOME_TITLE_CLASS: string =
  'text-foreground mt-6 max-w-[880px] text-[58px] font-medium leading-[1.05] tracking-[-0.04em] text-balance'

export const SITE_SHARE_CELLS_CLASS: string =
  'border-gray-6 mt-auto grid grid-cols-3 overflow-hidden rounded-[12px] border-2'

export const SITE_SHARE_CELL_CLASS: string =
  'border-gray-6 flex h-[64px] items-center gap-3 px-4 [&:not(:nth-child(3n+1))]:border-l-2 [&:nth-child(n+4)]:border-t-2'

export const SITE_SHARE_CELL_TILE_CLASS: string = 'size-[40px] rounded-[10px] [&_svg]:size-[22px]'

export const SITE_SHARE_CELL_NAME_CLASS: string =
  'text-foreground text-[28px] font-medium leading-none tracking-[-0.02em]'
