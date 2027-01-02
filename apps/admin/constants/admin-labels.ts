import type { AdminLook } from '@/types/interfaces/admin-data'
import type { AdminLabels } from '@/types/types/admin-data'
import {
  ADMIN_EMAIL_ORIGINS,
  ADMIN_SIGN_IN_METHODS,
  ADMIN_SYSTEM_MAIL_STATUSES,
  ADMIN_TWO_FACTOR_FIELD,
  ADMIN_USAGE_STATES,
  ADMIN_USER_FIELDS,
  ADMIN_WORKSPACE_FIELDS,
} from '@repo/api/constants/admin-contract'
import { DASHBOARD_LIMIT_IDS, DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_REGIONS,
  DASHBOARD_SYSTEM_MAIL_VIAS,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_BOT_REASONS,
  DASHBOARD_VISIT_BOTS,
  DASHBOARD_VISIT_BROWSERS,
  DASHBOARD_VISIT_DEVICES,
  DASHBOARD_VISIT_PLACE_SOURCES,
  DASHBOARD_VISIT_SURFACES,
  DASHBOARD_VISIT_SYSTEMS,
} from '@repo/api/constants/dashboard-visits'
import {
  DASHBOARD_ACTIVITY_KINDS,
  DASHBOARD_ACTIVITY_OUTCOMES,
  DASHBOARD_ACTIVITY_WAYS,
} from '@repo/api/constants/dashboard-activity'
import {
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_OUTCOMES,
} from '@repo/api/constants/dashboard-notices'
import { DASHBOARD_PLATFORM_EVENTS } from '@repo/api/constants/dashboard-platform'
import {
  DASHBOARD_ACCOUNT_DELETED_LETTER,
  DASHBOARD_CODE_LETTER,
  DASHBOARD_INVITATION_LETTER,
  DASHBOARD_PASSWORD_RESET_LETTER,
  DASHBOARD_TWO_FACTOR_ON_LETTER,
  DASHBOARD_TWO_FACTOR_OFF_LETTER,
  DASHBOARD_BACKUP_CODE_LETTER,
  DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER,
  DASHBOARD_EMAIL_CODE_LETTER,
  DASHBOARD_EMAIL_CHANGED_LETTER,
  DASHBOARD_EMAIL_MOVED_LETTER,
  DASHBOARD_TWO_FACTOR_RESET_LETTER,
  DASHBOARD_DATABASE_LETTER,
} from '@repo/api/constants/dashboard-system-mail'
import type { AdminSystemMailStatus, AdminUsageState } from '@repo/api/types/types/admin-contract'
import type { DashboardNoticeOutcome } from '@repo/api/types/types/dashboard-notices'
import { m } from '@repo/messages/paraglide/messages'

export const ADMIN_METHOD_LABELS: AdminLabels = {
  [ADMIN_SIGN_IN_METHODS.CODE]: () => m['admin.methods.code'](),
  [ADMIN_SIGN_IN_METHODS.GOOGLE]: () => m['admin.methods.google'](),
  [ADMIN_SIGN_IN_METHODS.GITHUB]: () => m['admin.methods.github'](),
  [ADMIN_SIGN_IN_METHODS.PASSWORD]: () => m['admin.methods.password'](),
}

export const ADMIN_BROWSER_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_BROWSERS.CHROME]: () => m['admin.browsers.chrome'](),
  [DASHBOARD_VISIT_BROWSERS.SAFARI]: () => m['admin.browsers.safari'](),
  [DASHBOARD_VISIT_BROWSERS.FIREFOX]: () => m['admin.browsers.firefox'](),
  [DASHBOARD_VISIT_BROWSERS.EDGE]: () => m['admin.browsers.edge'](),
  [DASHBOARD_VISIT_BROWSERS.OPERA]: () => m['admin.browsers.opera'](),
  [DASHBOARD_VISIT_BROWSERS.SAMSUNG]: () => m['admin.browsers.samsung'](),
  [DASHBOARD_VISIT_BROWSERS.OTHER]: () => m['admin.list.other'](),
}

export const ADMIN_SYSTEM_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_SYSTEMS.WINDOWS]: () => m['admin.systems.windows'](),
  [DASHBOARD_VISIT_SYSTEMS.MACOS]: () => m['admin.systems.macos'](),
  [DASHBOARD_VISIT_SYSTEMS.IOS]: () => m['admin.systems.ios'](),
  [DASHBOARD_VISIT_SYSTEMS.ANDROID]: () => m['admin.systems.android'](),
  [DASHBOARD_VISIT_SYSTEMS.LINUX]: () => m['admin.systems.linux'](),
  [DASHBOARD_VISIT_SYSTEMS.CHROMEOS]: () => m['admin.systems.chromeos'](),
  [DASHBOARD_VISIT_SYSTEMS.OTHER]: () => m['admin.list.other'](),
}

export const ADMIN_DEVICE_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_DEVICES.DESKTOP]: () => m['admin.devices.desktop'](),
  [DASHBOARD_VISIT_DEVICES.MOBILE]: () => m['admin.devices.mobile'](),
  [DASHBOARD_VISIT_DEVICES.TABLET]: () => m['admin.devices.tablet'](),
  [DASHBOARD_VISIT_DEVICES.OTHER]: () => m['admin.list.other'](),
}

export const ADMIN_SURFACE_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_SURFACES.SITE]: () => m['admin.surfaces.site'](),
  [DASHBOARD_VISIT_SURFACES.DOCS]: () => m['admin.surfaces.docs'](),
  [DASHBOARD_VISIT_SURFACES.BLOG]: () => m['admin.surfaces.blog'](),
  [DASHBOARD_VISIT_SURFACES.SIGN_IN]: () => m['admin.surfaces.signIn'](),
  [DASHBOARD_VISIT_SURFACES.DASHBOARD]: () => m['admin.surfaces.dashboard'](),
}

export const ADMIN_BOT_REASON_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_BOT_REASONS.AGENT]: () => m['admin.botReasons.agent'](),
  [DASHBOARD_VISIT_BOT_REASONS.AUTOMATION]: () => m['admin.botReasons.automation'](),
  [DASHBOARD_VISIT_BOT_REASONS.DATACENTER]: () => m['admin.botReasons.datacenter'](),
}

export const ADMIN_PLACE_SOURCE_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_PLACE_SOURCES.IP2GEO]: () => m['admin.visit.placeIp2geo'](),
  [DASHBOARD_VISIT_PLACE_SOURCES.EDGE]: () => m['admin.visit.placeEdge'](),
}

export const ADMIN_BOT_LABELS: AdminLabels = {
  [DASHBOARD_VISIT_BOTS.CHATGPT]: () => m['admin.bots.chatgpt'](),
  [DASHBOARD_VISIT_BOTS.CLAUDE]: () => m['admin.bots.claude'](),
  [DASHBOARD_VISIT_BOTS.PERPLEXITY]: () => m['admin.bots.perplexity'](),
  [DASHBOARD_VISIT_BOTS.GOOGLE_AI]: () => m['admin.bots.googleAi'](),
  [DASHBOARD_VISIT_BOTS.GOOGLE]: () => m['admin.bots.google'](),
  [DASHBOARD_VISIT_BOTS.BING]: () => m['admin.bots.bing'](),
  [DASHBOARD_VISIT_BOTS.APPLE]: () => m['admin.bots.apple'](),
  [DASHBOARD_VISIT_BOTS.AMAZON]: () => m['admin.bots.amazon'](),
  [DASHBOARD_VISIT_BOTS.TIKTOK]: () => m['admin.bots.tiktok'](),
  [DASHBOARD_VISIT_BOTS.META]: () => m['admin.bots.meta'](),
  [DASHBOARD_VISIT_BOTS.DUCKDUCKGO]: () => m['admin.bots.duckduckgo'](),
  [DASHBOARD_VISIT_BOTS.YANDEX]: () => m['admin.bots.yandex'](),
  [DASHBOARD_VISIT_BOTS.BAIDU]: () => m['admin.bots.baidu'](),
  [DASHBOARD_VISIT_BOTS.AHREFS]: () => m['admin.bots.ahrefs'](),
  [DASHBOARD_VISIT_BOTS.SEMRUSH]: () => m['admin.bots.semrush'](),
  [DASHBOARD_VISIT_BOTS.PETAL]: () => m['admin.bots.petal'](),
  [DASHBOARD_VISIT_BOTS.YAHOO]: () => m['admin.bots.yahoo'](),
  [DASHBOARD_VISIT_BOTS.COMMON_CRAWL]: () => m['admin.bots.commonCrawl'](),
  [DASHBOARD_VISIT_BOTS.TELEGRAM]: () => m['admin.bots.telegram'](),
  [DASHBOARD_VISIT_BOTS.WHATSAPP]: () => m['admin.bots.whatsapp'](),
  [DASHBOARD_VISIT_BOTS.SLACK]: () => m['admin.bots.slack'](),
  [DASHBOARD_VISIT_BOTS.DISCORD]: () => m['admin.bots.discord'](),
  [DASHBOARD_VISIT_BOTS.LINKEDIN]: () => m['admin.bots.linkedin'](),
  [DASHBOARD_VISIT_BOTS.X]: () => m['admin.bots.x'](),
  [DASHBOARD_VISIT_BOTS.PINTEREST]: () => m['admin.bots.pinterest'](),
  [DASHBOARD_VISIT_BOTS.MONITOR]: () => m['admin.bots.monitor'](),
  [DASHBOARD_VISIT_BOTS.SCRIPT]: () => m['admin.bots.script'](),
  [DASHBOARD_VISIT_BOTS.AUTOMATION]: () => m['admin.bots.automation'](),
  [DASHBOARD_VISIT_BOTS.AUDIT]: () => m['admin.bots.audit'](),
  [DASHBOARD_VISIT_BOTS.OTHER]: () => m['admin.bots.other'](),
}

export const ADMIN_ROLE_LABELS: AdminLabels = {
  [DASHBOARD_MEMBER_ROLES.OWNER]: () => m['admin.roles.owner'](),
  [DASHBOARD_MEMBER_ROLES.ADMIN]: () => m['admin.roles.admin'](),
  [DASHBOARD_MEMBER_ROLES.MEMBER]: () => m['admin.roles.member'](),
  [DASHBOARD_MEMBER_ROLES.VIEWER]: () => m['admin.roles.viewer'](),
}

export const ADMIN_BILLED_LABELS: AdminLabels = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: () => m['admin.workspace.billedMonth'](),
  [DASHBOARD_BILLING_INTERVALS.YEAR]: () => m['admin.workspace.billedYear'](),
}

export const ADMIN_USAGE_LABELS: AdminLabels = {
  [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: () => m['admin.workspace.usageTransactional'](),
  [DASHBOARD_LIMIT_IDS.MARKETING]: () => m['admin.workspace.usageMarketing'](),
  [DASHBOARD_LIMIT_IDS.RECEIVED]: () => m['admin.workspace.usageReceived'](),
  [DASHBOARD_LIMIT_IDS.CONTACTS]: () => m['admin.workspace.usageContacts'](),
  [DASHBOARD_LIMIT_IDS.DOMAINS]: () => m['admin.workspace.usageDomains'](),
  [DASHBOARD_LIMIT_IDS.MEMBERS]: () => m['admin.workspace.usageMembers'](),
  [DASHBOARD_LIMIT_IDS.REQUESTS]: () => m['admin.workspace.usageRequests'](),
}

export const ADMIN_COUNT_LABELS: AdminLabels = {
  [DASHBOARD_COLLECTIONS.API_KEYS]: () => m['admin.workspace.countApiKeys'](),
  [DASHBOARD_COLLECTIONS.WEBHOOKS]: () => m['admin.workspace.countWebhooks'](),
  [DASHBOARD_COLLECTIONS.TEMPLATES]: () => m['admin.workspace.countTemplates'](),
  [DASHBOARD_COLLECTIONS.AUDIENCES]: () => m['admin.workspace.countAudiences'](),
  [DASHBOARD_COLLECTIONS.BROADCASTS]: () => m['admin.workspace.countBroadcasts'](),
  [DASHBOARD_COLLECTIONS.AUTOMATIONS]: () => m['admin.workspace.countAutomations'](),
  [DASHBOARD_COLLECTIONS.INBOXES]: () => m['admin.workspace.countInboxes'](),
}

export const ADMIN_PLAN_LABELS: AdminLabels = {
  [DASHBOARD_UNPAID_PLAN.id]: () => m['admin.plans.none'](),
}

export const ADMIN_MEMBER_STATE_LOOKS: Record<string, AdminLook> = {
  [DASHBOARD_MEMBER_STATUSES.ACTIVE]: {
    label: () => m['admin.memberStates.active'](),
    badge: 'success',
  },
  [DASHBOARD_MEMBER_STATUSES.INVITED]: {
    label: () => m['admin.memberStates.invited'](),
    badge: 'neutral',
  },
}

export const ADMIN_DOMAIN_STATE_LOOKS: Record<string, AdminLook> = {
  [DASHBOARD_DOMAIN_STATUSES.PENDING]: {
    label: () => m['admin.domainStates.pending'](),
    badge: 'warning',
  },
  [DASHBOARD_DOMAIN_STATUSES.VERIFIED]: {
    label: () => m['admin.domainStates.verified'](),
    badge: 'success',
  },
  [DASHBOARD_DOMAIN_STATUSES.FAILED]: {
    label: () => m['admin.domainStates.failed'](),
    badge: 'danger',
  },
}

export const ADMIN_LETTER_LABELS: AdminLabels = {
  [DASHBOARD_CODE_LETTER.id]: () => m['admin.letters.signInCode'](),
  [DASHBOARD_INVITATION_LETTER.id]: () => m['admin.letters.invitation'](),
  [DASHBOARD_PASSWORD_RESET_LETTER.id]: () => m['admin.letters.passwordReset'](),
  [DASHBOARD_TWO_FACTOR_ON_LETTER.id]: () => m['admin.letters.twoFactorOn'](),
  [DASHBOARD_TWO_FACTOR_OFF_LETTER.id]: () => m['admin.letters.twoFactorOff'](),
  [DASHBOARD_BACKUP_CODE_LETTER.id]: () => m['admin.letters.backupCodeUsed'](),
  [DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER.id]: () => m['admin.letters.twoFactorAttempts'](),
  [DASHBOARD_EMAIL_CODE_LETTER.id]: () => m['admin.letters.emailChangeCode'](),
  [DASHBOARD_EMAIL_CHANGED_LETTER.id]: () => m['admin.letters.emailChanged'](),
  [DASHBOARD_EMAIL_MOVED_LETTER.id]: () => m['admin.letters.emailMoved'](),
  [DASHBOARD_TWO_FACTOR_RESET_LETTER.id]: () => m['admin.letters.twoFactorReset'](),
  [DASHBOARD_ACCOUNT_DELETED_LETTER.id]: () => m['admin.letters.accountDeleted'](),
  [DASHBOARD_DATABASE_LETTER.id]: () => m['admin.letters.databaseCrowded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_STARTED].id]: () =>
    m['admin.letters.planStarted'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.WORKSPACE_READY].id]: () =>
    m['admin.letters.workspaceReady'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CHANGED].id]: () =>
    m['admin.letters.planChanged'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_PLANNED].id]: () =>
    m['admin.letters.planPlanned'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_RENEWED].id]: () =>
    m['admin.letters.planRenewed'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED].id]: () =>
    m['admin.letters.planCancelled'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_KEPT].id]: () =>
    m['admin.letters.planKept'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDING].id]: () =>
    m['admin.letters.planEnding'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED].id]: () =>
    m['admin.letters.paymentFailed'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM].id]: () =>
    m['admin.letters.paymentConfirm'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN].id]: () =>
    m['admin.letters.paymentOpen'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED].id]: () =>
    m['admin.letters.paymentRecovered'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED].id]: () =>
    m['admin.letters.paymentRefunded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID].id]: () =>
    m['admin.letters.extraUnpaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_PAID].id]: () =>
    m['admin.letters.extraPaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVOICE_PAID].id]: () =>
    m['admin.letters.invoicePaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDED].id]: () =>
    m['admin.letters.planEnded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.ACCESS_ENDED].id]: () =>
    m['admin.letters.accessEnded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_NEAR].id]: () =>
    m['admin.letters.usageNear'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_REACHED].id]: () =>
    m['admin.letters.usageReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_REACHED].id]: () =>
    m['admin.letters.extraReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR].id]: () =>
    m['admin.letters.contactsNear'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_REACHED].id]: () =>
    m['admin.letters.contactsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.DOMAINS_REACHED].id]: () =>
    m['admin.letters.domainsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.SEATS_REACHED].id]: () =>
    m['admin.letters.seatsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVITATION_WITHDRAWN].id]: () =>
    m['admin.letters.invitationWithdrawn'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD].id]: () =>
    m['admin.letters.renewalAhead'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.BILL_AHEAD].id]: () =>
    m['admin.letters.billAhead'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CARD_EXPIRING].id]: () =>
    m['admin.letters.cardExpiring'](),
}

export const ADMIN_LETTER_MOMENTS: AdminLabels = {
  [DASHBOARD_CODE_LETTER.id]: () => m['admin.letterMoments.signInCode'](),
  [DASHBOARD_INVITATION_LETTER.id]: () => m['admin.letterMoments.invitation'](),
  [DASHBOARD_PASSWORD_RESET_LETTER.id]: () => m['admin.letterMoments.passwordReset'](),
  [DASHBOARD_TWO_FACTOR_ON_LETTER.id]: () => m['admin.letterMoments.twoFactorOn'](),
  [DASHBOARD_TWO_FACTOR_OFF_LETTER.id]: () => m['admin.letterMoments.twoFactorOff'](),
  [DASHBOARD_BACKUP_CODE_LETTER.id]: () => m['admin.letterMoments.backupCodeUsed'](),
  [DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER.id]: () => m['admin.letterMoments.twoFactorAttempts'](),
  [DASHBOARD_EMAIL_CODE_LETTER.id]: () => m['admin.letterMoments.emailChangeCode'](),
  [DASHBOARD_EMAIL_CHANGED_LETTER.id]: () => m['admin.letterMoments.emailChanged'](),
  [DASHBOARD_EMAIL_MOVED_LETTER.id]: () => m['admin.letterMoments.emailMoved'](),
  [DASHBOARD_TWO_FACTOR_RESET_LETTER.id]: () => m['admin.letterMoments.twoFactorReset'](),
  [DASHBOARD_ACCOUNT_DELETED_LETTER.id]: () => m['admin.letterMoments.accountDeleted'](),
  [DASHBOARD_DATABASE_LETTER.id]: () => m['admin.letterMoments.databaseCrowded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_STARTED].id]: () =>
    m['admin.letterMoments.planStarted'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.WORKSPACE_READY].id]: () =>
    m['admin.letterMoments.workspaceReady'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CHANGED].id]: () =>
    m['admin.letterMoments.planChanged'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_PLANNED].id]: () =>
    m['admin.letterMoments.planPlanned'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_RENEWED].id]: () =>
    m['admin.letterMoments.planRenewed'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED].id]: () =>
    m['admin.letterMoments.planCancelled'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_KEPT].id]: () =>
    m['admin.letterMoments.planKept'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDING].id]: () =>
    m['admin.letterMoments.planEnding'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED].id]: () =>
    m['admin.letterMoments.paymentFailed'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM].id]: () =>
    m['admin.letterMoments.paymentConfirm'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN].id]: () =>
    m['admin.letterMoments.paymentOpen'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED].id]: () =>
    m['admin.letterMoments.paymentRecovered'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED].id]: () =>
    m['admin.letterMoments.paymentRefunded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID].id]: () =>
    m['admin.letterMoments.extraUnpaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_PAID].id]: () =>
    m['admin.letterMoments.extraPaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVOICE_PAID].id]: () =>
    m['admin.letterMoments.invoicePaid'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDED].id]: () =>
    m['admin.letterMoments.planEnded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.ACCESS_ENDED].id]: () =>
    m['admin.letterMoments.accessEnded'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_NEAR].id]: () =>
    m['admin.letterMoments.usageNear'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_REACHED].id]: () =>
    m['admin.letterMoments.usageReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_REACHED].id]: () =>
    m['admin.letterMoments.extraReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR].id]: () =>
    m['admin.letterMoments.contactsNear'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_REACHED].id]: () =>
    m['admin.letterMoments.contactsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.DOMAINS_REACHED].id]: () =>
    m['admin.letterMoments.domainsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.SEATS_REACHED].id]: () =>
    m['admin.letterMoments.seatsReached'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVITATION_WITHDRAWN].id]: () =>
    m['admin.letterMoments.invitationWithdrawn'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD].id]: () =>
    m['admin.letterMoments.renewalAhead'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.BILL_AHEAD].id]: () =>
    m['admin.letterMoments.billAhead'](),
  [DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CARD_EXPIRING].id]: () =>
    m['admin.letterMoments.cardExpiring'](),
}

export const ADMIN_SYSTEM_MAIL_STATUS_LOOKS: Record<AdminSystemMailStatus, AdminLook> = {
  [ADMIN_SYSTEM_MAIL_STATUSES.SENDING]: { label: () => m['admin.systemMailStatuses.sending'](), badge: 'neutral' },
  [ADMIN_SYSTEM_MAIL_STATUSES.SENT]: { label: () => m['admin.emailStatuses.sent'](), badge: 'info' },
  [ADMIN_SYSTEM_MAIL_STATUSES.DELAYED]: { label: () => m['admin.emailStatuses.delayed'](), badge: 'warning' },
  [ADMIN_SYSTEM_MAIL_STATUSES.DELIVERED]: { label: () => m['admin.emailStatuses.delivered'](), badge: 'success' },
  [ADMIN_SYSTEM_MAIL_STATUSES.OPENED]: { label: () => m['admin.emailStatuses.opened'](), badge: 'success' },
  [ADMIN_SYSTEM_MAIL_STATUSES.CLICKED]: { label: () => m['admin.emailStatuses.clicked'](), badge: 'success' },
  [ADMIN_SYSTEM_MAIL_STATUSES.SUPPRESSED]: { label: () => m['admin.systemMailStatuses.suppressed'](), badge: 'warning' },
  [ADMIN_SYSTEM_MAIL_STATUSES.REFUSED]: { label: () => m['admin.systemMailStatuses.refused'](), badge: 'danger' },
  [ADMIN_SYSTEM_MAIL_STATUSES.FAILED]: { label: () => m['admin.emailStatuses.failed'](), badge: 'danger' },
  [ADMIN_SYSTEM_MAIL_STATUSES.BOUNCED]: { label: () => m['admin.emailStatuses.bounced'](), badge: 'danger' },
  [ADMIN_SYSTEM_MAIL_STATUSES.COMPLAINED]: { label: () => m['admin.emailStatuses.complained'](), badge: 'danger' },
}

export const ADMIN_NOTICE_STATE_LOOKS: Record<DashboardNoticeOutcome, AdminLook> = {
  [DASHBOARD_NOTICE_OUTCOMES.WAITING]: {
    label: () => m['admin.noticeStates.waiting'](),
    badge: 'info',
  },
  [DASHBOARD_NOTICE_OUTCOMES.SENT]: {
    label: () => m['admin.noticeStates.sent'](),
    badge: 'success',
  },
  [DASHBOARD_NOTICE_OUTCOMES.PASSED]: {
    label: () => m['admin.noticeStates.passed'](),
    badge: 'neutral',
  },
  [DASHBOARD_NOTICE_OUTCOMES.GIVEN_UP]: {
    label: () => m['admin.noticeStates.givenUp'](),
    badge: 'danger',
  },
}

export const ADMIN_SYSTEM_MAIL_VIA_LABELS: AdminLabels = {
  [DASHBOARD_SYSTEM_MAIL_VIAS.HUMAN]: () => m['admin.systemMail.viaHuman'](),
  [DASHBOARD_SYSTEM_MAIL_VIAS.PROXY]: () => m['admin.systemMail.viaProxy'](),
  [DASHBOARD_SYSTEM_MAIL_VIAS.MACHINE]: () => m['admin.systemMail.viaMachine'](),
}

export const ADMIN_SYSTEM_MAIL_EVENT_STATUSES: Record<string, AdminSystemMailStatus> = {
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT]: ADMIN_SYSTEM_MAIL_STATUSES.SENT,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED]: ADMIN_SYSTEM_MAIL_STATUSES.DELIVERED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED]: ADMIN_SYSTEM_MAIL_STATUSES.DELAYED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED]: ADMIN_SYSTEM_MAIL_STATUSES.BOUNCED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED]: ADMIN_SYSTEM_MAIL_STATUSES.COMPLAINED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED]: ADMIN_SYSTEM_MAIL_STATUSES.FAILED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED]: ADMIN_SYSTEM_MAIL_STATUSES.SUPPRESSED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED]: ADMIN_SYSTEM_MAIL_STATUSES.OPENED,
  [DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED]: ADMIN_SYSTEM_MAIL_STATUSES.CLICKED,
}

export const ADMIN_EMAIL_STATUS_LOOKS: Record<string, AdminLook> = {
  [DASHBOARD_EMAIL_STATUSES.QUEUED]: {
    label: () => m['admin.emailStatuses.queued'](),
    badge: 'neutral',
  },
  [DASHBOARD_EMAIL_STATUSES.SCHEDULED]: {
    label: () => m['admin.emailStatuses.scheduled'](),
    badge: 'info',
  },
  [DASHBOARD_EMAIL_STATUSES.SENT]: {
    label: () => m['admin.emailStatuses.sent'](),
    badge: 'info',
  },
  [DASHBOARD_EMAIL_STATUSES.DELIVERED]: {
    label: () => m['admin.emailStatuses.delivered'](),
    badge: 'success',
  },
  [DASHBOARD_EMAIL_STATUSES.OPENED]: {
    label: () => m['admin.emailStatuses.opened'](),
    badge: 'success',
  },
  [DASHBOARD_EMAIL_STATUSES.CLICKED]: {
    label: () => m['admin.emailStatuses.clicked'](),
    badge: 'success',
  },
  [DASHBOARD_EMAIL_STATUSES.DELAYED]: {
    label: () => m['admin.emailStatuses.delayed'](),
    badge: 'warning',
  },
  [DASHBOARD_EMAIL_STATUSES.BOUNCED]: {
    label: () => m['admin.emailStatuses.bounced'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.COMPLAINED]: {
    label: () => m['admin.emailStatuses.complained'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.FAILED]: {
    label: () => m['admin.emailStatuses.failed'](),
    badge: 'danger',
  },
  [DASHBOARD_EMAIL_STATUSES.CANCELED]: {
    label: () => m['admin.emailStatuses.canceled'](),
    badge: 'neutral',
  },
}

export const ADMIN_EMAIL_ORIGIN_LABELS: AdminLabels = {
  [ADMIN_EMAIL_ORIGINS.API]: () => m['admin.emailOrigins.api'](),
  [ADMIN_EMAIL_ORIGINS.BROADCAST]: () => m['admin.emailOrigins.broadcast'](),
  [ADMIN_EMAIL_ORIGINS.AUTOMATION]: () => m['admin.emailOrigins.automation'](),
}

export const ADMIN_REGION_LABELS: AdminLabels = {
  [DASHBOARD_REGIONS.US_EAST_1]: () => m['admin.regions.usEast1'](),
  [DASHBOARD_REGIONS.EU_WEST_1]: () => m['admin.regions.euWest1'](),
  [DASHBOARD_REGIONS.AP_NORTHEAST_1]: () => m['admin.regions.apNortheast1'](),
}

export const ADMIN_MODE_LABELS: AdminLabels = {
  [DASHBOARD_MODES.LIVE]: () => m['admin.modes.live'](),
  [DASHBOARD_MODES.TEST]: () => m['admin.modes.test'](),
}

export const ADMIN_CHANGE_FIELD_LABELS: AdminLabels = {
  [ADMIN_WORKSPACE_FIELDS.NAME]: () => m['admin.settings.nameLabel'](),
  [ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL]: () => m['admin.settings.billingEmailLabel'](),
  [ADMIN_WORKSPACE_FIELDS.REPLY_TO]: () => m['admin.settings.replyToLabel'](),
  [ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR]: () => m['admin.settings.twoFactorLabel'](),
  [ADMIN_USER_FIELDS.EMAIL]: () => m['admin.profile.emailLabel'](),
  [ADMIN_TWO_FACTOR_FIELD]: () => m['admin.profile.twoFactorLabel'](),
}

export const ADMIN_FIELD_PROBLEMS: AdminLabels = {
  [ADMIN_WORKSPACE_FIELDS.NAME]: () => m['admin.edit.nameProblem']({ max: DASHBOARD_NAME_MAX }),
  [ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL]: () => m['admin.edit.addressProblem'](),
  [ADMIN_WORKSPACE_FIELDS.REPLY_TO]: () => m['admin.edit.addressProblem'](),
  [ADMIN_USER_FIELDS.EMAIL]: () => m['admin.edit.addressProblem'](),
}

export const ADMIN_UNKNOWN_LOOK: AdminLook = {
  label: () => m['admin.list.unknown'](),
  badge: 'neutral',
}

export const ADMIN_SESSION_LIVE_LOOK: AdminLook = {
  label: () => m['admin.user.sessionLive'](),
  badge: 'success',
}

export const ADMIN_SESSION_ENDED_LOOK: AdminLook = {
  label: () => m['admin.user.sessionEnded'](),
  badge: 'neutral',
}

export const ADMIN_ACTIVITY_KIND_LABELS: AdminLabels = {
  [DASHBOARD_ACTIVITY_KINDS.PAGE]: () => m['admin.activity.kindPage'](),
  [DASHBOARD_ACTIVITY_KINDS.QUERY]: () => m['admin.activity.kindQuery'](),
  [DASHBOARD_ACTIVITY_KINDS.CLICK]: () => m['admin.activity.kindClick'](),
  [DASHBOARD_ACTIVITY_KINDS.SUBMIT]: () => m['admin.activity.kindSubmit'](),
  [DASHBOARD_ACTIVITY_KINDS.ACTION]: () => m['admin.activity.kindAction'](),
}

export const ADMIN_ACTIVITY_WAY_LABELS: AdminLabels = {
  [DASHBOARD_ACTIVITY_WAYS.DASHBOARD]: () => m['admin.activity.viaDashboard'](),
  [DASHBOARD_ACTIVITY_WAYS.API]: () => m['admin.activity.viaApi'](),
  [DASHBOARD_ACTIVITY_WAYS.MCP]: () => m['admin.activity.viaMcp'](),
}

export const ADMIN_ACTIVITY_OUTCOME_LOOKS: Record<string, AdminLook> = {
  [DASHBOARD_ACTIVITY_OUTCOMES.DONE]: {
    label: () => m['admin.activity.outcomeDone'](),
    badge: 'success',
  },
  [DASHBOARD_ACTIVITY_OUTCOMES.REFUSED]: {
    label: () => m['admin.activity.outcomeRefused'](),
    badge: 'warning',
  },
  [DASHBOARD_ACTIVITY_OUTCOMES.FAILED]: {
    label: () => m['admin.activity.outcomeFailed'](),
    badge: 'danger',
  },
}

export const ADMIN_ORDER_STATUS_LOOKS: Record<string, AdminLook> = {
  draft: { label: () => m['admin.billing.orderDraft'](), badge: 'neutral' },
  open: { label: () => m['admin.billing.orderOpen'](), badge: 'warning' },
  paid: { label: () => m['admin.billing.orderPaid'](), badge: 'success' },
  uncollectible: { label: () => m['admin.billing.orderUncollectible'](), badge: 'danger' },
  void: { label: () => m['admin.billing.orderVoid'](), badge: 'neutral' },
  refunded: { label: () => m['admin.billing.orderRefunded'](), badge: 'neutral' },
  partially_refunded: { label: () => m['admin.billing.orderPartlyRefunded'](), badge: 'info' },
}

export const ADMIN_SUBSCRIPTION_STATUS_LOOKS: Record<string, AdminLook> = {
  active: { label: () => m['admin.billing.subscriptionActive'](), badge: 'success' },
  trialing: { label: () => m['admin.billing.subscriptionTrialing'](), badge: 'info' },
  past_due: { label: () => m['admin.billing.subscriptionPastDue'](), badge: 'warning' },
  unpaid: { label: () => m['admin.billing.subscriptionUnpaid'](), badge: 'danger' },
  incomplete: { label: () => m['admin.billing.subscriptionIncomplete'](), badge: 'warning' },
  incomplete_expired: {
    label: () => m['admin.billing.subscriptionExpired'](),
    badge: 'neutral',
  },
  canceled: { label: () => m['admin.billing.subscriptionCanceled'](), badge: 'neutral' },
}

export const ADMIN_BILLING_REASON_LABELS: AdminLabels = {
  manual: () => m['admin.billing.reasonManual'](),
  subscription_create: () => m['admin.billing.reasonCreate'](),
  subscription_cycle: () => m['admin.billing.reasonCycle'](),
  subscription_update: () => m['admin.billing.reasonUpdate'](),
}

export const ADMIN_USAGE_STATE_LOOKS: Record<AdminUsageState, AdminLook> = {
  [ADMIN_USAGE_STATES.REPORTED]: { label: () => m['admin.billing.reported'](), badge: 'success' },
  [ADMIN_USAGE_STATES.WAITING]: { label: () => m['admin.billing.waiting'](), badge: 'warning' },
  [ADMIN_USAGE_STATES.LOST]: { label: () => m['admin.billing.lost'](), badge: 'danger' },
}

export const ADMIN_INTERVAL_LABELS: AdminLabels = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: () => m['admin.billing.perMonth'](),
  [DASHBOARD_BILLING_INTERVALS.YEAR]: () => m['admin.billing.perYear'](),
}

