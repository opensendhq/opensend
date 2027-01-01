import { BLOG_LOOKALIKES } from '@/constants/blog-data-lookalikes'
import { BLOG_SES_DASHBOARDS } from '@/constants/blog-data-ses-dashboards'
import { BLOG_STARTUPS } from '@/constants/blog-data-startups'
import { BLOG_VALIDATOR_ADDRESSES } from '@/constants/blog-data-validators'
import { HOMEPAGE_CENTS_PER_UNIT } from '@/constants/homepage'
import { HOMEPAGE_COMPARE_RESEND } from '@/constants/homepage-compare'
import {
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PRICES,
  CLOUDFLARE_EMAIL_PRICES,
  SENDING_PRICE_WHOLE,
} from '@/constants/sending-prices'
import { blogTotal, blogValidatorsAgreed } from '@/lib/blog-data'
import { homepageRivalEmailCents } from '@/lib/homepage-compare'
import { homepageCount } from '@/lib/homepage-pricing'
import { amazonSesPlanBill, cloudflareEmailBill, sendingPrice } from '@/lib/sending-prices'
import type { BlogCoverSticker } from '@/types/interfaces/blog'
import {
  ArrowsLeftRight,
  ArrowUDownLeft,
  At,
  ChartBar,
  ClockCountdown,
  Cube,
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
import { getLocale } from '@repo/messages/paraglide/runtime'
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

export const BLOG_COVER_STICKER_SES_PRICING: BlogCoverSticker = {
  id: 'ses-pricing',
  icon: CurrencyDollar,
  label: () => m['blog.covers.sesPricing'](),
  value: () =>
    m['blog.covers.sesPricingValue']({
      less: sendingPrice(AMAZON_SES_PRICES.sent),
      more: sendingPrice(AMAZON_SES_PLAN_PRICES.ESSENTIALS.tiers[0]?.perThousand ?? 0),
    }),
}

export const BLOG_COVER_STICKER_SES_SANDBOX: BlogCoverSticker = {
  id: 'ses-sandbox',
  icon: Cube,
  label: () => m['blog.covers.sesSandbox'](),
  value: () => m['blog.covers.sesSandboxValue'](),
}

export const BLOG_COVER_STICKER_SES_BOUNCES: BlogCoverSticker = {
  id: 'ses-bounces',
  icon: ArrowUDownLeft,
  label: () => m['blog.covers.sesBounces'](),
  value: () => m['blog.covers.sesBouncesValue'](),
}

export const BLOG_COVER_STICKER_SES_DASHBOARDS: BlogCoverSticker = {
  id: 'ses-dashboards',
  icon: ChartBar,
  label: () => m['blog.covers.sesDashboards'](),
  value: () =>
    m['blog.covers.sesDashboardsValue']({ count: homepageCount(BLOG_SES_DASHBOARDS.length) }),
}

export const BLOG_COVER_STICKER_CLOUDFLARE_EMAIL: BlogCoverSticker = {
  id: 'cloudflare-email',
  icon: PaperPlaneTilt,
  label: () =>
    m['blog.covers.cloudflareEmail']({ price: sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly) }),
  value: () =>
    m['blog.covers.cloudflareEmailValue']({
      count: homepageCount(CLOUDFLARE_EMAIL_PRICES.included),
    }),
}

export const BLOG_COVER_BILL_EMAILS: number = 100_000

const threeBills = (): number[] => [
  homepageRivalEmailCents(HOMEPAGE_COMPARE_RESEND, BLOG_COVER_BILL_EMAILS) / HOMEPAGE_CENTS_PER_UNIT,
  amazonSesPlanBill(AMAZON_SES_PLAN_PRICES.ESSENTIALS, BLOG_COVER_BILL_EMAILS),
  cloudflareEmailBill(BLOG_COVER_BILL_EMAILS),
]

export const BLOG_COVER_STICKER_THREE_SERVICES: BlogCoverSticker = {
  id: 'three-services',
  icon: CurrencyDollar,
  label: () =>
    m['blog.covers.threeServices']({ count: homepageCount(BLOG_COVER_BILL_EMAILS) }),
  value: () => {
    const shown = new Intl.NumberFormat(getLocale(), SENDING_PRICE_WHOLE)
    const bills = threeBills()
    return m['blog.covers.threeServicesValue']({
      least: shown.format(Math.min(...bills)),
      most: shown.format(Math.max(...bills)),
    })
  },
}
