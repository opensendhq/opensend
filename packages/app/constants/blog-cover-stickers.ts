import { BLOG_LOOKALIKES } from '@/constants/blog-data-lookalikes'
import { BLOG_STARTUPS } from '@/constants/blog-data-startups'
import { BLOG_VALIDATOR_ADDRESSES } from '@/constants/blog-data-validators'
import { blogTotal, blogValidatorsAgreed } from '@/lib/blog-data'
import { homepageCount } from '@/lib/homepage-pricing'
import type { BlogCoverSticker } from '@/types/interfaces/blog'
import {
  ArrowsLeftRight,
  At,
  ClockCountdown,
  CurrencyDollar,
  DownloadSimple,
  Flask,
  HardDrives,
  Key,
  LinkBreak,
  ListChecks,
  MagnifyingGlass,
  PaperPlaneTilt,
  ShieldWarning,
  Stack,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export const BLOG_COVER_STICKER_OPEN_SOURCE: BlogCoverSticker = {
  id: 'open-source',
  icon: BRAND_ICONS.GITHUB,
  label: () => m['blog.covers.github'](),
  value: () => m['blog.covers.openSource'](),
}

export const BLOG_COVER_STICKER_MCP: BlogCoverSticker = {
  id: 'mcp',
  icon: BRAND_ICONS.MCP,
  label: () => m['blog.covers.mcp'](),
  value: () => m['blog.covers.everyMethod'](),
}

export const BLOG_COVER_STICKER_SAME_CALLS: BlogCoverSticker = {
  id: 'same-calls',
  icon: ArrowsLeftRight,
  label: () => m['blog.covers.resendApi'](),
  value: () => m['blog.covers.sameCalls'](),
}

export const BLOG_COVER_STICKER_COMPARED: BlogCoverSticker = {
  id: 'compared',
  icon: ListChecks,
  label: () => m['blog.covers.compared'](),
  value: () => m['blog.covers.sideBySide'](),
}

export const BLOG_COVER_STICKER_IMPORT: BlogCoverSticker = {
  id: 'import',
  icon: DownloadSimple,
  label: () => m['blog.covers.import'](),
  value: () => m['blog.covers.importValue'](),
}

export const BLOG_COVER_STICKER_PRICING: BlogCoverSticker = {
  id: 'pricing',
  icon: CurrencyDollar,
  label: () => m['blog.covers.pricing'](),
  value: () => m['blog.covers.pricingValue'](),
}

export const BLOG_COVER_STICKER_SELF_HOSTED: BlogCoverSticker = {
  id: 'self-hosted',
  icon: HardDrives,
  label: () => m['blog.covers.selfHosted'](),
  value: () => m['blog.covers.selfHostedValue'](),
}

export const BLOG_COVER_STICKER_PLATFORM: BlogCoverSticker = {
  id: 'platform',
  icon: Stack,
  label: () => m['blog.covers.platform'](),
  value: () => m['blog.covers.platformValue'](),
}

export const BLOG_COVER_STICKER_ONE_API: BlogCoverSticker = {
  id: 'one-api',
  icon: PaperPlaneTilt,
  label: () => m['blog.covers.oneApi'](),
  value: () => m['blog.covers.oneApiValue'](),
}

export const BLOG_COVER_STICKER_STARTUPS: BlogCoverSticker = {
  id: 'startups',
  icon: MagnifyingGlass,
  label: () => m['blog.covers.startups'](),
  value: () => m['blog.covers.startupsValue']({ count: homepageCount(BLOG_STARTUPS) }),
}

export const BLOG_COVER_STICKER_LOOKALIKES: BlogCoverSticker = {
  id: 'lookalikes',
  icon: At,
  label: () => m['blog.covers.lookalikes'](),
  value: () =>
    m['blog.covers.lookalikesValue']({
      count: homepageCount(blogTotal(BLOG_LOOKALIKES.map((entry) => entry.registered))),
    }),
}

export const BLOG_COVER_STICKER_VALIDATORS: BlogCoverSticker = {
  id: 'validators',
  icon: ListChecks,
  label: () =>
    m['blog.covers.validators']({ count: homepageCount(BLOG_VALIDATOR_ADDRESSES.length) }),
  value: () =>
    m['blog.covers.validatorsValue']({ count: homepageCount(blogValidatorsAgreed().length) }),
}

export const BLOG_COVER_STICKER_NOT_FOUND: BlogCoverSticker = {
  id: 'not-found',
  icon: ClockCountdown,
  label: () => m['blog.covers.notFound'](),
  value: () => m['blog.covers.notFoundValue'](),
}

export const BLOG_COVER_STICKER_MAGIC_LINKS: BlogCoverSticker = {
  id: 'magic-links',
  icon: LinkBreak,
  label: () => m['blog.covers.magicLinks'](),
  value: () => m['blog.covers.magicLinksValue'](),
}

export const BLOG_COVER_STICKER_PROMPT_INJECTION: BlogCoverSticker = {
  id: 'prompt-injection',
  icon: ShieldWarning,
  label: () => m['blog.covers.promptInjection'](),
  value: () => m['blog.covers.promptInjectionValue'](),
}

export const BLOG_COVER_STICKER_DUPLICATES: BlogCoverSticker = {
  id: 'duplicates',
  icon: Key,
  label: () => m['blog.covers.duplicates'](),
  value: () => m['blog.covers.duplicatesValue'](),
}

export const BLOG_COVER_STICKER_INTEGRATION_TEST: BlogCoverSticker = {
  id: 'integration-test',
  icon: Flask,
  label: () => m['blog.covers.integrationTest'](),
  value: () => m['blog.covers.integrationTestValue'](),
}
