import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { docsPagePath } from '@/constants/docs-nav'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_SERVER_SIZES } from '@/constants/site-server-size'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import { siteOtherServices, siteServices, siteServicesNoted } from '@/constants/site-services'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type {
  SiteHostingChoiceFloors,
  SiteHostingChoiceSource,
} from '@/types/interfaces/site-hosting-choice'
import {
  ArrowsLeftRight,
  Binoculars,
  BookOpen,
  BracketsCurly,
  Certificate,
  ClockCounterClockwise,
  Code,
  GitBranch,
  Globe,
  Plugs,
  Pulse,
  Thermometer,
  Timer,
  UserCircle,
  UsersThree,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_PLANS,
  dashboardPlanCostCents,
  dashboardPlanFor,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_HOSTING_CHOICE_DOCS: string = docsPagePath(DOCS_HEADS.HOSTING.slug)

export const SITE_HOSTING_CHOICE_CHECKED: string = '2026-12-17'

export const SITE_HOSTING_CHOICE_BULK_SENDER: number = 5_000

export const SITE_HOSTING_CHOICE_DEDICATED_FLOORS: SiteHostingChoiceFloors = {
  SENDGRID: 50_000,
  RESEND: 90_000,
  MAILGUN: 100_000,
  POSTMARK: 300_000,
}

export const SITE_HOSTING_CHOICE_DEDICATED_FLOOR: number =
  SITE_HOSTING_CHOICE_DEDICATED_FLOORS.SENDGRID

export const SITE_HOSTING_CHOICE_DEDICATED_TOP: number =
  SITE_HOSTING_CHOICE_DEDICATED_FLOORS.POSTMARK

export const SITE_HOSTING_CHOICE_FIRST_DAY_LOW: number = 50

export const SITE_HOSTING_CHOICE_FIRST_DAY_HIGH: number = 100

export const SITE_HOSTING_CHOICE_QUIET_DAYS: number = 30

export const SITE_HOSTING_CHOICE_VOLUMES: number[] = [10_000, 100_000, 500_000, 1_000_000]

export const SITE_HOSTING_CHOICE_TABLE_CLASS: string = 'text-muted-foreground'

export const SITE_HOSTING_CHOICE_NOTE_CLASS: string =
  'bg-background text-muted-foreground py-5 text-[13px] leading-5'

export const SITE_HOSTING_CHOICE_GLANCE_CLASS: string = 'shadow-raised rounded-surface'

export const SITE_HOSTING_CHOICE_SOURCE_LINKS_CLASS: string = 'flex flex-wrap gap-x-5 gap-y-1'

export const SITE_HOSTING_CHOICE_FITS_CLASS: string = 'text-foreground'

export const SITE_HOSTING_CHOICE_SAME: HomepageFact[] = [
  {
    id: 'code',
    icon: GitBranch,
    title: () => m['site.hostingChoice.sameCodeTitle'](),
    line: () => m['site.hostingChoice.sameCodeLine'](),
  },
  {
    id: 'api',
    icon: BracketsCurly,
    title: () => m['site.hostingChoice.sameApiTitle'](),
    line: () => m['site.hostingChoice.sameApiLine'](),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.hostingChoice.sameDomainTitle'](),
    line: () => m['site.hostingChoice.sameDomainLine'](),
  },
  {
    id: 'source',
    icon: BRAND_ICONS.GITHUB,
    title: () => m['site.hostingChoice.sameSourceTitle'](),
    line: () => m['site.hostingChoice.sameSourceLine'](),
  },
]

export const SITE_HOSTING_CHOICE_ENGINE: HomepageFact[] = [
  {
    id: 'port',
    icon: Plugs,
    title: () => m['site.hostingChoice.enginePortTitle'](),
    line: () => m['site.hostingChoice.enginePortLine'](),
  },
  {
    id: 'reverse-dns',
    icon: ArrowsLeftRight,
    title: () => m['site.hostingChoice.enginePtrTitle'](),
    line: () => m['site.hostingChoice.enginePtrLine'](),
  },
  {
    id: 'warm-up',
    icon: Thermometer,
    title: () => m['site.hostingChoice.engineWarmTitle'](),
    line: () => m['site.hostingChoice.engineWarmLine'](),
  },
  {
    id: 'steady',
    icon: Pulse,
    title: () => m['site.hostingChoice.engineSteadyTitle'](),
    line: () =>
      m['site.hostingChoice.engineSteadyLine']({
        count: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOOR),
        top: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_TOP),
      }),
  },
  {
    id: 'past',
    icon: ClockCounterClockwise,
    title: () => m['site.hostingChoice.enginePastTitle'](),
    line: () => m['site.hostingChoice.enginePastLine'](),
  },
  {
    id: 'watch',
    icon: Binoculars,
    title: () => m['site.hostingChoice.engineWatchTitle'](),
    line: () => m['site.hostingChoice.engineWatchLine'](),
  },
]

export const SITE_HOSTING_CHOICE_FAVOUR: HomepageFact[] = [
  {
    id: 'rules',
    icon: BookOpen,
    title: () => m['site.hostingChoice.favourRulesTitle'](),
    line: () => m['site.hostingChoice.favourRulesLine'](),
  },
  {
    id: 'alone',
    icon: UserCircle,
    title: () => m['site.hostingChoice.favourAloneTitle'](),
    line: () => m['site.hostingChoice.favourAloneLine'](),
  },
  {
    id: 'domain',
    icon: Certificate,
    title: () => m['site.hostingChoice.favourDomainTitle'](),
    line: () => m['site.hostingChoice.favourDomainLine'](),
  },
  {
    id: 'ends',
    icon: Timer,
    title: () => m['site.hostingChoice.favourEndsTitle'](),
    line: () => m['site.hostingChoice.favourEndsLine'](),
  },
]

export const SITE_HOSTING_CHOICE_MOVE: HomepageFact[] = [
  {
    id: 'code',
    icon: Code,
    title: () => m['site.hostingChoice.moveCodeTitle'](),
    line: () => m['site.hostingChoice.moveCodeLine'](),
  },
  {
    id: 'contacts',
    icon: UsersThree,
    title: () => m['site.hostingChoice.moveContactsTitle'](),
    line: () =>
      m['site.hostingChoice.moveContactsLine']({
        rows: homepageCount(DASHBOARD_EXPORT_MAX_ROWS),
      }),
  },
  {
    id: 'domains',
    icon: Globe,
    title: () => m['site.hostingChoice.moveDomainsTitle'](),
    line: () => m['site.hostingChoice.moveDomainsLine'](),
  },
]

export const SITE_HOSTING_CHOICE_SOURCES: SiteHostingChoiceSource[] = [
  {
    id: 'gmail',
    says: () =>
      m['site.hostingChoice.sourceGmail']({
        count: homepageCount(SITE_HOSTING_CHOICE_BULK_SENDER),
      }),
    pages: [
      { name: 'Google', url: 'https://support.google.com/mail/answer/81126' },
      { name: 'Google FAQ', url: 'https://support.google.com/mail/answer/14229414' },
    ],
  },
  {
    id: 'yahoo',
    says: () => m['site.hostingChoice.sourceYahoo'](),
    pages: [
      { name: 'Yahoo', url: 'https://senders.yahooinc.com/best-practices/' },
      { name: 'Yahoo FAQ', url: 'https://senders.yahooinc.com/faqs/' },
    ],
  },
  {
    id: 'outlook',
    says: () =>
      m['site.hostingChoice.sourceOutlook']({
        count: homepageCount(SITE_HOSTING_CHOICE_BULK_SENDER),
      }),
    pages: [
      {
        name: 'Microsoft',
        url: 'https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730',
      },
      {
        name: 'Outlook.com Postmaster',
        url: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Policies',
      },
    ],
  },
  {
    id: 'new-address',
    says: () => m['site.hostingChoice.sourceNewAddress'](),
    pages: [
      {
        name: 'Outlook.com Postmaster',
        url: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Troubleshooting',
      },
      {
        name: 'Amazon SES',
        url: 'https://docs.aws.amazon.com/ses/latest/dg/managed-dedicated-sending.html',
      },
    ],
  },
  {
    id: 'weeks',
    says: () => m['site.hostingChoice.sourceWeeks'](),
    pages: [
      {
        name: 'Amazon SES',
        url: 'https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip-warming.html',
      },
    ],
  },
  {
    id: 'start',
    says: () =>
      m['site.hostingChoice.sourceStart']({
        low: homepageCount(SITE_HOSTING_CHOICE_FIRST_DAY_LOW),
        high: homepageCount(SITE_HOSTING_CHOICE_FIRST_DAY_HIGH),
      }),
    pages: [
      {
        name: 'Twilio SendGrid',
        url: 'https://www.twilio.com/en-us/resource-center/email-guide-ip-warm-up',
      },
      {
        name: 'Mailgun',
        url: 'https://help.mailgun.com/hc/en-us/articles/1260803448249-Can-you-describe-the-IP-warm-up-process',
      },
    ],
  },
  {
    id: 'steady',
    says: () =>
      m['site.hostingChoice.sourceSteady']({
        sendgrid: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOORS.SENDGRID),
        resend: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOORS.RESEND),
        mailgun: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOORS.MAILGUN),
        postmark: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOORS.POSTMARK),
      }),
    pages: [
      { name: 'Amazon SES', url: 'https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip.html' },
      {
        name: 'Twilio SendGrid',
        url: 'https://www.twilio.com/en-us/resource-center/email-guide-ip-warm-up',
      },
      {
        name: 'Resend',
        url: 'https://resend.com/docs/knowledge-base/how-do-dedicated-ips-work',
      },
      {
        name: 'Mailgun',
        url: 'https://help.mailgun.com/hc/en-us/articles/202453900-When-do-I-need-a-dedicated-IP-address',
      },
      { name: 'Postmark', url: 'https://postmarkapp.com/dedicated-ips' },
    ],
  },
  {
    id: 'quiet',
    says: () =>
      m['site.hostingChoice.sourceQuiet']({
        days: homepageCount(SITE_HOSTING_CHOICE_QUIET_DAYS),
      }),
    pages: [
      {
        name: 'Twilio SendGrid',
        url: 'https://www.twilio.com/docs/sendgrid/concepts/reputation/warm-up-ip-addresses',
      },
    ],
  },
  {
    id: 'shared',
    says: () => m['site.hostingChoice.sourceShared'](),
    pages: [{ name: 'Google', url: 'https://support.google.com/mail/answer/81126' }],
  },
  {
    id: 'domain',
    says: () => m['site.hostingChoice.sourceDomain'](),
    pages: [
      { name: 'Yahoo', url: 'https://senders.yahooinc.com/best-practices/' },
      {
        name: 'Outlook.com Postmaster',
        url: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Troubleshooting',
      },
    ],
  },
  {
    id: 'new-domain',
    says: () => m['site.hostingChoice.sourceNewDomain'](),
    pages: [{ name: 'M3AAWG', url: 'https://www.m3aawg.org/senderbcp' }],
  },
  {
    id: 'port',
    says: () => m['site.hostingChoice.sourcePort'](),
    pages: [
      {
        name: 'AWS',
        url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-resource-limits.html',
      },
      {
        name: 'Google Cloud',
        url: 'https://docs.cloud.google.com/firewall/docs/firewalls#blockedtraffic',
      },
      { name: 'DigitalOcean', url: 'https://docs.digitalocean.com/support/why-is-smtp-blocked/' },
      { name: 'Hetzner', url: 'https://docs.hetzner.com/cloud/servers/faq/' },
    ],
  },
  {
    id: 'past',
    says: () => m['site.hostingChoice.sourcePast'](),
    pages: [
      { name: 'Spamhaus', url: 'https://www.spamhaus.org/faqs/combined-spam-sources-css/' },
      { name: 'Spamhaus guidelines', url: 'https://www.spamhaus.org/sender-guidelines/' },
    ],
  },
  {
    id: 'watch',
    says: () => m['site.hostingChoice.sourceWatch'](),
    pages: [
      { name: 'Google', url: 'https://support.google.com/mail/answer/9981691' },
      {
        name: 'Outlook.com Postmaster',
        url: 'https://substrate.office.com/ip-domain-management-snds/Postmaster/Services',
      },
      { name: 'Yahoo', url: 'https://senders.yahooinc.com/complaint-feedback-loop/' },
    ],
  },
]

export const SITE_HOSTING_CHOICE_SOURCE_JOIN: string = ', '

export const siteHostingChoiceSourceHead = (): string[] => [
  m['site.hostingChoice.sourcesSays'](),
  m['site.hostingChoice.sourcesPages'](),
]

export const siteHostingChoiceSourceRows = (sources: SiteHostingChoiceSource[]): string[][] =>
  sources.map((source) => [
    source.says(),
    source.pages.map((page) => page.name).join(SITE_HOSTING_CHOICE_SOURCE_JOIN),
  ])

export const siteHostingChoiceGlanceHead = (): string[] => [
  m['site.hostingChoice.glanceWhat'](),
  m['site.hostingChoice.glanceCloud'](),
  m['site.hostingChoice.glanceServer'](),
]

export const siteHostingChoiceGlanceRows = (): string[][] => [
  [
    m['site.hostingChoice.glanceStart'](),
    m['site.hostingChoice.glanceStartCloud'](),
    m['site.hostingChoice.glanceStartServer'](),
  ],
  [
    m['site.hostingChoice.glancePay'](),
    m['site.hostingChoice.glancePayCloud'](),
    m['site.hostingChoice.glancePayServer'](),
  ],
  [
    m['site.hostingChoice.glanceData'](),
    m['site.hostingChoice.rowDataCloud'](),
    m['site.hostingChoice.glanceDataServer'](),
  ],
  [
    m['site.hostingChoice.glanceDelivery'](),
    m['site.hostingChoice.glanceDeliveryCloud']({ platform: APP_NAME }),
    m['site.hostingChoice.glanceDeliveryServer'](),
  ],
  [
    m['site.hostingChoice.glanceUpkeep'](),
    m['site.hostingChoice.glanceUpkeepCloud'](),
    m['site.hostingChoice.glanceUpkeepServer'](),
  ],
]

export const siteHostingChoiceCaseHead = (): string[] => [
  m['site.hostingChoice.casesCase'](),
  m['site.hostingChoice.casesFits'](),
  m['site.hostingChoice.casesWhy'](),
]

export const siteHostingChoiceCaseRows = (): string[][] => [
  [
    m['site.hostingChoice.caseTodayCase'](),
    m['site.hostingChoice.glanceCloud'](),
    m['site.hostingChoice.caseTodayWhy'](),
  ],
  [
    m['site.hostingChoice.caseNewCase'](),
    m['site.hostingChoice.caseNewFits']({ services: siteServices() }),
    m['site.hostingChoice.caseNewWhy'](),
  ],
  [
    m['site.hostingChoice.caseLittleCase'](),
    m['site.hostingChoice.glanceCloud'](),
    m['site.hostingChoice.caseLittleWhy']({
      count: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_FLOOR),
      top: homepageCount(SITE_HOSTING_CHOICE_DEDICATED_TOP),
    }),
  ],
  [
    m['site.hostingChoice.caseNobodyCase'](),
    m['site.hostingChoice.glanceCloud'](),
    m['site.hostingChoice.caseNobodyWhy'](),
  ],
  [
    m['site.hostingChoice.caseKeepCase'](),
    m['site.hostingChoice.caseKeepFits']({ services: siteServices() }),
    m['site.hostingChoice.caseKeepWhy'](),
  ],
  [
    m['site.hostingChoice.caseDataCase'](),
    m['site.hostingChoice.setupsEngine'](),
    m['site.hostingChoice.caseDataWhy'](),
  ],
  [
    m['site.hostingChoice.caseVolumeCase'](),
    m['site.hostingChoice.setupsEngine'](),
    m['site.hostingChoice.caseVolumeWhy'](),
  ],
  [
    m['site.hostingChoice.caseSmtpCase'](),
    m['site.hostingChoice.glanceServer'](),
    m['site.hostingChoice.caseSmtpWhy'](),
  ],
  [
    m['site.hostingChoice.caseCodeCase'](),
    m['site.hostingChoice.glanceServer'](),
    m['site.hostingChoice.caseCodeWhy'](),
  ],
]

export const siteHostingChoiceSetupHead = (): string[] => [
  m['site.hostingChoice.setupsWhat'](),
  m['site.hostingChoice.glanceCloud'](),
  m['site.hostingChoice.setupsService'](),
  m['site.hostingChoice.setupsEngine'](),
]

export const siteHostingChoiceSetupRows = (): string[][] => [
  [
    m['site.hostingChoice.rowRuns'](),
    m['site.hostingChoice.rowRunsCloud'](),
    m['site.hostingChoice.rowRunsYou'](),
    m['site.hostingChoice.rowRunsYou'](),
  ],
  [
    m['site.hostingChoice.rowData'](),
    m['site.hostingChoice.rowDataCloud'](),
    m['site.hostingChoice.rowDataServer'](),
    m['site.hostingChoice.rowDataServer'](),
  ],
  [
    m['site.hostingChoice.rowDelivers'](),
    APP_NAME,
    m['site.hostingChoice.rowDeliversService']({ services: siteServices() }),
    m['site.hostingChoice.rowDeliversEngine'](),
  ],
  [
    m['site.hostingChoice.rowReputation'](),
    m['site.hostingChoice.rowReputationService'](),
    m['site.hostingChoice.rowReputationService'](),
    m['site.hostingChoice.rowReputationEngine'](),
  ],
  [
    m['site.hostingChoice.rowPay'](),
    m['site.hostingChoice.glancePayCloud'](),
    m['site.hostingChoice.rowPayService'](),
    m['site.hostingChoice.costEnginePrice'](),
  ],
  [
    m['site.hostingChoice.rowUpkeep'](),
    m['site.hostingChoice.rowUpkeepCloud'](),
    m['site.hostingChoice.rowUpkeepService'](),
    m['site.hostingChoice.rowUpkeepEngine'](),
  ],
  [
    m['site.hostingChoice.rowLimits'](),
    m['site.hostingChoice.rowLimitsCloud'](),
    m['site.hostingChoice.rowLimitsService'](),
    m['site.hostingChoice.rowLimitsEngine'](),
  ],
  [
    m['site.hostingChoice.rowSmtp'](),
    m['site.hostingChoice.rowSmtpCloud'](),
    m['site.hostingChoice.rowSmtpServer'](),
    m['site.hostingChoice.rowSmtpServer'](),
  ],
]

export const siteHostingChoiceCostHead = (): string[] => [
  m['site.hostingChoice.costVolume'](),
  m['site.hostingChoice.glanceCloud'](),
  m['site.hostingChoice.setupsService'](),
  m['site.hostingChoice.setupsEngine'](),
]

const freeEmails = (): number =>
  DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE].limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? 0

export const siteHostingChoiceCostRows = (): string[][] =>
  [freeEmails(), ...SITE_HOSTING_CHOICE_VOLUMES].map((emails) => {
    const plan = dashboardPlanFor(emails)

    return [
      homepageCount(emails),
      plan
        ? m['site.hostingChoice.costCloudPrice']({
            price: homepageMoney(
              dashboardPlanCostCents(plan, DASHBOARD_BILLING_INTERVALS.MONTH, emails),
            ),
            plan: plan.name,
          })
        : m['site.hostingChoice.costCloudEnterprise'](),
      m['site.hostingChoice.costServicePrice'](),
      m['site.hostingChoice.costEnginePrice'](),
    ]
  })

export const siteHostingChoiceCostNote = (): string =>
  m['site.hostingChoice.costNote']({
    cpus: SITE_SERVER_SIZES.SMALLEST.cpus,
    memory: SITE_SERVER_SIZES.SMALLEST.memoryGb,
    disk: SITE_SERVER_SIZES.SMALLEST.diskGb,
  })

export const siteHostingChoiceQuestions = (): FaqEntry[] => [
  { q: m['site.hostingChoice.questionFree'](), a: m['site.hostingChoice.answerFree']() },
  {
    q: m['site.hostingChoice.questionInbox'](),
    a: m['site.hostingChoice.answerInbox']({ services: siteServices() }),
  },
  {
    q: m['site.hostingChoice.questionProvider'](),
    a: siteServicesNoted(
      m['site.hostingChoice.answerProvider']({
        engine: PRODUCT_ENGINE_NAME,
        platform: APP_NAME,
        services: siteOtherServices(),
      }),
    ),
  },
  {
    q: m['site.hostingChoice.questionBoth'](),
    a: m['site.hostingChoice.answerBoth']({ platform: APP_NAME }),
  },
  {
    q: m['site.hostingChoice.questionCheaper'](),
    a: m['site.hostingChoice.answerCheaper']({
      plan: DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE].name,
      emails: homepageCount(freeEmails()),
    }),
  },
  {
    q: m['site.hostingChoice.questionLose'](),
    a: siteServerHas(SITE_SERVER_CLOUDFLARE_VERSION)
      ? m['site.hostingChoice.answerLoseServices']({
          openEmail: OPEN_EMAIL_NAME,
          cloudflare: CLOUDFLARE_EMAIL_NAME,
        })
      : m['site.hostingChoice.answerLose']({ openEmail: OPEN_EMAIL_NAME }),
  },
  { q: m['site.hostingChoice.questionMove'](), a: m['site.hostingChoice.answerMove']() },
  {
    q: m['site.selfHost.questionUpdates'](),
    a: m['site.selfHost.answerUpdates']({ version: SITE_SERVER_OPEN_EMAIL_VERSION }),
  },
]
