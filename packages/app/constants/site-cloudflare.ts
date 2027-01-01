import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import {
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_HOSTING_CLOUDFLARE_TOKEN,
  DOCS_HOSTING_CLOUDFLARE_URL,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { DOCS_PAGE_CLOUDFLARE_EMAIL } from '@/constants/docs-pages-hosting-cloudflare'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { CLOUDFLARE_EMAIL_PRICES, SENDING_PRICES_MONTH } from '@/constants/sending-prices'
import { SITE_SETTING_SENDER } from '@/constants/site'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
} from '@/constants/site-server-versions'
import { siteImageNoted, siteServerWhen } from '@/constants/site-services'
import { docsSectionBlocks } from '@/lib/docs-sections'
import { homepageCount } from '@/lib/homepage-pricing'
import { sendingPrice } from '@/lib/sending-prices'
import { siteSettingTokens } from '@/lib/site-setting-tokens'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'
import {
  ClockCounterClockwise,
  CreditCard,
  Eye,
  Flask,
  Globe,
  HardDrives,
  ListChecks,
  Megaphone,
  ShieldCheck,
  Swap,
  TrayArrowDown,
  UserCircle,
  UserCircleCheck,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import {
  CLOUDFLARE_API_ORIGIN,
  CLOUDFLARE_EMAIL_NAME,
  CLOUDFLARE_NAME,
} from '@repo/api/constants/cloudflare-names'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_CLOUDFLARE_DOCS: string = docsPagePath(DOCS_WAY_HEADS.CLOUDFLARE.slug)

export const SITE_CLOUDFLARE_CHECKED: string = '2026-12-30'

export const SITE_CLOUDFLARE_SOURCE: string = 'https://developers.cloudflare.com/email-service/'

export const siteCloudflareSoon = (): boolean => !siteServerHas(SITE_SERVER_CLOUDFLARE_VERSION)

export const siteCloudflareRest = (): string => {
  const rest = m['site.cloudflare.heroRest']()
  return siteCloudflareSoon()
    ? `${rest} ${m['site.cloudflare.heroNext']({ version: SITE_SERVER_CLOUDFLARE_VERSION })}`
    : siteImageNoted(rest, SITE_SERVER_CLOUDFLARE_VERSION)
}

export const siteCloudflareValues = (): PropertyListItem[] => [
  {
    id: 'token',
    label: m['site.cloudflare.valueToken'](),
    tokens: siteSettingTokens(
      DOCS_HOSTING_CLOUDFLARE_TOKEN,
      m['dashboard.placeholders.cloudflareToken'](),
    ),
  },
  {
    id: 'from',
    label: m['site.platform.valueFrom'](),
    tokens: siteSettingTokens(SITE_SELF_HOST_ENV.MAIL_FROM, SITE_SETTING_SENDER),
  },
  {
    id: 'address',
    label: m['site.platform.valueAddress'](),
    tokens: siteSettingTokens(DOCS_HOSTING_CLOUDFLARE_URL, CLOUDFLARE_API_ORIGIN),
  },
]

const blocksOf = (section: string, kind: DocsBlockKind): DocsBlock[] =>
  docsSectionBlocks(DOCS_PAGE_CLOUDFLARE_EMAIL, section, kind)

export const SITE_CLOUDFLARE_COMPARED: DocsBlock[] = docsSectionBlocks(
  DOCS_PAGE_HOSTING,
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_CLOUDFLARE_SETUP: DocsBlock[] = [
  ...blocksOf(DOCS_WAY_SECTIONS.WHAT, DOCS_BLOCK_KINDS.NOTE),
  ...blocksOf(DOCS_WAY_SECTIONS.SETUP, DOCS_BLOCK_KINDS.STEPS),
  ...blocksOf(DOCS_WAY_SECTIONS.TOKEN, DOCS_BLOCK_KINDS.TABLE),
]

export const SITE_CLOUDFLARE_RECORDS: DocsBlock[] = [
  ...blocksOf(DOCS_WAY_SECTIONS.RECORDS, DOCS_BLOCK_KINDS.TABLE),
  ...blocksOf(DOCS_WAY_SECTIONS.RECORDS, DOCS_BLOCK_KINDS.NOTE),
]

export const SITE_CLOUDFLARE_FACTS: HomepageFact[] = [
  {
    id: 'account',
    icon: UserCircle,
    title: () => m['site.cloudflare.factAccountTitle'](),
    line: () => m['site.cloudflare.factAccountLine'](),
  },
  {
    id: 'records',
    icon: ListChecks,
    title: () => m['site.cloudflare.factRecordsTitle'](),
    line: () => m['site.cloudflare.factRecordsLine'](),
  },
  {
    id: 'receives',
    icon: TrayArrowDown,
    title: () => m['site.cloudflare.factReceivesTitle'](),
    line: () => m['site.cloudflare.factReceivesLine'](),
  },
  {
    id: 'server',
    icon: HardDrives,
    title: () => m['site.openEmail.factServerTitle'](),
    line: () => m['site.openEmail.factServerLine']({ platform: APP_NAME }),
  },
]

export const SITE_CLOUDFLARE_CHECKS: HomepageFact[] = [
  {
    id: 'choose',
    icon: Swap,
    title: () => m['site.openEmail.ruleChooseTitle'](),
    line: () => m['site.openEmail.ruleChooseLine'](),
  },
  {
    id: 'address',
    icon: Globe,
    title: () => m['site.openEmail.ruleAddressTitle'](),
    line: () => m['site.openEmail.ruleAddressLine']({ name: CLOUDFLARE_NAME }),
  },
  {
    id: 'checked',
    icon: ShieldCheck,
    title: () => m['site.openEmail.ruleCheckedTitle'](),
    line: () => m['site.cloudflare.checkLine'](),
  },
  {
    id: 'owner',
    icon: UserCircleCheck,
    title: () => m['site.cloudflare.ownerTitle'](),
    line: () => m['site.cloudflare.ownerLine'](),
  },
]

export const SITE_CLOUDFLARE_RULES: HomepageFact[] = [
  {
    id: 'transactional',
    icon: Megaphone,
    title: () => m['site.cloudflare.ruleTransactionalTitle'](),
    line: () => m['site.cloudflare.ruleTransactionalLine'](),
  },
  {
    id: 'plan',
    icon: CreditCard,
    title: () => m['site.cloudflare.rulePlanTitle'](),
    line: () => m['site.cloudflare.rulePlanLine'](),
  },
  {
    id: 'beta',
    icon: Flask,
    title: () => m['site.cloudflare.ruleBetaTitle'](),
    line: () => m['site.cloudflare.ruleBetaLine'](),
  },
  {
    id: 'events',
    icon: Eye,
    title: () => m['site.cloudflare.ruleEventsTitle'](),
    line: () => m['site.cloudflare.ruleEventsLine']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
  },
  {
    id: 'receiving',
    icon: TrayArrowDown,
    title: () => m['site.cloudflare.ruleReceivingTitle'](),
    line: () => m['site.cloudflare.ruleReceivingLine'](),
  },
  {
    id: 'preview',
    icon: ClockCounterClockwise,
    title: () => m['site.cloudflare.rulePreviewTitle'](),
    line: () => m['site.cloudflare.rulePreviewLine'](),
  },
]

export const siteCloudflareQuestions = (): FaqEntry[] => [
  ...siteServerWhen(SITE_SERVER_CLOUDFLARE_VERSION),
  {
    q: m['site.openEmail.questionDashboard']({ name: CLOUDFLARE_EMAIL_NAME }),
    a: m['site.cloudflare.answerDashboard'](),
  },
  {
    q: m['site.openEmail.questionCloud']({ name: CLOUDFLARE_EMAIL_NAME }),
    a: m['site.openEmail.answerCloud']({ name: CLOUDFLARE_EMAIL_NAME, platform: APP_NAME }),
  },
  { q: m['site.cloudflare.questionMarketing'](), a: m['site.cloudflare.answerMarketing']() },
  { q: m['site.cloudflare.questionMove'](), a: m['site.cloudflare.answerMove']() },
  { q: m['site.cloudflare.questionReceive'](), a: m['site.cloudflare.answerReceive']() },
  { q: m['site.openEmail.questionSwitch'](), a: m['site.openEmail.answerSwitch']() },
  {
    q: m['site.cloudflare.questionPay'](),
    a: m['site.cloudflare.answerPay']({
      month: SENDING_PRICES_MONTH,
      monthly: sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly),
      included: homepageCount(CLOUDFLARE_EMAIL_PRICES.included),
      more: sendingPrice(CLOUDFLARE_EMAIL_PRICES.perThousand),
    }),
  },
]
