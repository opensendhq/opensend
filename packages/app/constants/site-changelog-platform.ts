import {
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_STYLES,
} from '@repo/api/constants/dashboard-starter-kit'
import {
  DASHBOARD_FILLED_MAX,
  DASHBOARD_INVITATION_DAYS,
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_NOTICE_RENEWAL_AHEAD_DAYS } from '@repo/api/constants/dashboard-notice-marks'
import { IMAGE_INPUT_MAX_BYTES, MIB } from '@repo/api/constants/images'
import {
  DASHBOARD_ANSWERS_PER_DAY,
  DASHBOARD_ANSWERS_PER_WINDOW,
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_LOOP_MAX,
  DASHBOARD_AUTOMATION_SHARES_MAX,
  DASHBOARD_CHAINED_PER_WINDOW,
  DASHBOARD_CONTACT_PROPERTIES_MAX,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_TEXT_MEGABYTES } from '@repo/api/constants/dashboard-text'
import {
  DASHBOARD_BACKUP_CODE_COUNT,
  DASHBOARD_TWO_FACTOR_FRESH_MINUTES,
} from '@repo/api/constants/dashboard-two-factor'
import { DASHBOARD_ASK_FILES_MAX } from '@repo/api/constants/dashboard-ask-files'
import {
  DASHBOARD_FREE_AI_PER_DAY,
  DASHBOARD_FREE_AI_STEPS_PER_DAY,
  DASHBOARD_MOST_AI_PER_DAY,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
} from '@repo/api/constants/dashboard-plans'
import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_CLI_PATH,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SDK_PATH,
  SITE_CHANGELOG_SERVER_PATH,
} from '@/constants/site-changelog-sets'
import {
  AGENT_INSTALL_CHATGPT_SECTION,
  AGENT_INSTALL_CLAUDE_SECTION,
} from '@/constants/agent-installs'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { SITE_CHANGELOG_CEILING_NOTE } from '@/constants/site-changelog-ceiling'
import {
  SITE_CHANGELOG_PHONE,
  SITE_CHANGELOG_SETTINGS_PAGES,
} from '@/constants/site-changelog-settings'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  SITE_SENDING_HOLDS_LINE,
  SITE_SERVER_CONTENT_ID_ENGINE,
  SITE_SERVER_CONTENT_ID_VERSION,
} from '@/constants/site-changelog-server'
import { SITE_SKILL_INSTALL } from '@/constants/site-agent-files'
import { SITE_PAST_PATHS } from '@/constants/site-past-paths'
import { SITE_CHANGELOG_INBOX_EVENT_COUNT } from '@/constants/site-changelog-inboxes'
import {
  SITE_CHANGELOG_BROADCAST_REASONS,
  SITE_CHANGELOG_OPENED_ONCE,
  SITE_CHANGELOG_PAGE_KEPT,
} from '@/constants/site-changelog-server-ways'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_INBOXES_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
  SITE_SERVER_PUBLIC_ONLY_VERSION,
  SITE_SERVER_SETTINGS_PAGES_VERSION,
} from '@/constants/site-server-versions'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
} from '@repo/api/constants/dashboard-key-requests'
import { DASHBOARD_RESET_MINUTES } from '@repo/api/constants/dashboard-host'
import { DASHBOARD_CONTACT_AUDIENCES_MAX } from '@repo/api/constants/dashboard-people'
import {
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_TOLD_MAX,
} from '@repo/api/constants/dashboard-webhooks'
import {
  DASHBOARD_HOSTED_FONTS,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DASHBOARD_BATCH_CHARS_MAX, DASHBOARD_BATCH_MAX } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_BROADCAST_CHUNK } from '@repo/api/constants/dashboard-broadcasts'
import { chatgptAddressOf } from '@repo/api/constants/mcp-address'
import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import {
  PRODUCT_API_URL,
  PRODUCT_APP_HOST,
  PRODUCT_ENGINE_NAME,
  PRODUCT_MCP_REGISTRY_NAME,
  PRODUCT_MCP_URL,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_STATUS_HOST,
} from '@repo/api/constants/product-config'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { SITE_MIGRATE_SOURCE } from '@/constants/site-pages'
import {
  SITE_AMAZON_SES_PATH,
  SITE_CLOUDFLARE_PATH,
  SITE_ENGINE_PATH,
  SITE_OPEN_EMAIL_PATH,
} from '@/constants/site-sending'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const agent = (client: string): string => fillPath(APP_PATHS.AGENT_CLIENT, { client })

const countOf = (value: number): string => new Intl.NumberFormat(getLocale()).format(value)

export const SITE_CHANGELOG_PLATFORM: SiteChangelogRelease[] = [
  {
    date: '2027-01-02',
    title: () => m['site.changelog.releases.p0102Title'](),
    summary: () => m['site.changelog.releases.p0102Summary'](),
    changes: [
      SITE_CHANGELOG_SETTINGS_PAGES,
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planCardsLead'](),
        line: () => m['site.changelog.notes.planCardsLine'](),
      },
      SITE_CHANGELOG_CEILING_NOTE,
      SITE_CHANGELOG_PHONE,
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askDocsLead'](),
        line: () => m['site.changelog.notes.askDocsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askLightLead'](),
        line: () => m['site.changelog.notes.askLightLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.docsSidebarLead'](),
        line: () => m['site.changelog.notes.docsSidebarLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.wayPagesLead'](),
        line: () =>
          m['site.changelog.notes.wayPagesLine']({
            engine: PRODUCT_ENGINE_NAME,
            platform: APP_NAME,
            openEmail: OPEN_EMAIL_NAME,
            cloudflare: CLOUDFLARE_EMAIL_NAME,
            amazon: AMAZON_SES_NAME,
          }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({
            version: SITE_SERVER_SETTINGS_PAGES_VERSION,
          }),
        line: () => m['site.changelog.notes.serverEighthOutLine'](),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
    ],
  },
  {
    date: '2027-01-01',
    title: () => m['site.changelog.releases.p0101Title'](),
    summary: () => m['site.changelog.releases.p0101Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
        line: () => m['site.changelog.notes.serverSeventhOutLine'](),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_CLOUDFLARE_VERSION }),
        line: () =>
          m['site.changelog.notes.serverSixthOutLine']({
            cloudflare: CLOUDFLARE_EMAIL_NAME,
            amazon: AMAZON_SES_NAME,
          }),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
      SITE_CHANGELOG_BROADCAST_REASONS,
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.freeToolsLead'](),
        line: () => m['site.changelog.notes.freeToolsLine'](),
        to: APP_PATHS.TOOLS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.dnsGuidesLead'](),
        line: () => m['site.changelog.notes.dnsGuidesLine'](),
        to: docs('dns'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.bounceCodesLead'](),
        line: () => m['site.changelog.notes.bounceCodesLine'](),
        to: docs('bounce-codes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.templateCodeLead'](),
        line: () => m['site.changelog.notes.templateCodeLine'](),
        to: APP_PATHS.TEMPLATES,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.paymentLettersLead'](),
        line: () => m['site.changelog.notes.paymentLettersLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.paymentAheadLead'](),
        line: () => m['site.changelog.notes.paymentAheadLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.yearlyPriceLead'](),
        line: () => m['site.changelog.notes.yearlyPriceLine'](),
        to: APP_PATHS.PRICING,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.checkoutLookLead'](),
        line: () => m['site.changelog.notes.checkoutLookLine'](),
        to: APP_PATHS.PRICING,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.answersJoinFilesLead'](),
        line: () => m['site.changelog.notes.answersJoinFilesLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.hostingSidesLead'](),
        line: () =>
          m['site.changelog.notes.hostingSidesLine']({ engine: PRODUCT_ENGINE_NAME }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.agentPagesLead'](),
        line: () => m['site.changelog.notes.agentPagesLine'](),
        to: APP_PATHS.AGENTS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.analyticsLaterLead'](),
        line: () => m['site.changelog.notes.analyticsLaterLine'](),
        to: APP_PATHS.PRIVACY,
      },
      SITE_CHANGELOG_OPENED_ONCE,
      SITE_CHANGELOG_PAGE_KEPT,
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.openPagesLead'](),
        line: () => m['site.changelog.notes.openPagesLine'](),
        to: APP_PATHS.CHANGELOG,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboxGuideLead'](),
        line: () => m['site.changelog.notes.inboxGuideLine'](),
        to: docs('inboxes'),
      },
    ],
  },
  {
    date: '2026-12-31',
    title: () => m['site.changelog.releases.p1231Title'](),
    summary: () => m['site.changelog.releases.p1231Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.extraEmailsLead'](),
        line: () => m['site.changelog.notes.extraEmailsLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planSwitchLead'](),
        line: () => m['site.changelog.notes.planSwitchLine'](),
        to: APP_PATHS.PRICING,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.extraEmailsOwedLead'](),
        line: () => m['site.changelog.notes.extraEmailsOwedLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.limitHelpsLead'](),
        line: () => m['site.changelog.notes.limitHelpsLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.stripePaymentsLead'](),
        line: () => m['site.changelog.notes.stripePaymentsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.onePlanChangeLead'](),
        line: () => m['site.changelog.notes.onePlanChangeLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.cancelledExtraLead'](),
        line: () => m['site.changelog.notes.cancelledExtraLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.blockedUncountedLead'](),
        line: () => m['site.changelog.notes.blockedUncountedLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverNextWayLead']({ service: CLOUDFLARE_EMAIL_NAME }),
        line: () =>
          m['site.changelog.notes.platformCloudflareLine']({
            version: SITE_SERVER_CLOUDFLARE_VERSION,
          }),
        to: SITE_CLOUDFLARE_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverNextWayLead']({ service: AMAZON_SES_NAME }),
        line: () =>
          m['site.changelog.notes.platformAmazonSesLine']({
            version: SITE_SERVER_AMAZON_SES_VERSION,
          }),
        to: SITE_AMAZON_SES_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.invitationRefusedLead'](),
        line: () => m['site.changelog.notes.platformInvitationRefusedLine'](),
        to: docs('authentication'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.batchKeyLead'](),
        line: () => m['site.changelog.notes.batchKeyLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.importWaitsLead'](),
        line: () => m['site.changelog.notes.importWaitsLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.stepGivenUpLead'](),
        line: () => m['site.changelog.notes.stepGivenUpLine'](),
        to: docs('automations'),
      },
    ],
  },
  {
    date: '2026-12-29',
    title: () => m['site.changelog.releases.p1229Title'](),
    summary: () =>
      m['site.changelog.releases.p1229Summary']({
        count: DASHBOARD_MOST_AI_STEPS_PER_DAY,
        free: DASHBOARD_FREE_AI_STEPS_PER_DAY,
      }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.BREAKING,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpBeforeGoneLead'](),
        line: () =>
          m['site.changelog.notes.mcpBeforeGoneLine']({
            before: `${PRODUCT_API_URL}${SITE_PAST_PATHS.MCP}`,
            address: PRODUCT_MCP_URL,
          }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboxesEverywhereLead'](),
        line: () => m['site.changelog.notes.inboxesEverywhereLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_INBOXES_VERSION }),
        line: () => m['site.changelog.notes.serverFifthOutLine'](),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.aiStepsPlanLead'](),
        line: () =>
          m['site.changelog.notes.aiStepsPlanLine']({
            count: DASHBOARD_MOST_AI_STEPS_PER_DAY,
            free: DASHBOARD_FREE_AI_STEPS_PER_DAY,
          }),
        to: docs('automations'),
      },
    ],
  },
  {
    date: '2026-12-28',
    title: () => m['site.changelog.releases.p1227Title'](),
    summary: () => m['site.changelog.releases.p1227Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformInboxesLead'](),
        line: () => m['site.changelog.notes.platformInboxesLine'](),
        to: feature('inboxes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.platformInboxAgentLead'](),
        line: () =>
          m['site.changelog.notes.platformInboxAgentLine']({
            count: DASHBOARD_MOST_AI_PER_DAY,
            free: DASHBOARD_FREE_AI_PER_DAY,
          }),
        to: docs('inboxes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformForwardingLead'](),
        line: () => m['site.changelog.notes.platformForwardingLine'](),
        to: docs('inboxes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformSenderLead'](),
        line: () => m['site.changelog.notes.platformSenderLine'](),
        to: docs('inboxes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformBlockLead'](),
        line: () => m['site.changelog.notes.platformBlockLine'](),
        to: docs('inboxes'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () =>
          m['site.changelog.notes.inboxEventsLead']({ count: SITE_CHANGELOG_INBOX_EVENT_COUNT }),
        line: () => m['site.changelog.notes.platformInboxEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.platformInboxResendLead'](),
        line: () =>
          m['site.changelog.notes.platformInboxResendLine']({ path: API_PATHS.DASHBOARD_RESEND }),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.answersJoinLead'](),
        line: () => m['site.changelog.notes.answersJoinLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformInfectedLead'](),
        line: () => m['site.changelog.notes.platformInfectedLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.platformAskShownLead'](),
        line: () => m['site.changelog.notes.platformAskShownLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.fasterDashboardLead'](),
        line: () => m['site.changelog.notes.fasterDashboardLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.fasterSendsLead'](),
        line: () => m['site.changelog.notes.fasterSendsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.fasterPicturesLead'](),
        line: () => m['site.changelog.notes.fasterPicturesLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.fasterListsLead'](),
        line: () => m['site.changelog.notes.fasterListsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AUDIENCES,
        lead: () => m['site.changelog.notes.fasterMovesLead'](),
        line: () => m['site.changelog.notes.fasterMovesLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.fasterSiteLead'](),
        line: () => m['site.changelog.notes.fasterSiteLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.ownTabLead'](),
        line: () => m['site.changelog.notes.ownTabLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.limitsTogetherLead'](),
        line: () => m['site.changelog.notes.limitsTogetherLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.runsOnceLead'](),
        line: () => m['site.changelog.notes.runsOnceLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.oneKeyLead'](),
        line: () => m['site.changelog.notes.oneKeyLine'](),
      },
    ],
  },
  {
    date: '2026-12-23',
    title: () => m['site.changelog.releases.p1223Title'](),
    summary: () => m['site.changelog.releases.p1223Summary']({ platform: APP_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.chatgptLead'](),
        line: () =>
          m['site.changelog.notes.chatgptLine']({ address: chatgptAddressOf(PRODUCT_API_URL) }),
        to: agent(AGENT_INSTALL_CHATGPT_SECTION),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.claudeAddLead'](),
        line: () => m['site.changelog.notes.claudeAddLine'](),
        to: agent(AGENT_INSTALL_CLAUDE_SECTION),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.agentSkillLead'](),
        line: () => m['site.changelog.notes.agentSkillLine']({ command: SITE_SKILL_INSTALL }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.agentCatalogLead'](),
        line: () => m['site.changelog.notes.agentCatalogLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteSteadyLead'](),
        line: () => m['site.changelog.notes.siteSteadyLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.wholeWindowLead'](),
        line: () => m['site.changelog.notes.wholeWindowLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.twoVersionsLead'](),
        line: () => m['site.changelog.notes.twoVersionsLine']({ platform: APP_NAME }),
        to: APP_PATHS.HOSTING_CHOICE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.authorizeNamedLead'](),
        line: () => m['site.changelog.notes.authorizeNamedLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askWholeLead'](),
        line: () => m['site.changelog.notes.askWholeLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.mailStaysInsideLead'](),
        line: () => m['site.changelog.notes.mailStaysInsideLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.removedStaysLead'](),
        line: () => m['site.changelog.notes.removedStaysLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.joinYourselfLead'](),
        line: () => m['site.changelog.notes.joinYourselfLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.signOutElsewhereLead'](),
        line: () => m['site.changelog.notes.signOutElsewhereLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.signInNarrowedLead'](),
        line: () =>
          m['site.changelog.notes.signInNarrowedLine']({
            minutes: countOf(DASHBOARD_TWO_FACTOR_FRESH_MINUTES),
          }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.codeYoursLead'](),
        line: () => m['site.changelog.notes.codeYoursLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.shortAccessLead'](),
        line: () => m['site.changelog.notes.shortAccessLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_PUBLIC_ONLY_VERSION }),
        line: () => m['site.changelog.notes.serverFourthOutLine'](),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.answersArriveLead'](),
        line: () => m['site.changelog.notes.answersArriveLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.foundRenamedLead'](),
        line: () => m['site.changelog.notes.foundRenamedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.answersStopLead'](),
        line: () =>
          m['site.changelog.notes.answersStopLine']({
            answers: countOf(DASHBOARD_ANSWERS_PER_WINDOW),
            daily: countOf(DASHBOARD_ANSWERS_PER_DAY),
            chained: countOf(DASHBOARD_CHAINED_PER_WINDOW),
          }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.filledSizeLead'](),
        line: () =>
          m['site.changelog.notes.filledSizeLine']({
            filled: countOf(DASHBOARD_FILLED_MAX),
            batch: countOf(DASHBOARD_BATCH_CHARS_MAX),
          }),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.senderAgainLead'](),
        line: () => m['site.changelog.notes.senderAgainLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.fairTurnsLead'](),
        line: () => m['site.changelog.notes.fairTurnsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.freeWritesLead'](),
        line: () =>
          m['site.changelog.notes.freeWritesLine']({ megabytes: countOf(DASHBOARD_TEXT_MEGABYTES) }),
        to: docs('limits'),
      },
    ],
  },
  {
    date: '2026-12-22',
    title: () => m['site.changelog.releases.p1222Title'](),
    summary: () => m['site.changelog.releases.p1222Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.newPlansLead'](),
        line: () => m['site.changelog.notes.newPlansLine'](),
        to: APP_PATHS.PRICING,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.noExtrasLead'](),
        line: () => m['site.changelog.notes.noExtrasLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.billingAheadLead'](),
        line: () => m['site.changelog.notes.billingAheadLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.limitGoesOnLead'](),
        line: () => m['site.changelog.notes.limitGoesOnLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastFasterLead'](),
        line: () => m['site.changelog.notes.broadcastFasterLine']({ count: DASHBOARD_BROADCAST_CHUNK }),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.stepCountsOnceLead'](),
        line: () => m['site.changelog.notes.stepCountsOnceLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpAddressLead']({ address: PRODUCT_MCP_URL }),
        line: () =>
          m['site.changelog.notes.mcpAddressLine']({
            before: `${PRODUCT_API_URL}${SITE_PAST_PATHS.MCP}`,
          }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpHintsLead'](),
        line: () => m['site.changelog.notes.mcpHintsLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpOptOutLead'](),
        line: () => m['site.changelog.notes.mcpOptOutLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.selfHostButtonLead'](),
        line: () => m['site.changelog.notes.selfHostButtonLine'](),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.homepageConsoleLead'](),
        line: () => m['site.changelog.notes.homepageConsoleLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.blogTopicsLead'](),
        line: () => m['site.changelog.notes.blogTopicsLine'](),
        to: APP_PATHS.BLOG,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.blogShareLead'](),
        line: () => m['site.changelog.notes.blogShareLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.agentValuesLead'](),
        line: () => m['site.changelog.notes.agentValuesLine'](),
        to: APP_PATHS.AGENTS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteLogosLead'](),
        line: () => m['site.changelog.notes.siteLogosLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.numbersCountLead'](),
        line: () => m['site.changelog.notes.numbersCountLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.heroAtOnceLead'](),
        line: () => m['site.changelog.notes.heroAtOnceLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.apiCatalogLead'](),
        line: () => m['site.changelog.notes.apiCatalogLine']({ path: APP_PATHS.API_CATALOG }),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteLighterLead'](),
        line: () => m['site.changelog.notes.siteLighterLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.blogResearchLead'](),
        line: () => m['site.changelog.notes.blogResearchLine'](),
        to: fillPath(APP_PATHS.BLOG_TOPIC, { topic: BLOG_TOPIC_IDS.RESEARCH }),
        more: () => m['blog.topics.research.label'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.blogReadingLead'](),
        line: () => m['site.changelog.notes.blogReadingLine'](),
        to: APP_PATHS.BLOG,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.quickstartsLead'](),
        line: () => m['site.changelog.notes.quickstartsLine'](),
        to: docs('quickstarts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.migrateGuidesLead'](),
        line: () => m['site.changelog.notes.migrateGuidesLine'](),
        to: APP_PATHS.MIGRATE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliPageLead'](),
        line: () => m['site.changelog.notes.cliPageLine'](),
        to: feature('cli'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.enginePageLead'](),
        line: () => m['site.changelog.notes.enginePageLine'](),
        to: SITE_ENGINE_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.productTeamsLead'](),
        line: () => m['site.changelog.notes.productTeamsLine'](),
        to: APP_PATHS.TRANSACTIONAL,
      },
    ],
  },
  {
    date: '2026-12-17',
    title: () => m['site.changelog.releases.p1217Title'](),
    summary: () => m['site.changelog.releases.p1217Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_CONTENT_ID_VERSION }),
        line: () => m['site.changelog.notes.serverThirdOutLine']({ engine: SITE_SERVER_CONTENT_ID_ENGINE }),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingPlatformLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.automationVersionsPageLead'](),
        line: () => m['site.changelog.notes.automationVersionsPageLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteMarksLead'](),
        line: () => m['site.changelog.notes.siteMarksLine'](),
        to: APP_PATHS.AGENTS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteCheckLead'](),
        line: () => m['site.changelog.notes.siteCheckLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.privacyActivityLead'](),
        line: () => m['site.changelog.notes.privacyActivityLine'](),
        to: APP_PATHS.PRIVACY,
      },
    ],
  },
  {
    date: '2026-12-16',
    title: () => m['site.changelog.releases.p1216Title'](),
    summary: () => m['site.changelog.releases.p1216Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inlineImagesLead'](),
        line: () => m['site.changelog.notes.inlineImagesLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.statisticsZoneLead'](),
        line: () => m['site.changelog.notes.statisticsZoneLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.deleteEverywhereLead'](),
        line: () => m['site.changelog.notes.deleteEverywhereLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.domainTabsLead'](),
        line: () => m['site.changelog.notes.domainTabsLine'](),
        to: docs('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.termsAtSignInLead'](),
        line: () => m['site.changelog.notes.termsAtSignInLine'](),
        to: APP_PATHS.TERMS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.accessibilityLead'](),
        line: () => m['site.changelog.notes.accessibilityLine'](),
        to: APP_PATHS.ACCESSIBILITY,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.hostingChoiceLead'](),
        line: () => m['site.changelog.notes.hostingChoiceLine'](),
        to: APP_PATHS.HOSTING_CHOICE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.hostingMenuLead'](),
        line: () =>
          m['site.changelog.notes.hostingMenuLine']({
            openEmail: OPEN_EMAIL_NAME,
            cloudflare: CLOUDFLARE_EMAIL_NAME,
          }),
        to: SITE_CLOUDFLARE_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.apiHeadersLead'](),
        line: () => m['site.changelog.notes.apiHeadersLine'](),
      },
    ],
  },
  {
    date: '2026-12-15',
    title: () => m['site.changelog.releases.p1215Title'](),
    summary: () =>
      m['site.changelog.releases.p1215Summary']({
        limit: DASHBOARD_KEY_REQUESTS_LIMIT,
        seconds: DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
      }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.keyRequestsLead'](),
        line: () =>
          m['site.changelog.notes.keyRequestsLine']({
            limit: DASHBOARD_KEY_REQUESTS_LIMIT,
            seconds: DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
          }),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.dnsConnectLead'](),
        line: () => m['site.changelog.notes.dnsConnectLine']({ platform: APP_NAME }),
        to: docs('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverInspectLead'](),
        line: () => m['site.changelog.notes.serverInspectPlatformLine']({ platform: APP_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.webhooksRedeliverLead'](),
        line: () => m['site.changelog.notes.webhooksRedeliverPlatformLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.markdownImagesLead'](),
        line: () => m['site.changelog.notes.markdownImagesLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.workspacePictureStorageLead'](),
        line: () => m['site.changelog.notes.workspacePictureStorageLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.starterFontsLead'](),
        line: () => m['site.changelog.notes.starterFontsLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askDocumentsLead'](),
        line: () => m['site.changelog.notes.askDocumentsLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.animatedSmallerLead'](),
        line: () => m['site.changelog.notes.animatedSmallerLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.sendingWaysLead'](),
        line: () =>
          m['site.changelog.notes.sendingWaysLine']({
            platform: APP_NAME,
            openEmail: OPEN_EMAIL_NAME,
            cloudflare: CLOUDFLARE_EMAIL_NAME,
          }),
        to: SITE_OPEN_EMAIL_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverSecondOutLead']({ version: SITE_SERVER_OPEN_EMAIL_VERSION }),
        line: () =>
          m['site.changelog.notes.serverSecondOutLine']({
            platform: APP_NAME,
            openEmail: OPEN_EMAIL_NAME,
          }),
        to: SITE_CHANGELOG_SERVER_PATH,
      },
    ],
  },
  {
    date: '2026-12-13',
    title: () => m['site.changelog.releases.p1213Title'](),
    summary: () => m['site.changelog.releases.p1213Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverImageLead'](),
        line: () => m['site.changelog.notes.serverImageLine']({ platform: APP_NAME }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.languageSdksLead'](),
        line: () => m['site.changelog.notes.languageSdksLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.laravelPackageLead'](),
        line: () =>
          m['site.changelog.notes.laravelPackageLine']({ package: DOCS_FACTS.laravel.package }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpRegistryLead'](),
        line: () => m['site.changelog.notes.mcpRegistryLine']({ name: PRODUCT_MCP_REGISTRY_NAME }),
        to: docs('cli'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.referenceCheckedLead'](),
        line: () =>
          m['site.changelog.notes.referenceCheckedLine']({
            version: DOCS_FACTS.sdk.version,
            max: DASHBOARD_CONTACT_PROPERTIES_MAX,
          }),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.dockerSettingsLead'](),
        line: () => m['site.changelog.notes.dockerSettingsLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.programsLeaveLead'](),
        line: () => m['site.changelog.notes.programsLeaveLine'](),
        to: docs('authentication'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.webhookCrowdLead'](),
        line: () =>
          m['site.changelog.notes.webhookCrowdLine']({ count: DASHBOARD_WEBHOOK_TOLD_MAX }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.sendingHoldsLead'](),
        line: SITE_SENDING_HOLDS_LINE,
      },
    ],
  },
  {
    date: '2026-12-12',
    title: () => m['site.changelog.releases.p1212Title'](),
    summary: () => m['site.changelog.releases.p1212Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.openSourceLead'](),
        line: () => m['site.changelog.notes.openSourceLine'](),
        to: APP_PATHS.CONTRIBUTE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.flowStepsLead'](),
        line: () =>
          m['site.changelog.notes.flowStepsLine']({
            calls: countOf(DASHBOARD_MOST_AI_STEPS_PER_DAY),
            times: DASHBOARD_AUTOMATION_LOOP_MAX,
            shares: DASHBOARD_AUTOMATION_SHARES_MAX,
          }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.changeEventsLead'](),
        line: () => m['site.changelog.notes.changeEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.receivedMailLead'](),
        line: () => m['site.changelog.notes.receivedMailLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.statisticsLead'](),
        line: () => m['site.changelog.notes.statisticsLine'](),
        to: feature('metrics'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.moreWaysLead'](),
        line: () => m['site.changelog.notes.moreWaysLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.storageLimitsLead'](),
        line: () =>
          m['site.changelog.notes.storageLimitsLine']({
            days: DASHBOARD_NOTICE_RENEWAL_AHEAD_DAYS,
          }),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.editorAssistantLead'](),
        line: () =>
          m['site.changelog.notes.editorAssistantLine']({
            files: DASHBOARD_ASK_FILES_MAX,
          }),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.copiedFilesLead'](),
        line: () =>
          m['site.changelog.notes.copiedFilesLine']({
            families: DASHBOARD_HOSTED_FONTS.map((font) => font.family).join(', '),
          }),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.appAddressLead'](),
        line: () =>
          m['site.changelog.notes.appAddressLine']({
            host: PRODUCT_APP_HOST,
            status: PRODUCT_STATUS_HOST,
          }),
        to: APP_PATHS.PRIVACY,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.platformKeyLead']({ platform: APP_NAME }),
        line: () => m['site.changelog.notes.platformKeyLine']({ platform: APP_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.domainPendingLead'](),
        line: () => m['site.changelog.notes.domainPendingLine']({ platform: APP_NAME }),
        to: docs('domains'),
      },
    ],
  },
  {
    date: '2026-12-11',
    title: () => m['site.changelog.releases.p1211Title'](),
    summary: () => m['site.changelog.releases.p1211Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.topicSendsLead'](),
        line: () => m['site.changelog.notes.topicSendsLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.topicStepsLead'](),
        line: () => m['site.changelog.notes.topicStepsLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.receivedFilesLead'](),
        line: () =>
          m['site.changelog.notes.receivedFilesLine']({
            count: DASHBOARD_INBOUND_FILES_MAX,
            size: DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
            minutes: DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
          }),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastStartersLead'](),
        line: () => m['site.changelog.notes.broadcastStartersLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.accountSelfLead'](),
        line: () => m['site.changelog.notes.accountSelfLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.starterDarkLead'](),
        line: () =>
          m['site.changelog.notes.starterDarkLine']({
            looks: valuesOf(DASHBOARD_STARTER_STYLES).length,
          }),
        to: docs('templates'),
      },
    ],
  },
  {
    date: '2026-12-10',
    title: () => m['site.changelog.releases.p1210Title'](),
    summary: () => m['site.changelog.releases.p1210Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.workspacesLead'](),
        line: () => m['site.changelog.notes.workspacesLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planEndLead'](),
        line: () => m['site.changelog.notes.planEndLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planMailLead'](),
        line: () => m['site.changelog.notes.planMailLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.picturesLead'](),
        line: () =>
          m['site.changelog.notes.picturesLine']({ megabytes: IMAGE_INPUT_MAX_BYTES / MIB }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.profileNameLead'](),
        line: () => m['site.changelog.notes.profileNameLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.firstWorkspaceLead'](),
        line: () => m['site.changelog.notes.firstWorkspaceLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.idFieldsLead'](),
        line: () => m['site.changelog.notes.idFieldsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.logsKeptLead'](),
        line: () => m['site.changelog.notes.logsKeptLine'](),
        to: docs('limits'),
      },
    ],
  },
  {
    date: '2026-12-07',
    title: () => m['site.changelog.releases.p1207Title'](),
    summary: () => m['site.changelog.releases.p1207Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliNpmLead'](),
        line: () =>
          m['site.changelog.notes.cliNpmLine']({
            name: DOCS_FACTS.cli.package,
            bin: DOCS_FACTS.cli.bin,
          }),
        to: SITE_CHANGELOG_CLI_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.programCodeLead'](),
        line: () => m['site.changelog.notes.programCodeLine'](),
        to: docs('authentication'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.setupPageLead'](),
        line: () => m['site.changelog.notes.setupPageLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.passwordResetLead'](),
        line: () => m['site.changelog.notes.passwordResetLine']({ minutes: DASHBOARD_RESET_MINUTES }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.guideScreensLead'](),
        line: () => m['site.changelog.notes.guideScreensLine'](),
        to: docs('domains'),
      },
    ],
  },
  {
    date: '2026-12-06',
    title: () => m['site.changelog.releases.p1206Title'](),
    summary: () => m['site.changelog.releases.p1206Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.siteLiveLead'](),
        line: () => m['site.changelog.notes.siteLiveLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkNpmLead'](),
        line: () => m['site.changelog.notes.sdkNpmLine']({ name: PRODUCT_PACKAGE }),
        to: SITE_CHANGELOG_SDK_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.programSignInLead'](),
        line: () => m['site.changelog.notes.programSignInLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.legalLead'](),
        line: () => m['site.changelog.notes.legalLine'](),
        to: APP_PATHS.PRIVACY,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.twoFactorLead'](),
        line: () =>
          m['site.changelog.notes.twoFactorLine']({ codes: DASHBOARD_BACKUP_CODE_COUNT }),
        to: docs('authentication'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.homepageGridLead'](),
        line: () => m['site.changelog.notes.homepageGridLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.prefetchLead'](),
        line: () => m['site.changelog.notes.prefetchLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.signInPageLead'](),
        line: () => m['site.changelog.notes.signInPageLine'](),
      },
    ],
  },
  {
    date: '2026-12-05',
    title: () => m['site.changelog.releases.p1205Title'](),
    summary: () => m['site.changelog.releases.p1205Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sandboxLead'](),
        line: () =>
          m['site.changelog.notes.sandboxLine']({
            count: valuesOf(DASHBOARD_SANDBOX_OUTCOMES).length,
          }),
        to: docs('sandbox'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.galleryLead'](),
        line: () => m['site.changelog.notes.galleryLine'](),
        to: APP_PATHS.TEMPLATES,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.firstBootLead'](),
        line: () => m['site.changelog.notes.firstBootLine']({ product: PRODUCT_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.mailLead'](),
        line: () => m['site.changelog.notes.mailLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.contactLead'](),
        line: () => m['site.changelog.notes.contactLine'](),
        to: APP_PATHS.SUPPORT,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.blogLead'](),
        line: () => m['site.changelog.notes.blogLine'](),
        to: APP_PATHS.BLOG,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.searchLead'](),
        line: () => m['site.changelog.notes.searchLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.homepageLead'](),
        line: () => m['site.changelog.notes.homepageLine'](),
        to: APP_PATHS.PRICING,
      },
    ],
  },
  {
    date: '2026-11-30',
    title: () => m['site.changelog.releases.p1130Title'](),
    summary: () => m['site.changelog.releases.p1130Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.inviteLinkLead'](),
        line: () => m['site.changelog.notes.inviteLinkLine']({ days: DASHBOARD_INVITATION_DAYS }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSettingsLead'](),
        line: () => m['site.changelog.notes.serverSettingsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.passwordLead'](),
        line: () => m['site.changelog.notes.passwordLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.guideLead'](),
        line: () => m['site.changelog.notes.guideLine']({ product: PRODUCT_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.resentLead'](),
        line: () => m['site.changelog.notes.resentLine']({ days: DASHBOARD_INVITATION_DAYS }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverMailLead'](),
        line: () => m['site.changelog.notes.serverMailLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.closeSelfLead'](),
        line: () => m['site.changelog.notes.closeSelfLine'](),
      },
    ],
  },
  {
    date: '2026-11-29',
    title: () => m['site.changelog.releases.p1129Title'](),
    summary: () => m['site.changelog.releases.p1129Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.ownServerLead'](),
        line: () => m['site.changelog.notes.ownServerLine']({ platform: APP_NAME }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.ownerLead'](),
        line: () => m['site.changelog.notes.ownerLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.debianLead'](),
        line: () => m['site.changelog.notes.debianLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.viewsLead'](),
        line: () => m['site.changelog.notes.viewsLine'](),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.customCodeLead'](),
        line: () => m['site.changelog.notes.customCodeLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.previewsLead'](),
        line: () => m['site.changelog.notes.previewsLine'](),
        to: feature('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.uploadsLead'](),
        line: () => m['site.changelog.notes.uploadsLine']({ size: DASHBOARD_IMAGE_MAX_MEGABYTES }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.startDesignLead'](),
        line: () => m['site.changelog.notes.startDesignLine'](),
      },
    ],
  },
  {
    date: '2026-11-28',
    title: () => m['site.changelog.releases.p1128Title'](),
    summary: () => m['site.changelog.releases.p1128Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.migrateLead'](),
        line: () => m['site.changelog.notes.migrateLine']({ product: PRODUCT_NAME }),
        to: fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: SITE_MIGRATE_SOURCE }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUDIENCES,
        lead: () => m['site.changelog.notes.contactsLead'](),
        line: () =>
          m['site.changelog.notes.contactsLine']({ count: DASHBOARD_CONTACT_AUDIENCES_MAX }),
        to: feature('audiences'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.editorLead'](),
        line: () =>
          m['site.changelog.notes.editorLine']({ count: DASHBOARD_TEMPLATE_VERSIONS_MAX }),
        to: feature('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.startersLead'](),
        line: () =>
          m['site.changelog.notes.startersLine']({
            categories: valuesOf(DASHBOARD_STARTER_CATEGORIES).length,
            looks: valuesOf(DASHBOARD_STARTER_STYLES).length,
          }),
        to: APP_PATHS.TEMPLATES,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.imagesLead'](),
        line: () => m['site.changelog.notes.imagesLine']({ product: PRODUCT_NAME }),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.branchesLead'](),
        line: () =>
          m['site.changelog.notes.branchesLine']({ count: DASHBOARD_AUTOMATION_BRANCHES_MAX }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.defaultsLead'](),
        line: () => m['site.changelog.notes.defaultsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.logsLead'](),
        line: () =>
          m['site.changelog.notes.logsLine']({ count: countOf(DASHBOARD_EXPORT_MAX_ROWS) }),
        to: feature('logs'),
      },
    ],
  },
  {
    date: '2026-11-27',
    title: () => m['site.changelog.releases.p1127Title'](),
    summary: () => m['site.changelog.releases.p1127Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.automationsLead'](),
        line: () => m['site.changelog.notes.automationsLine'](),
        to: feature('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.tryDocsLead'](),
        line: () => m['site.changelog.notes.tryDocsLine'](),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.plansLead'](),
        line: () => m['site.changelog.notes.plansLine'](),
        to: APP_PATHS.PRICING,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.calculatorLead'](),
        line: () => m['site.changelog.notes.calculatorLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.eventsLead'](),
        line: () => m['site.changelog.notes.eventsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.docsSearchLead'](),
        line: () => m['site.changelog.notes.docsSearchLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.dryRunLead'](),
        line: () => m['site.changelog.notes.dryRunLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.monthlyLead'](),
        line: () => m['site.changelog.notes.monthlyLine'](),
        to: docs('limits'),
      },
    ],
  },
  {
    date: '2026-11-26',
    title: () => m['site.changelog.releases.p1126Title'](),
    summary: () => m['site.changelog.releases.p1126Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.emailApiLead'](),
        line: () => m['site.changelog.notes.emailApiLine']({ count: DASHBOARD_BATCH_MAX }),
        to: feature('email-api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.domainsLead'](),
        line: () => m['site.changelog.notes.domainsLine'](),
        to: feature('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.templatesLead'](),
        line: () => m['site.changelog.notes.templatesLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastsLead'](),
        line: () => m['site.changelog.notes.broadcastsLine'](),
        to: feature('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.keysLead'](),
        line: () =>
          m['site.changelog.notes.keysLine']({ count: DASHBOARD_WEBHOOK_BACKOFF_MS.length }),
        to: feature('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpLead'](),
        line: () => m['site.changelog.notes.mcpLine'](),
        to: APP_PATHS.AGENTS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.teamLead'](),
        line: () => m['site.changelog.notes.teamLine'](),
        to: docs('authentication'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.metricsLead'](),
        line: () => m['site.changelog.notes.metricsLine'](),
        to: feature('metrics'),
      },
    ],
  },
]
