import {
  DASHBOARD_PLANS,
  DASHBOARD_PLAN_ORDER,
  dashboardPlanMonthsFree,
} from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_STYLES,
} from '@repo/api/constants/dashboard-starter-kit'
import {
  DASHBOARD_INVITATION_DAYS,
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
} from '@repo/api/constants/dashboard'
import { IMAGE_INPUT_MAX_BYTES, MIB } from '@repo/api/constants/images'
import {
  DASHBOARD_AI_CALLS_PER_DAY,
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_LOOP_MAX,
  DASHBOARD_AUTOMATION_SHARES_MAX,
  DASHBOARD_SWEEP_CHUNK,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_BACKUP_CODE_COUNT } from '@repo/api/constants/dashboard-two-factor'
import { DASHBOARD_ASK_FILES_MAX } from '@repo/api/constants/dashboard-ask-files'
import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SDK_PATH,
} from '@/constants/site-changelog-sets'
import { DASHBOARD_CONTACT_AUDIENCES_MAX } from '@repo/api/constants/dashboard-people'
import { DASHBOARD_WEBHOOK_BACKOFF_MS } from '@repo/api/constants/dashboard-webhooks'
import { DASHBOARD_IMAGE_MAX_MEGABYTES } from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DASHBOARD_BATCH_MAX } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { PRODUCT_NAME, PRODUCT_PACKAGE } from '@repo/api/constants/product-config'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { SITE_MIGRATE_SOURCE } from '@/constants/site-pages'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const countOf = (value: number): string => new Intl.NumberFormat(getLocale()).format(value)

const paidPlans = (): DashboardPlanOffer[] =>
  DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id]).filter((plan) => plan.priceCents > 0)

export const SITE_CHANGELOG_PLATFORM: SiteChangelogRelease[] = [
  {
    date: '2026-12-12',
    title: () => m['site.changelog.releases.p1212Title'](),
    summary: () => m['site.changelog.releases.p1212Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.aiStepLead'](),
        line: () => m['site.changelog.notes.aiStepLine']({ calls: countOf(DASHBOARD_AI_CALLS_PER_DAY) }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.loopStepLead'](),
        line: () => m['site.changelog.notes.loopStepLine']({ times: DASHBOARD_AUTOMATION_LOOP_MAX }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.splitSharesLead'](),
        line: () =>
          m['site.changelog.notes.splitSharesLine']({ shares: DASHBOARD_AUTOMATION_SHARES_MAX }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.frequencyCapLead'](),
        line: () => m['site.changelog.notes.frequencyCapLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.ownZoneLead'](),
        line: () => m['site.changelog.notes.ownZoneLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.flowVersionsLead'](),
        line: () => m['site.changelog.notes.flowVersionsLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.stepDesignLead'](),
        line: () => m['site.changelog.notes.stepDesignLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.backfillLead'](),
        line: () => m['site.changelog.notes.backfillLine']({ chunk: DASHBOARD_SWEEP_CHUNK }),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.peopleEventsLead'](),
        line: () => m['site.changelog.notes.peopleEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.peopleEventsResendLead'](),
        line: () => m['site.changelog.notes.peopleEventsResendLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.domainEventsLead'](),
        line: () => m['site.changelog.notes.domainEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastEditLead'](),
        line: () => m['site.changelog.notes.broadcastEditLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUDIENCES,
        lead: () => m['site.changelog.notes.unsubscribePageLead'](),
        line: () => m['site.changelog.notes.unsubscribePageLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.statisticsLead'](),
        line: () => m['site.changelog.notes.statisticsLine'](),
        to: feature('metrics'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.documentsTabLead'](),
        line: () => m['site.changelog.notes.documentsTabLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.ownLogoLead'](),
        line: () => m['site.changelog.notes.ownLogoLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.smtpLead'](),
        line: () => m['site.changelog.notes.smtpLine'](),
        to: feature('smtp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askFilesLead'](),
        line: () => m['site.changelog.notes.askFilesLine']({ files: DASHBOARD_ASK_FILES_MAX }),
        to: feature('ask-anything'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonSdkLead'](),
        line: () => m['site.changelog.notes.pythonSdkLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.rubySdkLead'](),
        line: () => m['site.changelog.notes.rubySdkLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.goSdkLead'](),
        line: () => m['site.changelog.notes.goSdkLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inboundDeleteLead'](),
        line: () => m['site.changelog.notes.inboundDeleteLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inboundPicturesLead'](),
        line: () => m['site.changelog.notes.inboundPicturesLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.storageCountedLead'](),
        line: () => m['site.changelog.notes.storageCountedLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboundCidResendLead'](),
        line: () => m['site.changelog.notes.inboundCidResendLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.SITE,
        lead: () => m['site.changelog.notes.legalPagesLead'](),
        line: () => m['site.changelog.notes.legalPagesLine'](),
        to: APP_PATHS.PRIVACY,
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
        lead: () => m['site.changelog.notes.topicEmailLead'](),
        line: () => m['site.changelog.notes.topicEmailLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.topicStepLead'](),
        line: () => m['site.changelog.notes.topicStepLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.topicScreensLead'](),
        line: () => m['site.changelog.notes.topicScreensLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.topicResendLead'](),
        line: () => m['site.changelog.notes.topicResendLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.fallbackStepLead'](),
        line: () => m['site.changelog.notes.fallbackStepLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inboundFilesLead'](),
        line: () =>
          m['site.changelog.notes.inboundFilesLine']({
            count: DASHBOARD_INBOUND_FILES_MAX,
            size: DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
            minutes: DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
          }),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inboundFilesScreenLead'](),
        line: () => m['site.changelog.notes.inboundFilesScreenLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboundFilesHookLead'](),
        line: () => m['site.changelog.notes.inboundFilesHookLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboundFilesResendLead'](),
        line: () => m['site.changelog.notes.inboundFilesResendLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastStarterLead'](),
        line: () => m['site.changelog.notes.broadcastStarterLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastGalleryLead'](),
        line: () => m['site.changelog.notes.broadcastGalleryLine'](),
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
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.accountDeleteLead'](),
        line: () => m['site.changelog.notes.accountDeleteLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.emailChangeLead'](),
        line: () => m['site.changelog.notes.emailChangeLine'](),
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
        line: () =>
          m['site.changelog.notes.plansLine']({
            count: paidPlans().length,
            months: Math.max(0, ...paidPlans().map(dashboardPlanMonthsFree)),
          }),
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
