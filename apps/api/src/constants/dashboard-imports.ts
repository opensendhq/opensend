import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_STATUSES,
  DASHBOARD_REFUSALS,
  DASHBOARD_REGIONS,
  DASHBOARD_SUPPRESSION_REASONS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { RESEND_API_PATHS } from '#api/constants/vendor-paths'
import type { DashboardImportCursor } from '#api/types/interfaces/dashboard-imports'
import type {
  DashboardImportResource,
  DashboardImportStatus,
  DashboardRefusal,
  DashboardRegion,
  DashboardSuppressionReason,
  DashboardWebhookEvent,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_IMPORT_ORDER: readonly DashboardImportResource[] = [
  DASHBOARD_IMPORT_RESOURCES.DOMAINS,
  DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS,
  DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
  DASHBOARD_IMPORT_RESOURCES.CONTACTS,
  DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES,
  DASHBOARD_IMPORT_RESOURCES.TOPICS,
  DASHBOARD_IMPORT_RESOURCES.TEMPLATES,
  DASHBOARD_IMPORT_RESOURCES.BROADCASTS,
  DASHBOARD_IMPORT_RESOURCES.WEBHOOKS,
  DASHBOARD_IMPORT_RESOURCES.API_KEYS,
]

export const DASHBOARD_IMPORT_DETAIL_PAGE: number = 20

export const DASHBOARD_IMPORT_NO_TOPIC: string =
  'Its topic was not brought over, so it goes to everyone subscribed in its audience. Set a topic before you send it.'

export const dashboardImportValueNote = (reason: string): string =>
  `Their property values were left out: ${reason}`

export const DASHBOARD_IMPORT_LATER: Partial<Record<DashboardImportResource, string>> = {
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]:
    'Automations are not brought over yet. Build them again here: nothing of theirs runs twice.',
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]:
    'Events are not brought over yet. Define them again here when you build the automations.',
}

export const DASHBOARD_IMPORT_SOURCES: Record<DashboardImportResource, string> = {
  [DASHBOARD_IMPORT_RESOURCES.DOMAINS]: RESEND_API_PATHS.DOMAINS,
  [DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS]: RESEND_API_PATHS.SUPPRESSIONS,
  [DASHBOARD_IMPORT_RESOURCES.AUDIENCES]: RESEND_API_PATHS.SEGMENTS,
  [DASHBOARD_IMPORT_RESOURCES.CONTACTS]: RESEND_API_PATHS.CONTACTS,
  [DASHBOARD_IMPORT_RESOURCES.TEMPLATES]: RESEND_API_PATHS.TEMPLATES,
  [DASHBOARD_IMPORT_RESOURCES.BROADCASTS]: RESEND_API_PATHS.BROADCASTS,
  [DASHBOARD_IMPORT_RESOURCES.WEBHOOKS]: RESEND_API_PATHS.WEBHOOKS,
  [DASHBOARD_IMPORT_RESOURCES.API_KEYS]: RESEND_API_PATHS.API_KEYS,
  [DASHBOARD_IMPORT_RESOURCES.TOPICS]: RESEND_API_PATHS.TOPICS,
  [DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES]: RESEND_API_PATHS.CONTACT_PROPERTIES,
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]: RESEND_API_PATHS.AUTOMATIONS,
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]: RESEND_API_PATHS.EVENTS,
}

export const DASHBOARD_IMPORT_ACTIVE: readonly DashboardImportStatus[] = [
  DASHBOARD_IMPORT_STATUSES.QUEUED,
  DASHBOARD_IMPORT_STATUSES.RUNNING,
]

export const DASHBOARD_IMPORT_FATAL: readonly DashboardRefusal[] = [
  DASHBOARD_REFUSALS.KEY_UNKNOWN,
  DASHBOARD_REFUSALS.IMPORT_KEY_RESTRICTED,
]

export const DASHBOARD_IMPORT_START: DashboardImportCursor = { after: null, part: 0 }

export const DASHBOARD_IMPORT_PAGE: number = 100

export const DASHBOARD_IMPORT_SUPPRESSION_PAGE: number = 25

export const DASHBOARD_IMPORT_GAP_MS: number = 250

export const DASHBOARD_IMPORT_CALLS_PER_SLICE: number = 40

export const DASHBOARD_IMPORT_INSPECT_CALLS: number = 30

export const DASHBOARD_IMPORT_SLICE_MS: number = 20_000

export const DASHBOARD_IMPORT_LEASE_MS: number = 120_000

export const DASHBOARD_IMPORTS_PER_TICK: number = 2

export const DASHBOARD_IMPORT_ATTEMPTS_MAX: number = 5

export const DASHBOARD_IMPORT_RETRY_MS: number = 60_000

export const DASHBOARD_IMPORT_KEY_TTL_MS: number = 86_400_000

export const DASHBOARD_IMPORT_NOTES_MAX: number = 50

export const DASHBOARD_IMPORT_READ_RETRIES: number = 2

export const DASHBOARD_IMPORT_WAIT_MAX_S: number = 20

export const DASHBOARD_IMPORT_WAIT_S: number = 1

export const DASHBOARD_IMPORT_MS_PER_S: number = 1000

export const DASHBOARD_IMPORT_MISSING_STATUS: number = 404

export const DASHBOARD_IMPORT_ACTOR: string = 'Import'

export const DASHBOARD_IMPORT_REF_SEPARATOR: string = '.'

export const DASHBOARD_IMPORT_HOW: Partial<Record<DashboardImportResource, string>> = {
  [DASHBOARD_IMPORT_RESOURCES.DOMAINS]:
    'They arrive waiting for their DNS records, which are different here.',
  [DASHBOARD_IMPORT_RESOURCES.AUDIENCES]: 'Each segment becomes an audience with the same name.',
  [DASHBOARD_IMPORT_RESOURCES.CONTACTS]:
    'Each person comes over once, with their address, their names and whether they are subscribed, and joins the audience of every segment they are in.',
  [DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES]:
    'The properties with their types and fallbacks, then what each contact holds. That part takes one request for each contact, about four a second.',
  [DASHBOARD_IMPORT_RESOURCES.TOPICS]:
    'The topics, then what each contact chose. That part takes one request for each contact, about four a second.',
  [DASHBOARD_IMPORT_RESOURCES.TEMPLATES]:
    'They keep their alias, and the published ones arrive published.',
  [DASHBOARD_IMPORT_RESOURCES.BROADCASTS]:
    'Only the drafts. Broadcasts that were sent or are queued stay at Resend.',
  [DASHBOARD_IMPORT_RESOURCES.WEBHOOKS]:
    'Each endpoint keeps the signing secret it has, so the code that checks it does not change.',
  [DASHBOARD_IMPORT_RESOURCES.API_KEYS]:
    'Only their names. A key cannot be read from Resend, so enroll the ones your programs hold.',
}

export const DASHBOARD_IMPORT_NO_PROVIDER_YET: string =
  'No sending provider is connected here, so the suppression list cannot be copied yet. Run the import again once one is.'

export const DASHBOARD_IMPORT_ALIAS_SUFFIX: string = '-resend'

export const DASHBOARD_IMPORT_LIMIT_PARAM: string = 'limit'

export const DASHBOARD_IMPORT_AFTER_PARAM: string = 'after'

export const DASHBOARD_IMPORT_EMAIL_FIELD: string = 'email'

export const DASHBOARD_IMPORT_NAME_FIELD: string = 'name'

export const DASHBOARD_IMPORT_URL_FIELD: string = 'url'

export const RESEND_DRAFT: string = 'draft'

export const RESEND_PUBLISHED: string = 'published'

export const RESEND_ENABLED: string = 'enabled'

export const RESEND_SUPPRESSION_REASONS: Record<string, DashboardSuppressionReason> = {
  bounce: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
  complaint: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
  manual: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
}

export const RESEND_REGIONS: Record<string, DashboardRegion> = {
  'us-east-1': DASHBOARD_REGIONS.US_EAST_1,
  'eu-west-1': DASHBOARD_REGIONS.EU_WEST_1,
  'ap-northeast-1': DASHBOARD_REGIONS.AP_NORTHEAST_1,
}

export const RESEND_WEBHOOK_EVENTS: Record<string, DashboardWebhookEvent> = {
  'email.sent': DASHBOARD_WEBHOOK_EVENTS.EMAIL_SENT,
  'email.delivered': DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED,
  'email.delivery_delayed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED,
  'email.bounced': DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED,
  'email.complained': DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED,
  'email.opened': DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED,
  'email.clicked': DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED,
  'email.failed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
  'email.suppressed': DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
  'email.received': DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED,
  'email.scheduled': DASHBOARD_WEBHOOK_EVENTS.EMAIL_SCHEDULED,
  'contact.created': DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED,
  'contact.updated': DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED,
  'contact.deleted': DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED,
  'contact.topics.updated': DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED,
  'topic.created': DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED,
  'topic.updated': DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED,
  'topic.deleted': DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED,
  'domain.created': DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED,
  'domain.updated': DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED,
  'domain.deleted': DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED,
  'suppression.added': DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED,
  'suppression.removed': DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED,
}

export const RESEND_VARIABLE: RegExp = /\{\{\{\s*([A-Za-z_][A-Za-z0-9_.]*)\s*(?:\|([^}]*))?\}\}\}/g

export const RESEND_VARIABLE_NAME: RegExp = /^[A-Za-z_][A-Za-z0-9_]*$/

export const RESEND_CONTACT_SLOTS: Record<string, string> = {
  FIRST_NAME: DASHBOARD_FIRST_NAME_KEY,
  LAST_NAME: DASHBOARD_LAST_NAME_KEY,
  EMAIL: DASHBOARD_EMAIL_KEY,
  UNSUBSCRIBE_URL: DASHBOARD_UNSUBSCRIBE_KEY,
  RESEND_UNSUBSCRIBE_URL: DASHBOARD_UNSUBSCRIBE_KEY,
  'contact.first_name': DASHBOARD_FIRST_NAME_KEY,
  'contact.last_name': DASHBOARD_LAST_NAME_KEY,
  'contact.email': DASHBOARD_EMAIL_KEY,
}

export const DASHBOARD_IMPORT_KEY_GONE: string =
  'The key of the other account is no longer held, so this import cannot go on. Start a new one: what is already here is kept.'

export const DASHBOARD_IMPORT_TOOK_LONG: string =
  'The import ran for more than a day, so its key was wiped. Start it again: what is already here is kept.'

export const DASHBOARD_IMPORT_KEY_NOTE: string =
  'A key cannot be read from Resend. Enroll it under API keys to keep it working here.'

export const DASHBOARD_IMPORT_NO_PROVIDER: string =
  'No sending provider is connected here, so the suppression list could not be copied.'

export const DASHBOARD_IMPORT_NO_PROVIDER_NAME: string = 'Suppression list'

export const DASHBOARD_IMPORT_NO_ROOM_NAME: string = 'Plan limit'

export const DASHBOARD_IMPORT_NO_ROOM: string =
  'The plan of this workspace has no room for more contacts, so the rest were left out. Run the import again after changing the plan.'

export const DASHBOARD_IMPORT_BAD_ADDRESS: string = 'Not an email address, so it was left out.'

export const DASHBOARD_IMPORT_SENT_NAME: string = 'Sent broadcasts'

export const DASHBOARD_IMPORT_SENT: string =
  'Only drafts are brought over. Broadcasts that were sent or are queued stay at Resend.'

export const DASHBOARD_IMPORT_NO_SEGMENT: string =
  'Its segment was not brought over, so it has no audience to go to.'

export const DASHBOARD_IMPORT_NO_EVENTS: string =
  'None of its events exist here, so it would never be told anything.'

export const DASHBOARD_IMPORT_HOOK_NO_SECRET: string =
  'Resend did not give its signing secret, so it is switched off. Add the endpoint again here and put the new secret in your handler.'

export const DASHBOARD_IMPORT_MANY_REPLIES: string =
  'It had more than one reply address. The first one was kept.'

export const dashboardImportRegionNote = (asked: string, used: string): string =>
  `${asked} is not a region here, so it was added in ${used}.`

export const dashboardImportAliasNote = (wanted: string, used: string): string =>
  `The alias ${wanted} was taken, so it got ${used}. Sends that name the old alias reach the other template.`

export const dashboardImportEventsNote = (events: string[]): string =>
  `These events do not exist here and were left out: ${events.join(', ')}.`

export const dashboardImportVariableNote = (name: string): string =>
  `{{{${name}}}} has no equivalent here and was left as written.`

export const dashboardImportFallbackNote = (name: string): string =>
  `The fallback of ${name} was dropped: a broadcast has no fallbacks here.`

export const dashboardImportLaterMessage = (resource: string): string =>
  `resources: ${resource} cannot be brought over yet.`
