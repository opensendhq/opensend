import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_HOSTING_OPEN_EMAIL_KEY,
  DOCS_HOSTING_OPEN_EMAIL_SECTION,
  DOCS_HOSTING_OPEN_EMAIL_URL,
} from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { SITE_SETTING_SENDER } from '@/constants/site'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import { siteSettingTokens } from '@/lib/site-setting-tokens'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'
import {
  Clock,
  EnvelopeSimple,
  EyeSlash,
  Flask,
  Gauge,
  Globe,
  HardDrives,
  Key,
  Lock,
  Prohibit,
  ShieldCheck,
  Swap,
  TrayArrowDown,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import {
  OPEN_EMAIL_API_ORIGIN,
  OPEN_EMAIL_KEY_PREFIX,
  OPEN_EMAIL_NAME,
} from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

const blocksOf = (section: string, kind: DocsBlockKind): DocsBlock[] =>
  DOCS_PAGE_HOSTING.sections
    .filter((entry) => entry.id === section)
    .flatMap((entry) => entry.blocks)
    .filter((block) => block.kind === kind)

export const SITE_OPEN_EMAIL_DOCS: string = `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_OPEN_EMAIL_SECTION}`

export const siteOpenEmailValues = (): PropertyListItem[] => [
  {
    id: 'key',
    label: m['site.platform.valueKey'](),
    tokens: siteSettingTokens(DOCS_HOSTING_OPEN_EMAIL_KEY, `${OPEN_EMAIL_KEY_PREFIX}...`),
  },
  {
    id: 'from',
    label: m['site.platform.valueFrom'](),
    tokens: siteSettingTokens(SITE_SELF_HOST_ENV.MAIL_FROM, SITE_SETTING_SENDER),
  },
  {
    id: 'address',
    label: m['site.platform.valueAddress'](),
    tokens: siteSettingTokens(DOCS_HOSTING_OPEN_EMAIL_URL, OPEN_EMAIL_API_ORIGIN),
  },
]

export const SITE_OPEN_EMAIL_COMPARED: DocsBlock[] = blocksOf(
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_OPEN_EMAIL_SETUP: DocsBlock[] = [
  ...blocksOf(DOCS_HOSTING_OPEN_EMAIL_SECTION, DOCS_BLOCK_KINDS.NOTE).slice(0, 1),
  ...blocksOf(DOCS_HOSTING_OPEN_EMAIL_SECTION, DOCS_BLOCK_KINDS.STEPS),
  ...blocksOf(DOCS_HOSTING_OPEN_EMAIL_SECTION, DOCS_BLOCK_KINDS.TABLE).slice(0, 1),
]

export const SITE_OPEN_EMAIL_FACTS: HomepageFact[] = [
  {
    id: 'key',
    icon: Key,
    title: () => m['site.openEmail.factKeyTitle'](),
    line: () => m['site.openEmail.factKeyLine'](),
  },
  {
    id: 'mailbox',
    icon: EnvelopeSimple,
    title: () => m['site.openEmail.factMailboxTitle'](),
    line: () => m['site.openEmail.factMailboxLine'](),
  },
  {
    id: 'sealed',
    icon: Lock,
    title: () => m['site.platform.factSealedTitle'](),
    line: () => m['site.platform.factSealedLine'](),
  },
  {
    id: 'server',
    icon: HardDrives,
    title: () => m['site.openEmail.factServerTitle'](),
    line: () => m['site.openEmail.factServerLine']({ platform: APP_NAME }),
  },
]

export const SITE_OPEN_EMAIL_RULES: HomepageFact[] = [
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
    line: () => m['site.openEmail.ruleAddressLine']({ name: OPEN_EMAIL_NAME }),
  },
  {
    id: 'checked',
    icon: ShieldCheck,
    title: () => m['site.openEmail.ruleCheckedTitle'](),
    line: () => m['site.openEmail.ruleCheckedLine']({ name: OPEN_EMAIL_NAME }),
  },
]

export const SITE_OPEN_EMAIL_DIFFERENCES: HomepageFact[] = [
  {
    id: 'limits',
    icon: Gauge,
    title: () => m['site.openEmail.differLimitsTitle'](),
    line: () => m['site.openEmail.differLimitsLine']({ name: OPEN_EMAIL_NAME }),
  },
  {
    id: 'sandbox',
    icon: Flask,
    title: () => m['site.openEmail.differSandboxTitle'](),
    line: () => m['site.openEmail.differSandboxLine']({ name: OPEN_EMAIL_NAME }),
  },
  {
    id: 'tracking',
    icon: EyeSlash,
    title: () => m['site.openEmail.differTrackingTitle'](),
    line: () => m['site.openEmail.differTrackingLine']({ name: OPEN_EMAIL_NAME }),
  },
  {
    id: 'receiving',
    icon: TrayArrowDown,
    title: () => m['site.openEmail.differReceivingTitle'](),
    line: () => m['site.openEmail.differReceivingLine'](),
  },
  {
    id: 'scheduled',
    icon: Clock,
    title: () => m['site.openEmail.differScheduledTitle'](),
    line: () => m['site.openEmail.differScheduledLine'](),
  },
  {
    id: 'suppressions',
    icon: Prohibit,
    title: () => m['site.openEmail.differSuppressionsTitle'](),
    line: () => m['site.openEmail.differSuppressionsLine']({ name: OPEN_EMAIL_NAME }),
  },
]

export const siteOpenEmailQuestions = (): FaqEntry[] => [
  {
    q: m['site.openEmail.questionCloud']({ name: OPEN_EMAIL_NAME }),
    a: m['site.openEmail.answerCloud']({ name: OPEN_EMAIL_NAME, platform: APP_NAME }),
  },
  {
    q: m['site.openEmail.questionVolume'](),
    a: m['site.openEmail.answerVolume']({ name: OPEN_EMAIL_NAME }),
  },
  { q: m['site.openEmail.questionSwitch'](), a: m['site.openEmail.answerSwitch']() },
  {
    q: m['site.openEmail.questionPay'](),
    a: m['site.openEmail.answerPay']({ name: OPEN_EMAIL_NAME }),
  },
]
