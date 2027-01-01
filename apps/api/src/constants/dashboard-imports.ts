import {
  DASHBOARD_AUTOMATION_CONDITIONS_MAX,
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DURATION_UNITS,
} from '#api/constants/dashboard-automations'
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
import type {
  DashboardImportCursor,
  ResendConnectionTypes,
  ResendFieldScopes,
  ResendRuleTypes,
  ResendStepTypes,
} from '#api/types/interfaces/dashboard-imports'
import type {
  DashboardConditionMatch,
  DashboardConditionOperator,
  DashboardDurationUnit,
} from '#api/types/types/dashboard-automations'
import type { ResendConnectionType, ResendStepType } from '#api/types/types/dashboard-imports'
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
  DASHBOARD_IMPORT_RESOURCES.INBOXES,
  DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS,
  DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
  DASHBOARD_IMPORT_RESOURCES.CONTACTS,
  DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES,
  DASHBOARD_IMPORT_RESOURCES.TOPICS,
  DASHBOARD_IMPORT_RESOURCES.TEMPLATES,
  DASHBOARD_IMPORT_RESOURCES.BROADCASTS,
  DASHBOARD_IMPORT_RESOURCES.WEBHOOKS,
  DASHBOARD_IMPORT_RESOURCES.EVENTS,
  DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS,
  DASHBOARD_IMPORT_RESOURCES.API_KEYS,
]

export const DASHBOARD_IMPORT_DETAIL_PAGE: number = 20

export const DASHBOARD_IMPORT_NO_TOPIC: string =
  'Its topic was not brought over, so it goes to everyone subscribed in its audience. Set a topic before you send it.'

export const dashboardImportValueNote = (reason: string): string =>
  `Their property values were left out: ${reason}`

export const RESEND_STEP_TYPES: ResendStepTypes = {
  TRIGGER: 'trigger',
  CONDITION: 'condition',
  DELAY: 'delay',
  WAIT_FOR_EVENT: 'wait_for_event',
  SEND_EMAIL: 'send_email',
  ADD_TO_SEGMENT: 'add_to_segment',
  CONTACT_UPDATE: 'contact_update',
  CONTACT_DELETE: 'contact_delete',
}

export const RESEND_CONNECTION_TYPES: ResendConnectionTypes = {
  DEFAULT: 'default',
  CONDITION_MET: 'condition_met',
  CONDITION_NOT_MET: 'condition_not_met',
  EVENT_RECEIVED: 'event_received',
  TIMEOUT: 'timeout',
}

export const RESEND_RULE_TYPES: ResendRuleTypes = {
  RULE: 'rule',
  AND: 'and',
  OR: 'or',
}

export const RESEND_FIELD_SCOPES: ResendFieldScopes = {
  EVENT: 'event',
  CONTACT: 'contact',
  WAIT_EVENTS: 'wait_events',
}

export const RESEND_STEP_EXITS: Record<ResendStepType, readonly ResendConnectionType[]> = {
  [RESEND_STEP_TYPES.TRIGGER]: [RESEND_CONNECTION_TYPES.DEFAULT],
  [RESEND_STEP_TYPES.CONDITION]: [
    RESEND_CONNECTION_TYPES.CONDITION_MET,
    RESEND_CONNECTION_TYPES.CONDITION_NOT_MET,
  ],
  [RESEND_STEP_TYPES.DELAY]: [RESEND_CONNECTION_TYPES.DEFAULT],
  [RESEND_STEP_TYPES.WAIT_FOR_EVENT]: [
    RESEND_CONNECTION_TYPES.EVENT_RECEIVED,
    RESEND_CONNECTION_TYPES.TIMEOUT,
  ],
  [RESEND_STEP_TYPES.SEND_EMAIL]: [RESEND_CONNECTION_TYPES.DEFAULT],
  [RESEND_STEP_TYPES.ADD_TO_SEGMENT]: [RESEND_CONNECTION_TYPES.DEFAULT],
  [RESEND_STEP_TYPES.CONTACT_UPDATE]: [RESEND_CONNECTION_TYPES.DEFAULT],
  [RESEND_STEP_TYPES.CONTACT_DELETE]: [],
}

export const RESEND_CONDITION_OPERATORS: Record<string, DashboardConditionOperator> = {
  eq: DASHBOARD_CONDITION_OPERATORS.EQUALS,
  neq: DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS,
  gt: DASHBOARD_CONDITION_OPERATORS.GREATER_THAN,
  gte: DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL,
  lt: DASHBOARD_CONDITION_OPERATORS.LESS_THAN,
  lte: DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL,
  contains: DASHBOARD_CONDITION_OPERATORS.CONTAINS,
  starts_with: DASHBOARD_CONDITION_OPERATORS.STARTS_WITH,
  ends_with: DASHBOARD_CONDITION_OPERATORS.ENDS_WITH,
  exists: DASHBOARD_CONDITION_OPERATORS.EXISTS,
  is_empty: DASHBOARD_CONDITION_OPERATORS.IS_EMPTY,
}

export const RESEND_RULE_MATCHES: Record<string, DashboardConditionMatch> = {
  [RESEND_RULE_TYPES.AND]: DASHBOARD_CONDITION_MATCHES.ALL,
  [RESEND_RULE_TYPES.OR]: DASHBOARD_CONDITION_MATCHES.ANY,
}

export const RESEND_PROPERTIES_FIELD: string = 'properties'

export const RESEND_UNSUBSCRIBED_FIELD: string = 'unsubscribed'

export const RESEND_UNSUBSCRIBED_PATH: string = 'contact.unsubscribed'

export const RESEND_VAR_KEY: string = 'var'

export const RESEND_SYSTEM_EVENT_PREFIX: string = 'resend:'

export const RESEND_DURATION: RegExp =
  /^\d+(?:\.\d+)?\s*[a-z]+(?:(?:\s*,\s*|\s+and\s+|\s+)\d+(?:\.\d+)?\s*[a-z]+)*$/

export const RESEND_DURATION_PART: RegExp = /(\d+(?:\.\d+)?)\s*([a-z]+)/g

export const RESEND_KEY_UNSAFE: RegExp = /[^A-Za-z0-9_]/g

export const RESEND_KEY_LETTER_FIRST: RegExp = /^[A-Za-z]/

export const DASHBOARD_IMPORT_KEY_FILL: string = '_'

export const DASHBOARD_IMPORT_STEP_PREFIX: string = 'step_'

export const DASHBOARD_IMPORT_STEP_ID_MAX: number = 64

export const DASHBOARD_IMPORT_STATUS_FIELD: string = 'status'

export const DASHBOARD_IMPORT_UNITS: readonly DashboardDurationUnit[] = [
  DASHBOARD_DURATION_UNITS.WEEKS,
  DASHBOARD_DURATION_UNITS.DAYS,
  DASHBOARD_DURATION_UNITS.HOURS,
  DASHBOARD_DURATION_UNITS.MINUTES,
]

export const DASHBOARD_IMPORT_CONTACT_FIELDS: readonly string[] = [
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_IMPORT_STATUS_FIELD,
]

export const DASHBOARD_IMPORT_FIXED_SLOTS: readonly string[] = [
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
]

export const DASHBOARD_IMPORT_DRAFTS_NAME: string = 'Drafts'

export const DASHBOARD_IMPORT_DRAFTS: string =
  'Every automation arrives as a draft, whatever its status at Resend. Check each one and publish it yourself: nothing runs before.'

export const DASHBOARD_IMPORT_SENT_EVENTS_NAME: string = 'Sent events'

export const DASHBOARD_IMPORT_SENT_EVENTS: string =
  'Resend cannot list the events that were sent, so their history stays there. Only the definitions come over.'

export const dashboardImportSchemaNote = (fields: string[]): string =>
  `The types of ${fields.join(', ')} were left out, since a name or a type here cannot be the same.`

export const dashboardImportLeftOut = (problem: string): string =>
  `Left out: ${problem}. Build it again here by hand.`

export const dashboardImportStepProblem = (step: string, problem: string): string =>
  `step ${step} ${problem}`

export const dashboardImportStepNote = (step: string, note: string): string => `Step ${step}: ${note}`

export const DASHBOARD_IMPORT_FLOW_NO_TRIGGER: string = 'it has no trigger'

export const DASHBOARD_IMPORT_FLOW_TRIGGERS: string = 'it has more than one trigger'

export const DASHBOARD_IMPORT_FLOW_NO_KEY: string = 'one of its steps has no key'

export const dashboardImportFlowSameKey = (key: string): string =>
  `two of its steps have the key ${key}`

export const DASHBOARD_IMPORT_FLOW_NO_TYPE: string = 'has no type'

export const dashboardImportFlowKind = (type: string): string =>
  `is a ${type} step, which this product does not have`

export const DASHBOARD_IMPORT_FLOW_NOWHERE: string = 'leads to no step, so nothing after it would run'

export const DASHBOARD_IMPORT_FLOW_TWO_WAYS: string =
  'goes two ways at once, while a run here follows one path'

export const dashboardImportFlowExit = (type: string): string =>
  `has a ${type} connection, which that kind of step does not have`

export const dashboardImportFlowTarget = (to: string): string =>
  `leads to ${to}, a step the automation does not have`

export const DASHBOARD_IMPORT_FLOW_AFTER_DELETE: string =
  'deletes the contact and goes on, while a run here ends where it deletes the contact'

export const DASHBOARD_IMPORT_FLOW_CIRCLE: string =
  'leads back to an earlier step, which a flow here does only through a loop step'

export const DASHBOARD_IMPORT_FLOW_NO_EVENT: string = 'names no event'

export const dashboardImportFlowEventName = (name: string): string =>
  `names the event "${name}", which is not a name an event can have here`

export const dashboardImportFlowBuiltIn = (name: string): string =>
  `names the event ${name}, which is a built-in event here that a program cannot send`

export const dashboardImportFlowResendEvent = (name: string): string =>
  `names the event ${name}, which is one of Resend's own and is never sent here`

export const DASHBOARD_IMPORT_FLOW_NO_DURATION: string = 'names no time to wait'

export const dashboardImportFlowDuration = (text: string): string =>
  `waits "${text}", which cannot be read as whole minutes, hours, days or weeks up to a year`

export const dashboardImportFlowRuleType = (type: string): string =>
  `has a rule of the type "${type}", which a condition here does not have`

export const DASHBOARD_IMPORT_FLOW_EMPTY_GROUP: string = 'has a group of rules with no rule in it'

export const DASHBOARD_IMPORT_FLOW_MANY_RULES: string = `has more than ${DASHBOARD_AUTOMATION_CONDITIONS_MAX} rules in one group`

export const DASHBOARD_IMPORT_FLOW_DEEP: string = 'nests its rules deeper than a condition here can'

export const dashboardImportFlowOperator = (operator: string): string =>
  `compares with "${operator}", which a condition here does not have`

export const dashboardImportFlowField = (field: string): string =>
  `tests ${field}, which a condition here cannot read the same way`

export const dashboardImportFlowValue = (field: string): string =>
  `compares ${field} with a value a condition here cannot hold`

export const dashboardImportFlowVariable = (path: string): string =>
  `uses ${path}, which no slot here holds the same way`

export const DASHBOARD_IMPORT_FLOW_NO_TEMPLATE: string = 'sends no template'

export const dashboardImportFlowFill = (name: string): string =>
  `fills ${name} with a value an email here cannot take`

export const dashboardImportFlowSets = (field: string): string =>
  `sets ${field} to a value a contact here cannot take`

export const dashboardImportFlowProperty = (key: string): string =>
  `sets the property ${key}, a name a property cannot have here`

export const dashboardImportFlowTemplateMissing = (ref: string): string =>
  `its template ${ref} was not brought over, so the step names it as Resend did. Bring the templates over, or choose one, before you publish.`

export const dashboardImportFlowTemplateDraft = (name: string): string =>
  `its template ${name} is a draft here. Publish the template before the automation.`

export const DASHBOARD_IMPORT_FLOW_NO_TOPIC: string =
  'its topic was not brought over, so it would send to everyone. Choose a topic before you publish.'

export const DASHBOARD_IMPORT_FLOW_NO_SEGMENT: string =
  'its segment was not brought over, so it has no audience. Choose one before you publish.'

export const DASHBOARD_IMPORT_FLOW_GONE: string =
  'Resend no longer had it when the import came to read it, so it was left out.'

export const dashboardImportSubjectFallbackNote = (name: string): string =>
  `the fallback of ${name} in its subject was dropped.`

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
  [DASHBOARD_IMPORT_RESOURCES.INBOXES]: RESEND_API_PATHS.INBOXES,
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
  [DASHBOARD_IMPORT_RESOURCES.INBOXES]:
    'Each arrives with its address, its names, its labels and its agent, as it was set. Its threads, drafts and mail stay at Resend.',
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
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]:
    'Each event comes over with the types of its data, so automations and the event picker know it. The events that were sent stay at Resend, which cannot list them.',
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]:
    'They arrive as drafts with the same steps, whatever their status at Resend, so nothing runs until you publish each one. One with a step that cannot work the same way here is left out and named.',
}

export const dashboardImportWrittenDomains = (writer: string): string =>
  `${writer} writes their DNS records, so there are none to publish. Each one only sends until you turn on receiving. One whose zone the ${writer} account does not hold is left out and named.`

export const DASHBOARD_IMPORT_RECEIVING_OFF: string =
  'Each one only sends until you turn on receiving.'

export const DASHBOARD_IMPORT_DOMAINS_OWNER: string =
  'They do not come over into this workspace: only the owner of this server can add a domain, because the service it sends through asks for no proof that it is yours.'

export const DASHBOARD_IMPORT_NOTE_JOIN: string = ' '

export const DASHBOARD_IMPORT_INBOXES_EMPTY: string = 'No mail arrives in them here.'

export const DASHBOARD_IMPORT_INBOX_MAIL_NAME: string = 'Mail'

export const DASHBOARD_IMPORT_INBOX_MAIL: string =
  'The threads, drafts and mail of an inbox stay at Resend. Here each one starts empty and fills with what arrives once its domain receives here.'

export const dashboardImportInboxesNever = (how: string, sendsOnly: string): string =>
  [how, DASHBOARD_IMPORT_INBOXES_EMPTY, sendsOnly].join(DASHBOARD_IMPORT_NOTE_JOIN)

export const dashboardImportInboxNever = (sendsOnly: string): string =>
  `The threads, drafts and mail of an inbox stay at Resend. Here each one starts empty and stays empty. ${sendsOnly}`

export const DASHBOARD_IMPORT_INBOX_HERE: string =
  'An inbox for this address was here already, so its names, labels and agent were left as they are.'

export const DASHBOARD_IMPORT_INBOX_FORWARD: string =
  'Its mail is forwarded to it. Here it has an address of its own to forward to, shown in its settings: put that one into your mailbox.'

export const DASHBOARD_IMPORT_INBOX_NO_FORWARD: string =
  'Its mail is forwarded to it at Resend. Here there is no address to forward to yet: add a domain that receives, then turn on forwarding in its settings.'

export const DASHBOARD_IMPORT_INBOX_NO_MODEL: string =
  'No model is connected here, so its agent does nothing until one is.'

export const dashboardImportInboxDomain = (domain: string): string =>
  `Its domain ${domain} is not in this workspace. Bring the domains over, then run the import again.`

export const DASHBOARD_IMPORT_NO_PROVIDER_YET: string =
  'No sending provider is connected here, so the suppression list cannot be copied yet. Run the import again once one is.'

export const DASHBOARD_IMPORT_PUBLISH_NOTE: string =
  'A DNS connection can write its zone, so its records can be published for you instead of copied by hand.'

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
  'inbox.created': DASHBOARD_WEBHOOK_EVENTS.INBOX_CREATED,
  'inbox.updated': DASHBOARD_WEBHOOK_EVENTS.INBOX_UPDATED,
  'inbox.deleted': DASHBOARD_WEBHOOK_EVENTS.INBOX_DELETED,
  'inbox.thread.created': DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED,
  'inbox.thread.folder.updated': DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_FOLDER_UPDATED,
  'inbox.thread.labels.updated': DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_LABELS_UPDATED,
  'inbox.thread.assigned': DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_ASSIGNED,
  'inbox.thread.unassigned': DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_UNASSIGNED,
  'inbox.email.received': DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED,
  'inbox.email.sent': DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT,
  'inbox.draft.created': DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_CREATED,
  'inbox.draft.updated': DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_UPDATED,
  'inbox.draft.sent': DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_SENT,
  'inbox.draft.deleted': DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED,
}

export const RESEND_VARIABLE: RegExp =
  /\{\{\{\s*([A-Za-z_][A-Za-z0-9_.]*)\s*(?:\|((?:(?!\{\{\{)[^}])*))?\}\}\}/g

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

export const DASHBOARD_IMPORT_LIST_NAME: string = 'Suppression list'

export const dashboardImportListLater = (closed: string): string =>
  `${closed} This list stays behind until then. Run the import again afterwards, before you send to many people: what is already here is kept.`

export const DASHBOARD_IMPORT_NO_ROOM_NAME: string = 'Plan limit'

export const DASHBOARD_IMPORT_NO_ROOM: string =
  'This workspace has no room for more contacts, so the rest were left out. Run the import again once there is more room.'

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

export const dashboardImportUntrackedNote = (service: string): string =>
  `Its opens and clicks are not counted here: ${service} counts neither, and this server needs a public https address to count them itself.`

export const dashboardImportAliasNote = (wanted: string, used: string): string =>
  `The alias ${wanted} was taken, so it got ${used}. Sends that name the old alias reach the other template.`

export const dashboardImportEventsNote = (events: string[]): string =>
  `These events do not exist here and were left out: ${events.join(', ')}.`

export const dashboardImportVariableNote = (name: string): string =>
  `{{{${name}}}} has no equivalent here and was left as written.`

export const dashboardImportFallbackNote = (name: string): string =>
  `The fallback of ${name} was dropped: a broadcast has no fallbacks here.`
