import type { BlogCoverSticker } from '@/types/interfaces/blog'
import {
  ArrowsLeftRight,
  CurrencyDollar,
  DownloadSimple,
  HardDrives,
  ListChecks,
  PaperPlaneTilt,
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
