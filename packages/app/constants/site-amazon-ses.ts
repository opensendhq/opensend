import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import {
  DOCS_HOSTING_AMAZON_SES_KEY_ID,
  DOCS_HOSTING_AMAZON_SES_REGION,
  DOCS_HOSTING_AMAZON_SES_REGION_SAMPLE,
  DOCS_HOSTING_AMAZON_SES_SECRET,
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { DOCS_PAGE_AMAZON_SES } from '@/constants/docs-pages-hosting-amazon-ses'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import {
  DASHBOARD_ACCESS_KEY_ID_PLACEHOLDER,
  DASHBOARD_SECRET_ACCESS_KEY_PLACEHOLDER,
} from '@/constants/dashboard-placeholders'
import {
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PRICES,
  SENDING_PRICES_MONTH,
} from '@/constants/sending-prices'
import { SITE_SETTING_SENDER } from '@/constants/site'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { docsSectionBlocks } from '@/lib/docs-sections'
import { sendingPrice } from '@/lib/sending-prices'
import { siteSettingTokens } from '@/lib/site-setting-tokens'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'
import {
  CheckCircle,
  Gauge,
  HardDrives,
  Heartbeat,
  MapPin,
  Megaphone,
  Prohibit,
  Pulse,
  ShieldCheck,
  Swap,
  TrayArrowDown,
  UserCircle,
  WifiSlash,
} from '@phosphor-icons/react'
import {
  AMAZON_SES_NAME,
  AMAZON_SES_REGIONS,
  AMAZON_SES_STEM,
} from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_AMAZON_SES_DOCS: string = docsPagePath(DOCS_WAY_HEADS.AMAZON_SES.slug)

export const SITE_AMAZON_SES_CHECKED: string = '2026-12-31'

export const SITE_AMAZON_SES_SOURCE: string =
  'https://docs.aws.amazon.com/ses/latest/dg/Welcome.html'

export const SITE_AMAZON_SES_OFF: number = AMAZON_SES_REGIONS.filter(
  ({ isOffAtFirst }) => isOffAtFirst,
).length

export const SITE_AMAZON_SES_RECEIVING: number = AMAZON_SES_REGIONS.filter(
  ({ receives }) => receives,
).length

export const siteAmazonSesSoon = (): boolean => !siteServerHas(SITE_SERVER_AMAZON_SES_VERSION)

export const siteAmazonSesRest = (): string => {
  const rest = m['site.amazonSes.heroRest']()
  return siteAmazonSesSoon()
    ? `${rest} ${m['site.cloudflare.heroNext']({ version: SITE_SERVER_AMAZON_SES_VERSION })}`
    : rest
}

export const siteAmazonSesValues = (): PropertyListItem[] => [
  {
    id: 'region',
    label: m['site.amazonSes.valueRegion'](),
    tokens: siteSettingTokens(
      DOCS_HOSTING_AMAZON_SES_REGION,
      DOCS_HOSTING_AMAZON_SES_REGION_SAMPLE,
    ),
  },
  {
    id: 'key',
    label: m['site.amazonSes.valueKey'](),
    tokens: siteSettingTokens(DOCS_HOSTING_AMAZON_SES_KEY_ID, DASHBOARD_ACCESS_KEY_ID_PLACEHOLDER()),
  },
  {
    id: 'secret',
    label: m['site.amazonSes.valueSecret'](),
    tokens: siteSettingTokens(
      DOCS_HOSTING_AMAZON_SES_SECRET,
      DASHBOARD_SECRET_ACCESS_KEY_PLACEHOLDER(),
    ),
  },
  {
    id: 'from',
    label: m['site.platform.valueFrom'](),
    tokens: siteSettingTokens(SITE_SELF_HOST_ENV.MAIL_FROM, SITE_SETTING_SENDER),
  },
]

const blocksOf = (section: string, kind: DocsBlockKind): DocsBlock[] =>
  docsSectionBlocks(DOCS_PAGE_AMAZON_SES, section, kind)

export const SITE_AMAZON_SES_COMPARED: DocsBlock[] = docsSectionBlocks(
  DOCS_PAGE_HOSTING,
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_AMAZON_SES_SETUP: DocsBlock[] = [
  ...blocksOf(DOCS_WAY_SECTIONS.WHAT, DOCS_BLOCK_KINDS.NOTE),
  ...blocksOf(DOCS_WAY_SECTIONS.SETUP, DOCS_BLOCK_KINDS.STEPS),
  ...blocksOf(DOCS_WAY_SECTIONS.POLICY, DOCS_BLOCK_KINDS.CODE),
]

export const SITE_AMAZON_SES_RECORDS: DocsBlock[] = blocksOf(
  DOCS_WAY_SECTIONS.RECORDS,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_AMAZON_SES_FACTS: HomepageFact[] = [
  {
    id: 'account',
    icon: UserCircle,
    title: () => m['site.cloudflare.factAccountTitle'](),
    line: () => m['site.amazonSes.factAccountLine'](),
  },
  {
    id: 'broadcasts',
    icon: Megaphone,
    title: () => m['site.amazonSes.factBroadcastsTitle'](),
    line: () => m['site.amazonSes.factBroadcastsLine'](),
  },
  {
    id: 'receives',
    icon: TrayArrowDown,
    title: () => m['site.cloudflare.factReceivesTitle'](),
    line: () => m['site.amazonSes.factReceivesLine'](),
  },
  {
    id: 'server',
    icon: HardDrives,
    title: () => m['site.openEmail.factServerTitle'](),
    line: () => m['site.openEmail.factServerLine']({ platform: APP_NAME }),
  },
]

export const SITE_AMAZON_SES_CHECKS: HomepageFact[] = [
  {
    id: 'choose',
    icon: Swap,
    title: () => m['site.openEmail.ruleChooseTitle'](),
    line: () => m['site.openEmail.ruleChooseLine'](),
  },
  {
    id: 'checked',
    icon: ShieldCheck,
    title: () => m['site.openEmail.ruleCheckedTitle'](),
    line: () => m['site.amazonSes.checkLine'](),
  },
  {
    id: 'address',
    icon: WifiSlash,
    title: () => m['site.amazonSes.addressTitle'](),
    line: () => m['site.amazonSes.addressLine'](),
  },
  {
    id: 'approve',
    icon: CheckCircle,
    title: () => m['site.amazonSes.approveTitle'](),
    line: () => m['site.amazonSes.approveLine'](),
  },
]

export const SITE_AMAZON_SES_RULES: HomepageFact[] = [
  {
    id: 'sandbox',
    icon: Prohibit,
    title: () => m['site.amazonSes.ruleSandboxTitle'](),
    line: () => m['site.amazonSes.ruleSandboxLine'](),
  },
  {
    id: 'quota',
    icon: Gauge,
    title: () => m['site.amazonSes.ruleQuotaTitle'](),
    line: () => m['site.amazonSes.ruleQuotaLine'](),
  },
  {
    id: 'standing',
    icon: Heartbeat,
    title: () => m['site.amazonSes.ruleStandingTitle'](),
    line: () => m['site.amazonSes.ruleStandingLine'](),
  },
  {
    id: 'events',
    icon: Pulse,
    title: () => m['site.amazonSes.ruleEventsTitle'](),
    line: () => m['site.amazonSes.ruleEventsLine'](),
  },
  {
    id: 'receiving',
    icon: TrayArrowDown,
    title: () => m['site.amazonSes.ruleReceivingTitle'](),
    line: () =>
      m['site.amazonSes.ruleReceivingLine']({
        count: SITE_AMAZON_SES_RECEIVING,
        total: AMAZON_SES_REGIONS.length,
        off: SITE_AMAZON_SES_OFF,
      }),
  },
  {
    id: 'region',
    icon: MapPin,
    title: () => m['site.amazonSes.ruleRegionTitle'](),
    line: () => m['site.amazonSes.ruleRegionLine'](),
  },
]

export const siteAmazonSesQuestions = (): FaqEntry[] => [
  ...(siteAmazonSesSoon()
    ? [
        {
          q: m['site.cloudflare.questionWhen'](),
          a: m['site.cloudflare.answerWhen']({ version: SITE_SERVER_AMAZON_SES_VERSION }),
        },
      ]
    : []),
  {
    q: m['site.openEmail.questionDashboard']({ name: AMAZON_SES_NAME }),
    a: m['site.amazonSes.answerDashboard'](),
  },
  {
    q: m['site.openEmail.questionCloud']({ name: AMAZON_SES_NAME }),
    a: m['site.openEmail.answerCloud']({ name: AMAZON_SES_NAME, platform: APP_NAME }),
  },
  { q: m['site.amazonSes.questionNeed'](), a: m['site.amazonSes.answerNeed']() },
  { q: m['site.cloudflare.questionMarketing'](), a: m['site.amazonSes.answerMarketing']() },
  {
    q: m['site.amazonSes.questionMakes'](),
    a: m['site.amazonSes.answerMakes']({ stem: AMAZON_SES_STEM }),
  },
  { q: m['site.cloudflare.questionReceive'](), a: m['site.amazonSes.answerReceive']() },
  { q: m['site.openEmail.questionSwitch'](), a: m['site.openEmail.answerSwitch']() },
  {
    q: m['site.cloudflare.questionPay'](),
    a: m['site.amazonSes.answerPay']({
      month: SENDING_PRICES_MONTH,
      sent: sendingPrice(AMAZON_SES_PLAN_PRICES.ESSENTIALS.tiers[0]?.perThousand ?? 0),
      received: sendingPrice(AMAZON_SES_PRICES.received),
      attachments: sendingPrice(AMAZON_SES_PRICES.attachmentGigabyte),
    }),
  },
]
