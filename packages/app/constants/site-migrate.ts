import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { DOCS_PAGE_RESEND } from '@/constants/docs-pages-resend'
import { DOCS_RESEND_BASE, DOCS_RESEND_NODE } from '@/constants/docs-snippets'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteMigrateSections, SiteMigrateStepIds } from '@/types/interfaces/site-migrate'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'
import {
  ArrowsClockwise,
  ArrowsLeftRight,
  ClockCounterClockwise,
  Code,
  DownloadSimple,
  EyeSlash,
  Fingerprint,
  Globe,
  HandPalm,
  Hourglass,
  Key,
  Lock,
  PaperPlaneTilt,
  Prohibit,
  ShieldCheck,
  TextAa,
  UserCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_MIGRATE_STEP_IDS: SiteMigrateStepIds = {
  ADDRESS: 'address',
  KEYS: 'keys',
  IMPORT: 'import',
  DOMAIN: 'domain',
}

export const SITE_MIGRATE_SECTIONS: SiteMigrateSections = {
  ADDRESS: 'address',
  IMPORT: 'import',
  DOMAINS: 'domains',
}

export const SITE_MIGRATE_PATH: string = API_PATHS.DASHBOARD_RESEND

export const SITE_MIGRATE_ADDRESS: string = `${BACKEND_URL}${API_PATHS.DASHBOARD_RESEND}`

export const SITE_MIGRATE_NODE: string = DOCS_RESEND_NODE.replace(
  DOCS_RESEND_BASE,
  SITE_MIGRATE_ADDRESS,
)

const blocksOf = (section: string, kind: DocsBlockKind): DocsBlock[] =>
  DOCS_PAGE_RESEND.sections
    .filter((entry) => entry.id === section)
    .flatMap((entry) => entry.blocks)
    .filter((block) => block.kind === kind)

export const SITE_MIGRATE_SETTINGS: DocsBlock[] = blocksOf(
  SITE_MIGRATE_SECTIONS.ADDRESS,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_MIGRATE_BRINGS: DocsBlock[] = blocksOf(
  SITE_MIGRATE_SECTIONS.IMPORT,
  DOCS_BLOCK_KINDS.TABLE,
)

export const SITE_MIGRATE_DOMAIN: DocsBlock[] = blocksOf(
  SITE_MIGRATE_SECTIONS.DOMAINS,
  DOCS_BLOCK_KINDS.STEPS,
)

export const SITE_MIGRATE_FACTS: HomepageFact[] = [
  {
    id: 'address',
    icon: Code,
    title: () => m['site.migrate.factAddressTitle'](),
    line: () => m['site.migrate.factAddressLine'](),
  },
  {
    id: 'keys',
    icon: Key,
    title: () => m['site.migrate.factKeysTitle'](),
    line: () => m['site.migrate.factKeysLine'](),
  },
  {
    id: 'import',
    icon: DownloadSimple,
    title: () => m['site.migrate.factImportTitle'](),
    line: () => m['site.migrate.factImportLine'](),
  },
  {
    id: 'again',
    icon: ArrowsClockwise,
    title: () => m['site.migrate.factAgainTitle'](),
    line: () => m['site.migrate.factAgainLine'](),
  },
]

export const SITE_MIGRATE_STEPS: SiteStep[] = [
  {
    id: SITE_MIGRATE_STEP_IDS.ADDRESS,
    icon: ArrowsLeftRight,
    title: () => m['site.migrate.moveAddressTitle'](),
    line: () =>
      m['site.migrate.moveAddressLine']({ product: PRODUCT_NAME, path: SITE_MIGRATE_PATH }),
  },
  {
    id: SITE_MIGRATE_STEP_IDS.KEYS,
    icon: Key,
    title: () => m['site.migrate.moveKeysTitle'](),
    line: () => m['site.migrate.moveKeysLine'](),
  },
  {
    id: SITE_MIGRATE_STEP_IDS.IMPORT,
    icon: DownloadSimple,
    title: () => m['site.migrate.moveImportTitle'](),
    line: () => m['site.migrate.moveImportLine'](),
  },
  {
    id: SITE_MIGRATE_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.migrate.moveDomainTitle'](),
    line: () => m['site.migrate.moveDomainLine'](),
  },
]

export const SITE_MIGRATE_IMPORT_FACTS: HomepageFact[] = [
  {
    id: 'safe',
    icon: HandPalm,
    title: () => m['site.migrate.bringsSafeTitle'](),
    line: () => m['site.migrate.bringsSafeLine'](),
  },
  {
    id: 'polite',
    icon: Hourglass,
    title: () => m['site.migrate.bringsPoliteTitle'](),
    line: () => m['site.migrate.bringsPoliteLine'](),
  },
  {
    id: 'sealed',
    icon: Lock,
    title: () => m['site.migrate.bringsSealedTitle'](),
    line: () => m['site.migrate.bringsSealedLine'](),
  },
  {
    id: 'ids',
    icon: Fingerprint,
    title: () => m['site.migrate.bringsIdsTitle'](),
    line: () => m['site.migrate.bringsIdsLine'](),
  },
]

export const SITE_MIGRATE_HOOK_FACTS: HomepageFact[] = [
  {
    id: 'once',
    icon: ShieldCheck,
    title: () => m['site.migrate.hooksOnceTitle'](),
    line: () => m['site.migrate.hooksOnceLine'](),
  },
  {
    id: 'format',
    icon: WebhooksLogo,
    title: () => m['site.migrate.hooksFormatTitle'](),
    line: () => m['site.migrate.hooksFormatLine'](),
  },
]

export const SITE_MIGRATE_DIFFERENCES: HomepageFact[] = [
  {
    id: 'leaves',
    icon: PaperPlaneTilt,
    title: () => m['site.migrate.differLeavesTitle'](),
    line: () => m['site.migrate.differLeavesLine'](),
  },
  {
    id: 'escape',
    icon: TextAa,
    title: () => m['site.migrate.differEscapeTitle'](),
    line: () => m['site.migrate.differEscapeLine'](),
  },
  {
    id: 'contact',
    icon: UserCircle,
    title: () => m['site.migrate.differContactTitle'](),
    line: () => m['site.migrate.differContactLine'](),
  },
  {
    id: 'fields',
    icon: Prohibit,
    title: () => m['site.migrate.differFieldsTitle'](),
    line: () => m['site.migrate.differFieldsLine'](),
  },
  {
    id: 'secret',
    icon: EyeSlash,
    title: () => m['site.migrate.differSecretTitle'](),
    line: () => m['site.migrate.differSecretLine'](),
  },
  {
    id: 'history',
    icon: ClockCounterClockwise,
    title: () => m['site.migrate.differHistoryTitle'](),
    line: () => m['site.migrate.differHistoryLine'](),
  },
]

export const siteMigrateQuestions = (): FaqEntry[] => [
  { q: m['site.migrate.questionAll'](), a: m['site.migrate.answerAll']() },
  { q: m['site.migrate.questionThrough'](), a: m['site.migrate.answerThrough']() },
  { q: m['site.migrate.questionLong'](), a: m['site.migrate.answerLong']() },
  { q: m['site.migrate.questionSent'](), a: m['site.migrate.answerSent']() },
  { q: m['site.migrate.questionAutomations'](), a: m['site.migrate.answerAutomations']() },
  {
    q: m['site.migrate.questionPart']({ product: PRODUCT_NAME }),
    a: m['site.migrate.answerPart']({ product: PRODUCT_NAME }),
  },
]
