import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DOCS_HOSTING_ENGINE_ANSWERS,
  DOCS_HOSTING_ENGINE_DOMAIN_RECORDS,
  DOCS_HOSTING_ENGINE_NAME_RECORDS,
  DOCS_HOSTING_ENGINE_SECTION,
} from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import {
  SITE_HOSTING_CHOICE_DEDICATED_FLOORS,
  SITE_HOSTING_CHOICE_QUIET_DAYS,
  SITE_HOSTING_CHOICE_SOURCES,
} from '@/constants/site-hosting-choice'
import { SITE_SENDING_WAY_IDS, SITE_SENDING_WAYS, siteSendingWayOut } from '@/constants/site-sending'
import { docsPlain } from '@/lib/docs-plain'
import { docsSectionBlocks } from '@/lib/docs-sections'
import { homepageCount } from '@/lib/homepage-pricing'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type {
  SiteEngineLine,
  SiteEngineRecord,
  SiteEngineSpeakers,
  SiteEngineStepIds,
} from '@/types/interfaces/site-engine'
import type { SiteHostingChoiceSource } from '@/types/interfaces/site-hosting-choice'
import type { SiteSendingWay } from '@/types/interfaces/site-sending'
import type { DocsBlock } from '@/types/types/docs'
import type { SiteEngineSpeaker } from '@/types/types/site-engine'
import {
  ArrowLeft,
  ArrowRight,
  ArrowsClockwise,
  Browser,
  CalendarBlank,
  CheckCircle,
  Coins,
  Globe,
  HardDrives,
  Hourglass,
  IdentificationCard,
  Lightning,
  LockKey,
  Path,
  Plugs,
  Question,
  Signature,
  TrayArrowDown,
  TrendUp,
  UserCircle,
  UsersThree,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { PixelTallyGroup } from '@repo/ui/types/interfaces/pixel'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_ENGINE_DOCS: string = `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_ENGINE_SECTION}`

export const SITE_ENGINE_FROM: string = 'mail.example.com'

export const SITE_ENGINE_TO: string = 'mx.example.net'

export const SITE_ENGINE_ADDRESS: string = '203.0.113.10'

export const SITE_ENGINE_DOMAIN: string = 'example.com'

export const SITE_ENGINE_RECORDED: string = '2026-12-22'

export const SITE_ENGINE_LINE_MS: number = 900

export const SITE_ENGINE_REST_STEPS: number = 6

export const SITE_ENGINE_SPEAKERS: SiteEngineSpeakers = {
  ENGINE: 'engine',
  SERVER: 'server',
  NOTE: 'note',
}

export const SITE_ENGINE_LINE_CLASSES: Record<SiteEngineSpeaker, string> = {
  [SITE_ENGINE_SPEAKERS.ENGINE]: 'text-foreground font-mono',
  [SITE_ENGINE_SPEAKERS.SERVER]: 'text-muted-foreground font-mono',
  [SITE_ENGINE_SPEAKERS.NOTE]: 'text-foreground font-medium',
}

export const SITE_ENGINE_LINES: SiteEngineLine[] = [
  {
    id: 'hello',
    by: SITE_ENGINE_SPEAKERS.ENGINE,
    icon: ArrowRight,
    text: () => 'EHLO mail.example.com',
  },
  {
    id: 'offer',
    by: SITE_ENGINE_SPEAKERS.SERVER,
    icon: ArrowLeft,
    text: () => '250 STARTTLS',
  },
  {
    id: 'encrypt',
    by: SITE_ENGINE_SPEAKERS.ENGINE,
    icon: ArrowRight,
    text: () => 'STARTTLS',
  },
  {
    id: 'encrypted',
    by: SITE_ENGINE_SPEAKERS.NOTE,
    icon: LockKey,
    text: () => m['site.engine.talkEncrypted'](),
  },
  {
    id: 'from',
    by: SITE_ENGINE_SPEAKERS.ENGINE,
    icon: ArrowRight,
    text: () => 'MAIL FROM:<b-810af2f13bff3e8229359cc612a5a2d8@mail.example.com>',
  },
  {
    id: 'from-taken',
    by: SITE_ENGINE_SPEAKERS.SERVER,
    icon: ArrowLeft,
    text: () => '250 2.1.0 OK',
  },
  {
    id: 'to',
    by: SITE_ENGINE_SPEAKERS.ENGINE,
    icon: ArrowRight,
    text: () => 'RCPT TO:<ada@example.net>',
  },
  {
    id: 'to-taken',
    by: SITE_ENGINE_SPEAKERS.SERVER,
    icon: ArrowLeft,
    text: () => '250 2.1.5 OK',
  },
  {
    id: 'email',
    by: SITE_ENGINE_SPEAKERS.NOTE,
    icon: Signature,
    text: () => m['site.engine.talkEmail'](),
  },
  {
    id: 'taken',
    by: SITE_ENGINE_SPEAKERS.SERVER,
    icon: ArrowLeft,
    text: () => '250 2.0.0 OK, queued as 4f2a91c7',
  },
]

export const SITE_ENGINE_LAST_LINE: number = SITE_ENGINE_LINES.length - 1

export const SITE_ENGINE_TURNS: number = SITE_ENGINE_LINES.length + SITE_ENGINE_REST_STEPS

const tableOf = (label: string): DocsBlock[] =>
  docsSectionBlocks(DOCS_PAGE_HOSTING, DOCS_HOSTING_ENGINE_SECTION, DOCS_BLOCK_KINDS.TABLE).filter(
    (block) => 'label' in block && block.label === label,
  )

export const SITE_ENGINE_ANSWERS: DocsBlock[] = tableOf(DOCS_HOSTING_ENGINE_ANSWERS)

export const SITE_ENGINE_NAME_RECORDS: DocsBlock[] = tableOf(DOCS_HOSTING_ENGINE_NAME_RECORDS)

export const SITE_ENGINE_DOMAIN_RECORDS: SiteEngineRecord[] = tableOf(
  DOCS_HOSTING_ENGINE_DOMAIN_RECORDS,
).flatMap((block) =>
  'rows' in block
    ? block.rows.map(([type = '', host = '', value = '', line = '']) => ({
        type: docsPlain(type),
        host: docsPlain(host),
        value: docsPlain(value),
        line: docsPlain(line),
      }))
    : [],
)

export const SITE_ENGINE_SETTINGS: string = [
  'ENGINE_DELIVERY=direct',
  'ENGINE_CONCURRENCY=20',
  'ENGINE_DOMAIN_CONCURRENCY=2',
  'ENGINE_IPV6=off',
  'ENGINE_RETENTION_DAYS=30',
].join('\n')

export const SITE_ENGINE_FACTS: HomepageFact[] = [
  {
    id: 'price',
    icon: Coins,
    title: () => m['site.engine.factPriceTitle'](),
    line: () => m['site.engine.factPriceLine'](),
  },
  {
    id: 'alone',
    icon: UserCircle,
    title: () => m['site.engine.factAloneTitle'](),
    line: () => m['site.engine.factAloneLine'](),
  },
  {
    id: 'signed',
    icon: Signature,
    title: () => m['site.engine.factSignedTitle'](),
    line: () => m['site.engine.factSignedLine'](),
  },
  {
    id: 'same',
    icon: ArrowsClockwise,
    title: () => m['site.engine.factSameTitle'](),
    line: () => m['site.engine.factSameLine'](),
  },
]

export const SITE_ENGINE_SQUARE: number = 10_000

const floorRow = (id: string, label: string, volume: number): PixelTallyGroup['rows'][number] => ({
  id,
  label,
  value: homepageCount(volume),
  count: volume / SITE_ENGINE_SQUARE,
})

export const siteEngineFloors = (): PixelTallyGroup[] => [
  {
    id: 'services',
    rows: [
      floorRow('sendgrid', 'Twilio SendGrid', SITE_HOSTING_CHOICE_DEDICATED_FLOORS.SENDGRID),
      floorRow('resend', 'Resend', SITE_HOSTING_CHOICE_DEDICATED_FLOORS.RESEND),
      floorRow('mailgun', 'Mailgun', SITE_HOSTING_CHOICE_DEDICATED_FLOORS.MAILGUN),
      floorRow('postmark', 'Postmark', SITE_HOSTING_CHOICE_DEDICATED_FLOORS.POSTMARK),
    ],
  },
]

export const SITE_ENGINE_FITS: HomepageFact[] = [
  {
    id: 'steady',
    icon: TrendUp,
    title: () => m['site.engine.fitsSteadyTitle'](),
    line: () => m['site.engine.fitsSteadyLine'](),
  },
  {
    id: 'below',
    icon: UsersThree,
    title: () => m['site.engine.fitsBelowTitle'](),
    line: () => m['site.engine.fitsBelowLine'](),
  },
  {
    id: 'rare',
    icon: CalendarBlank,
    title: () => m['site.engine.fitsRareTitle'](),
    line: () =>
      m['site.engine.fitsRareLine']({ days: homepageCount(SITE_HOSTING_CHOICE_QUIET_DAYS) }),
  },
]

export const SITE_ENGINE_STEP_IDS: SiteEngineStepIds = {
  PORT: 'port',
  NAME: 'name',
  CHOOSE: 'choose',
  DOMAIN: 'domain',
}

export const SITE_ENGINE_CHOOSE_STEP: number = 3

export const SITE_ENGINE_STEPS: SiteStep[] = [
  {
    id: SITE_ENGINE_STEP_IDS.PORT,
    icon: Plugs,
    title: () => m['site.engine.portTitle'](),
    line: () => m['site.engine.portLine'](),
  },
  {
    id: SITE_ENGINE_STEP_IDS.NAME,
    icon: IdentificationCard,
    title: () => m['site.engine.nameTitle'](),
    line: () => m['site.engine.nameLine'](),
  },
  {
    id: SITE_ENGINE_STEP_IDS.CHOOSE,
    icon: Browser,
    title: () => m['site.engine.chooseTitle'](),
    line: () => m['site.engine.chooseLine'](),
  },
  {
    id: SITE_ENGINE_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.engine.domainTitle'](),
    line: () => m['site.engine.domainLine'](),
  },
]

export const SITE_ENGINE_INSIDE: HomepageFact[] = [
  {
    id: 'turns',
    icon: Path,
    title: () => m['site.engine.insideTurnsTitle'](),
    line: () => m['site.engine.insideTurnsLine'](),
  },
  {
    id: 'first',
    icon: Lightning,
    title: () => m['site.engine.insideFirstTitle'](),
    line: () => m['site.engine.insideFirstLine'](),
  },
  {
    id: 'receives',
    icon: TrayArrowDown,
    title: () => m['site.engine.insideReceivesTitle'](),
    line: () => m['site.engine.insideReceivesLine'](),
  },
  {
    id: 'relay',
    icon: HardDrives,
    title: () => m['site.engine.insideRelayTitle'](),
    line: () => m['site.engine.insideRelayLine'](),
  },
]

export const SITE_ENGINE_STANDS: HomepageFact[] = [
  {
    id: 'proven',
    icon: CheckCircle,
    title: () => m['site.engine.standsProvenTitle'](),
    line: () => m['site.engine.standsProvenLine'](),
  },
  {
    id: 'inbox',
    icon: Question,
    title: () => m['site.engine.standsInboxTitle'](),
    line: () => m['site.engine.standsInboxLine'](),
  },
  {
    id: 'missing',
    icon: Hourglass,
    title: () => m['site.engine.standsMissingTitle'](),
    line: () => m['site.engine.standsMissingLine'](),
  },
  {
    id: 'start',
    icon: TrendUp,
    title: () => m['site.engine.standsStartTitle'](),
    line: () => m['site.engine.standsStartLine'](),
  },
]

export const SITE_ENGINE_SOURCE_IDS: string[] = [
  'gmail',
  'yahoo',
  'outlook',
  'steady',
  'quiet',
  'start',
  'weeks',
  'port',
  'domain',
]

export const SITE_ENGINE_SOURCES: SiteHostingChoiceSource[] = SITE_HOSTING_CHOICE_SOURCES.filter(
  (source) => SITE_ENGINE_SOURCE_IDS.includes(source.id),
)

export const siteEngineOtherWays = (): SiteSendingWay[] =>
  SITE_SENDING_WAYS.filter(
    (way) => way.id !== SITE_SENDING_WAY_IDS.ENGINE && siteSendingWayOut(way),
  )

export const siteEngineQuestions = (): FaqEntry[] => [
  { q: m['site.engine.questionCloud'](), a: m['site.engine.answerCloud']() },
  { q: m['site.engine.questionNeed'](), a: m['site.engine.answerNeed']() },
  { q: m['site.engine.questionWarm'](), a: m['site.engine.answerWarm']() },
  { q: m['site.engine.questionPort'](), a: m['site.engine.answerPort']() },
  { q: m['site.engine.questionSeveral'](), a: m['site.engine.answerSeveral']() },
  { q: m['site.engine.questionListed'](), a: m['site.engine.answerListed']() },
  { q: m['site.engine.questionSwitch'](), a: m['site.engine.answerSwitch']() },
  { q: m['site.engine.questionTracking'](), a: m['site.engine.answerTracking']() },
]
