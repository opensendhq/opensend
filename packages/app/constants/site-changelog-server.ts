import {
  SITE_CHANGELOG_INBOX_DOCS,
  SITE_CHANGELOG_INBOX_EVENT_COUNT,
} from '@/constants/site-changelog-inboxes'
import { SITE_CHANGELOG_SERVER_EVEN_WAYS } from '@/constants/site-changelog-even-ways'
import {
  SITE_CHANGELOG_PHONE,
  SITE_CHANGELOG_SETTINGS_PAGES,
} from '@/constants/site-changelog-settings'
import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import {
  SITE_CHANGELOG_BROADCAST_REASONS,
  SITE_CHANGELOG_OPENED_ONCE,
  SITE_CHANGELOG_PAGE_KEPT,
} from '@/constants/site-changelog-server-ways'
import { SITE_PAST_PATHS } from '@/constants/site-past-paths'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import {
  SITE_AMAZON_SES_PATH,
  SITE_CLOUDFLARE_PATH,
  SITE_OPEN_EMAIL_PATH,
} from '@/constants/site-sending'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
  SITE_SERVER_PUBLIC_ONLY_VERSION,
  SITE_SERVER_SETTINGS_PAGES_VERSION,
} from '@/constants/site-server-versions'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_ANSWERS_PER_DAY,
  DASHBOARD_ANSWERS_PER_WINDOW,
  DASHBOARD_CHAINED_PER_WINDOW,
} from '@repo/api/constants/dashboard-automations'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { DASHBOARD_BROADCAST_CHUNK } from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_TWO_FACTOR_FRESH_MINUTES } from '@repo/api/constants/dashboard-two-factor'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_ENGINE_NAME,
  PRODUCT_IMAGE,
  PRODUCT_NAME,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
} from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_SERVER_CONTENT_ID_VERSION: string = '0.3.0'

export const SITE_SERVER_CONTENT_ID_ENGINE: string = '0.2.0'

export const SITE_SERVER_JOINS_ENGINE: string = '0.3.0'

export const SITE_SERVER_PLATFORM_URL_SETTING: string = `${APP_SLUG.toUpperCase()}_API_URL`

export const SITE_CHANGELOG_MS_PER_SECOND: number = 1000

export const SITE_SENDING_HOLDS_LINE = (): string =>
  m['site.changelog.notes.sendingHoldsLine']({
    platform: APP_NAME,
    count: DASHBOARD_BROADCAST_CHUNK,
    seconds: DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS / SITE_CHANGELOG_MS_PER_SECOND,
  })

export const SITE_CHANGELOG_SERVER: SiteChangelogRelease[] = [
  {
    date: '2027-01-02',
    version: SITE_SERVER_SETTINGS_PAGES_VERSION,
    published: '2027-01-02',
    title: () => m['site.changelog.releases.server080Title'](),
    summary: () => m['site.changelog.releases.server080Summary'](),
    changes: [
      SITE_CHANGELOG_SETTINGS_PAGES,
      SITE_CHANGELOG_PHONE,
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.serverStartersLead'](),
        line: () => m['site.changelog.notes.serverStartersLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.serverToolPatternLead'](),
        line: () => m['site.changelog.notes.serverToolPatternLine'](),
        to: docs('mcp'),
      },
    ],
  },
  {
    date: '2027-01-01',
    version: SITE_SERVER_EVEN_WAYS_VERSION,
    published: '2027-01-01',
    title: () => m['site.changelog.releases.server070Title'](),
    summary: () => m['site.changelog.releases.server070Summary'](),
    changes: [...SITE_CHANGELOG_SERVER_EVEN_WAYS],
  },
  {
    date: '2026-12-31',
    version: SITE_SERVER_CLOUDFLARE_VERSION,
    published: '2027-01-01',
    title: () =>
      m['site.changelog.releases.server060Title']({
        cloudflare: CLOUDFLARE_EMAIL_NAME,
        amazon: AMAZON_SES_NAME,
      }),
    summary: () =>
      m['site.changelog.releases.server060Summary']({ address: API_PATHS.DASHBOARD_MCP }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.BREAKING,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpBeforeGoneLead'](),
        line: () =>
          m['site.changelog.notes.serverMcpBeforeGoneLine']({
            before: SITE_PAST_PATHS.MCP,
            address: API_PATHS.DASHBOARD_MCP,
          }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverCloudflareLead']({ cloudflare: CLOUDFLARE_EMAIL_NAME }),
        line: () =>
          m['site.changelog.notes.serverCloudflareLine']({ cloudflare: CLOUDFLARE_EMAIL_NAME }),
        to: SITE_CLOUDFLARE_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () =>
          m['site.changelog.notes.serverCloudflareReceivingLead']({
            cloudflare: CLOUDFLARE_EMAIL_NAME,
          }),
        line: () => m['site.changelog.notes.serverCloudflareReceivingLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverCloudflareLead']({ cloudflare: AMAZON_SES_NAME }),
        line: () => m['site.changelog.notes.serverAmazonSesLine']({ amazon: AMAZON_SES_NAME }),
        to: SITE_AMAZON_SES_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () =>
          m['site.changelog.notes.serverCloudflareReceivingLead']({ cloudflare: AMAZON_SES_NAME }),
        line: () => m['site.changelog.notes.serverAmazonSesReceivingLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.serverWaitsLead'](),
        line: () =>
          m['site.changelog.notes.serverWaitsLine']({
            openEmail: OPEN_EMAIL_NAME,
            cloudflare: CLOUDFLARE_EMAIL_NAME,
            amazonSes: AMAZON_SES_NAME,
          }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverWaysUnsureLead'](),
        line: () =>
          m['site.changelog.notes.serverUnsureLine']({
            cloudflare: CLOUDFLARE_EMAIL_NAME,
            amazon: AMAZON_SES_NAME,
          }),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverLooksLead'](),
        line: () =>
          m['site.changelog.notes.serverLooksLine']({
            cloudflare: CLOUDFLARE_EMAIL_NAME,
            amazon: AMAZON_SES_NAME,
          }),
        to: docs('self-hosting'),
      },
      SITE_CHANGELOG_BROADCAST_REASONS,
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverEngineFirstLead'](),
        line: () =>
          m['site.changelog.notes.serverEngineFirstLine']({
            engine: PRODUCT_ENGINE_NAME,
            platform: APP_NAME,
          }),
        to: docs('engine'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverScreensLead'](),
        line: () => m['site.changelog.notes.serverScreensLine']({ openEmail: OPEN_EMAIL_NAME }),
        to: SITE_OPEN_EMAIL_PATH,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverEngineNewerLead']({ engine: SITE_SERVER_JOINS_ENGINE }),
        line: () => m['site.changelog.notes.serverEngineJoinsLine'](),
        to: docs('engine'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.limitHelpsLead'](),
        line: () => m['site.changelog.notes.serverLimitHelpsLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.blockedUncountedLead'](),
        line: () =>
          m['site.changelog.notes.serverBlockedUncountedLine']({ amazon: AMAZON_SES_NAME }),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverKeyUnreadLead'](),
        line: () => m['site.changelog.notes.serverKeyUnreadLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.invitationRefusedLead'](),
        line: () => m['site.changelog.notes.serverInvitationRefusedLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverCheckAsksLead'](),
        line: () => m['site.changelog.notes.serverCheckAsksLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSavesLead'](),
        line: () => m['site.changelog.notes.serverSavesLine'](),
        to: docs('self-hosting'),
      },
      SITE_CHANGELOG_OPENED_ONCE,
      SITE_CHANGELOG_PAGE_KEPT,
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverSuppressedByHandLead'](),
        line: () =>
          m['site.changelog.notes.serverSuppressedByHandLine']({ openEmail: OPEN_EMAIL_NAME }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverHistoryIdLead'](),
        line: () => m['site.changelog.notes.serverHistoryIdLine']({ openEmail: OPEN_EMAIL_NAME }),
        to: docs('domains'),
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
    date: '2026-12-28',
    version: '0.5.0',
    published: '2026-12-29',
    title: () => m['site.changelog.releases.server050Title'](),
    summary: () => m['site.changelog.releases.server050Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformInboxesLead'](),
        line: () => m['site.changelog.notes.platformInboxesLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.platformInboxAgentLead'](),
        line: () =>
          m['site.changelog.notes.serverInboxAgentLine']({
            key: SITE_SELF_HOST_ENV.OPEN_ROUTER_API_KEY,
          }),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformForwardingLead'](),
        line: () =>
          m['site.changelog.notes.serverForwardingLine']({
            setting: SITE_SELF_HOST_ENV.FORWARDING_DOMAIN,
          }),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformSenderLead'](),
        line: () => m['site.changelog.notes.platformSenderLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.platformBlockLead'](),
        line: () => m['site.changelog.notes.platformBlockLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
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
        line: () => m['site.changelog.notes.serverAnswersJoinLine']({ platform: APP_NAME }),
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
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSoonerLead'](),
        line: () => m['site.changelog.notes.serverSoonerLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverPackedLead'](),
        line: () => m['site.changelog.notes.serverPackedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverStopsLead'](),
        line: () => m['site.changelog.notes.serverStopsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSaysSoLead'](),
        line: () => m['site.changelog.notes.serverSaysSoLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSlowAnswerLead'](),
        line: () => m['site.changelog.notes.serverSlowAnswerLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverMigratesOnceLead'](),
        line: () => m['site.changelog.notes.serverMigratesOnceLine']({ command: PRODUCT_SERVER_COMMAND }),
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
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.serverChatgptLead'](),
        line: () =>
          m['site.changelog.notes.serverChatgptLine']({ path: API_PATHS.DASHBOARD_MCP_CHATGPT }),
        to: docs('mcp'),
      },
    ],
  },
  {
    date: '2026-12-23',
    version: SITE_SERVER_PUBLIC_ONLY_VERSION,
    published: '2026-12-23',
    title: () => m['site.changelog.releases.server040Title'](),
    summary: () => m['site.changelog.releases.server040Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverPublicOnlyLead'](),
        line: () => m['site.changelog.notes.serverPublicOnlyLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.serverMcpPathLead']({ path: API_PATHS.DASHBOARD_MCP }),
        line: () =>
          m['site.changelog.notes.serverMcpPathLine']({
            path: API_PATHS.DASHBOARD_MCP,
            before: SITE_PAST_PATHS.MCP,
          }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDevCodesLead'](),
        line: () => m['site.changelog.notes.serverDevCodesLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDocumentsLead'](),
        line: () => m['site.changelog.notes.serverDocumentsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverClosedAlikeLead'](),
        line: () => m['site.changelog.notes.serverClosedAlikeLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverGuardedLead'](),
        line: () => m['site.changelog.notes.serverGuardedLine'](),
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
            minutes: DASHBOARD_TWO_FACTOR_FRESH_MINUTES,
          }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.removedStaysLead'](),
        line: () => m['site.changelog.notes.removedStaysLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.mailStaysInsideLead'](),
        line: () => m['site.changelog.notes.mailStaysInsideLine'](),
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
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.authorizeNamedLead'](),
        line: () => m['site.changelog.notes.authorizeNamedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askWholeLead'](),
        line: () => m['site.changelog.notes.askWholeLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.answersStopLead'](),
        line: () =>
          m['site.changelog.notes.answersStopLine']({
            answers: DASHBOARD_ANSWERS_PER_WINDOW,
            daily: DASHBOARD_ANSWERS_PER_DAY,
            chained: DASHBOARD_CHAINED_PER_WINDOW,
          }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastFasterLead'](),
        line: () =>
          m['site.changelog.notes.broadcastFasterLine']({
            count: DASHBOARD_BROADCAST_CHUNK,
          }),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.wholeWindowLead'](),
        line: () => m['site.changelog.notes.wholeWindowLine'](),
      },
    ],
  },
  {
    date: '2026-12-17',
    version: SITE_SERVER_CONTENT_ID_VERSION,
    published: '2026-12-17',
    title: () => m['site.changelog.releases.server030Title'](),
    summary: () =>
      m['site.changelog.releases.server030Summary']({ engine: SITE_SERVER_CONTENT_ID_ENGINE }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverUpgradeAnyLead'](),
        line: () =>
          m['site.changelog.notes.serverUpgradeAnyLine']({
            version: SITE_SERVER_OPEN_EMAIL_VERSION,
            package: PRODUCT_SERVER_PACKAGE,
          }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverEngineNewerLead']({ engine: SITE_SERVER_CONTENT_ID_ENGINE }),
        line: () => m['site.changelog.notes.serverEngineNewerLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDockerEveryLead'](),
        line: () =>
          m['site.changelog.notes.serverDockerEveryLine']({
            platformUrl: SITE_SERVER_PLATFORM_URL_SETTING,
          }),
        to: docs('self-hosting'),
      },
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
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingPlatformLine'](),
        to: docs('broadcasts'),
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
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.domainTabsLead'](),
        line: () => m['site.changelog.notes.domainTabsLine'](),
        to: docs('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.deleteEverywhereLead'](),
        line: () => m['site.changelog.notes.deleteEverywhereLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.animatedSmallerLead'](),
        line: () => m['site.changelog.notes.animatedSmallerLine'](),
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
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.apiHeadersLead'](),
        line: () => m['site.changelog.notes.apiHeadersLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.starterFontsLead'](),
        line: () => m['site.changelog.notes.starterFontsLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.automationVersionsPageLead'](),
        line: () => m['site.changelog.notes.automationVersionsPageLine'](),
        to: docs('automations'),
      },
    ],
  },
  {
    date: '2026-12-15',
    version: SITE_SERVER_OPEN_EMAIL_VERSION,
    published: '2026-12-15',
    title: () => m['site.changelog.releases.server020Title']({ openEmail: OPEN_EMAIL_NAME }),
    summary: () =>
      m['site.changelog.releases.server020Summary']({
        openEmail: OPEN_EMAIL_NAME,
        platform: APP_NAME,
      }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverEngineLead'](),
        line: () => m['site.changelog.notes.serverEngineLine']({ platform: APP_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverOpenEmailLead']({ openEmail: OPEN_EMAIL_NAME }),
        line: () => m['site.changelog.notes.serverOpenEmailLine']({ openEmail: OPEN_EMAIL_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverImageAgainLead'](),
        line: () => m['site.changelog.notes.serverImageAgainLine'](),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.sendingHoldsLead'](),
        line: SITE_SENDING_HOLDS_LINE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverKeyCheckLead'](),
        line: () => m['site.changelog.notes.serverKeyCheckLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDomainOnceLead'](),
        line: () => m['site.changelog.notes.serverDomainOnceLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverWebhookGoneLead'](),
        line: () => m['site.changelog.notes.serverWebhookGoneLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverCertNamedLead'](),
        line: () => m['site.changelog.notes.serverCertNamedLine'](),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: SITE_SERVER_FIRST_VERSION,
    published: '2026-12-13',
    title: () => m['site.changelog.releases.server010Title'](),
    summary: () => m['site.changelog.releases.server010Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverProgramLead'](),
        line: () => m['site.changelog.notes.serverProgramLine']({ command: PRODUCT_SERVER_COMMAND }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverFormsLead'](),
        line: () =>
          m['site.changelog.notes.serverFormsLine']({
            image: PRODUCT_IMAGE,
            package: PRODUCT_SERVER_PACKAGE,
          }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSetupLead'](),
        line: () => m['site.changelog.notes.serverSetupLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSendingLead']({ platform: APP_NAME }),
        line: () => m['site.changelog.notes.serverSendingLine']({ platform: APP_NAME }),
      },
    ],
  },
]
