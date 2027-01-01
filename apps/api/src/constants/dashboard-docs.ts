import {
  DASHBOARD_ERROR_CODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_STARTER_STYLES } from '#api/constants/dashboard-starter-kit'
import type {
  DashboardDocsResourceCopy,
  DashboardDocsStarterPick,
} from '#api/types/interfaces/dashboard-docs'
import type { OpenSendErrorCodes } from '@open-send/sdk/types/interfaces/client'
import type {
  DashboardErrorCode,
  DashboardNamespace,
  DashboardScope,
  DashboardWebhookEvent,
} from '#api/types/types/dashboard-sets'

export const DASHBOARD_DOCS_RESOURCES: Record<DashboardNamespace, DashboardDocsResourceCopy> = {
  [DASHBOARD_NAMESPACES.EMAILS]: {
    title: 'Emails',
    summary: 'Send one email or a batch, schedule it for later, and read what happened to it.',
  },
  [DASHBOARD_NAMESPACES.INBOUND]: {
    title: 'Received emails',
    summary: 'Mail that arrived on your domains, with its text, its HTML and a list of its files.',
  },
  [DASHBOARD_NAMESPACES.INBOXES]: {
    title: 'Inboxes',
    summary:
      'Addresses your team and your agents answer from together. The mail of each is kept as threads, with labels, notes, drafts and a member who takes care of it.',
  },
  [DASHBOARD_NAMESPACES.LABELS]: {
    title: 'Labels',
    summary: 'What the threads of an inbox are sorted by. Each inbox has labels of its own.',
  },
  [DASHBOARD_NAMESPACES.THREADS]: {
    title: 'Threads',
    summary:
      'The conversations of your inboxes, with the mail that arrived and the mail you sent. Search and sort them, answer one or forward it.',
  },
  [DASHBOARD_NAMESPACES.NOTES]: {
    title: 'Notes',
    summary: 'What your team writes on a thread for each other. It is never sent.',
  },
  [DASHBOARD_NAMESPACES.DRAFTS]: {
    title: 'Drafts',
    summary:
      'Emails that wait for somebody to read them before they are sent, written by your team, a program or the agent of an inbox.',
  },
  [DASHBOARD_NAMESPACES.DOMAINS]: {
    title: 'Domains',
    summary:
      'The domains you send from and receive on, their DNS records and their tracking settings.',
  },
  [DASHBOARD_NAMESPACES.TEMPLATES]: {
    title: 'Templates',
    summary:
      'Emails you keep and reuse. A template has variables, and it is sent in the version you published.',
  },
  [DASHBOARD_NAMESPACES.IMAGES]: {
    title: 'Images',
    summary:
      'The images of your emails, served from here. One is copied from its address, so it keeps loading when it moves or goes away on its own site, or uploaded as a file.',
  },
  [DASHBOARD_NAMESPACES.BROADCASTS]: {
    title: 'Broadcasts',
    summary: 'One email for a whole audience, sent now or at a time you choose.',
  },
  [DASHBOARD_NAMESPACES.AUDIENCES]: {
    title: 'Audiences',
    summary: 'The lists your broadcasts go to.',
  },
  [DASHBOARD_NAMESPACES.CONTACTS]: {
    title: 'Contacts',
    summary:
      'The people of the workspace, each once, with their properties, their audiences and whether they still want your mail.',
  },
  [DASHBOARD_NAMESPACES.CONTACT_PROPERTIES]: {
    title: 'Contact properties',
    summary:
      'The values a contact can hold, such as a plan: each with a type, and a fallback for contacts who have none.',
  },
  [DASHBOARD_NAMESPACES.TOPICS]: {
    title: 'Topics',
    summary:
      'The kinds of mail a reader can say yes or no to. A broadcast, an email or the email of an automation that is sent on a topic only reaches those who get it.',
  },
  [DASHBOARD_NAMESPACES.SUPPRESSIONS]: {
    title: 'Suppressions',
    summary:
      'The addresses nothing is sent to, because they bounced, complained or you put them there.',
  },
  [DASHBOARD_NAMESPACES.AUTOMATIONS]: {
    title: 'Automations',
    summary:
      'Flows that start from a trigger and walk each person through emails, waits and conditions. You edit a copy, and publishing makes it the one that runs.',
  },
  [DASHBOARD_NAMESPACES.RUNS]: {
    title: 'Runs',
    summary:
      'One run for each time a person goes through an automation: where they are, and what every step did.',
  },
  [DASHBOARD_NAMESPACES.EVENTS]: {
    title: 'Events',
    summary:
      'What your app tells the workspace about a person. An event starts automations, lets waiting runs go on, and can end them.',
  },
  [DASHBOARD_NAMESPACES.WEBHOOKS]: {
    title: 'Webhooks',
    summary:
      'Addresses of yours that are told, with a signed request, when something happens to an email.',
  },
  [DASHBOARD_NAMESPACES.METRICS]: {
    title: 'Metrics',
    summary: 'What you sent, counted by day and by domain, with the rates.',
  },
  [DASHBOARD_NAMESPACES.LOGS]: {
    title: 'Logs',
    summary: 'The requests your API keys made, each with its answer.',
  },
  [DASHBOARD_NAMESPACES.API_KEYS]: {
    title: 'API keys',
    summary: 'The keys a program calls this API with.',
  },
  [DASHBOARD_NAMESPACES.WORKSPACE]: {
    title: 'Workspace',
    summary: 'The workspace itself: its name, plan, usage, limits and unsubscribe page.',
  },
  [DASHBOARD_NAMESPACES.MEMBERS]: {
    title: 'Members',
    summary: 'The people in the workspace and what each one may do.',
  },
  [DASHBOARD_NAMESPACES.BILLING]: {
    title: 'Billing',
    summary: 'The plans, a checkout for a new plan, the customer portal and the invoices.',
  },
  [DASHBOARD_NAMESPACES.IMPORTS]: {
    title: 'Imports',
    summary:
      'Bring an account over from Resend: its domains, contacts, templates, inboxes and more, with a report of what came and what did not.',
  },
  [DASHBOARD_NAMESPACES.SERVER]: {
    title: 'Server',
    summary:
      'The server itself, where a team hosts the product: whether anybody may sign up, and what each workspace on it may use.',
  },
  [DASHBOARD_NAMESPACES.ACCOUNT]: {
    title: 'Account',
    summary: 'Who is calling: the key or the person behind a request, and what it may do.',
  },
  [DASHBOARD_NAMESPACES.METHODS]: {
    title: 'Methods',
    summary:
      'This API described as data: every method with its schemas, for tools that build on it.',
  },
  [DASHBOARD_NAMESPACES.ASK]: {
    title: 'Assistant',
    summary:
      'Ask about the workspace in plain words. A change it wants to make comes back as a proposal to confirm.',
  },
}

export const DASHBOARD_DOCS_RESOURCE_ORDER: DashboardNamespace[] = [
  DASHBOARD_NAMESPACES.EMAILS,
  DASHBOARD_NAMESPACES.INBOUND,
  DASHBOARD_NAMESPACES.INBOXES,
  DASHBOARD_NAMESPACES.LABELS,
  DASHBOARD_NAMESPACES.THREADS,
  DASHBOARD_NAMESPACES.NOTES,
  DASHBOARD_NAMESPACES.DRAFTS,
  DASHBOARD_NAMESPACES.DOMAINS,
  DASHBOARD_NAMESPACES.TEMPLATES,
  DASHBOARD_NAMESPACES.IMAGES,
  DASHBOARD_NAMESPACES.BROADCASTS,
  DASHBOARD_NAMESPACES.AUDIENCES,
  DASHBOARD_NAMESPACES.CONTACTS,
  DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  DASHBOARD_NAMESPACES.TOPICS,
  DASHBOARD_NAMESPACES.SUPPRESSIONS,
  DASHBOARD_NAMESPACES.AUTOMATIONS,
  DASHBOARD_NAMESPACES.RUNS,
  DASHBOARD_NAMESPACES.EVENTS,
  DASHBOARD_NAMESPACES.WEBHOOKS,
  DASHBOARD_NAMESPACES.METRICS,
  DASHBOARD_NAMESPACES.LOGS,
  DASHBOARD_NAMESPACES.API_KEYS,
  DASHBOARD_NAMESPACES.IMPORTS,
  DASHBOARD_NAMESPACES.WORKSPACE,
  DASHBOARD_NAMESPACES.MEMBERS,
  DASHBOARD_NAMESPACES.BILLING,
  DASHBOARD_NAMESPACES.SERVER,
  DASHBOARD_NAMESPACES.ACCOUNT,
  DASHBOARD_NAMESPACES.METHODS,
  DASHBOARD_NAMESPACES.ASK,
]

export const DASHBOARD_DOCS_SCOPE_DETAILS: Record<DashboardScope, string> = {
  [DASHBOARD_SCOPES.EMAILS_SEND]:
    'Send an email or a batch, answer in a thread, send a draft, move or cancel a scheduled email, and send a test of a template or a broadcast. Forwarding an email needs the scope to read emails as well.',
  [DASHBOARD_SCOPES.EMAILS_READ]:
    'Read sent emails, received emails with their files, and inboxes with their threads and drafts.',
  [DASHBOARD_SCOPES.EMAILS_WRITE]:
    'Delete received emails and their files, make and change inboxes, sort threads, and write labels, notes and drafts.',
  [DASHBOARD_SCOPES.BROADCASTS_READ]: 'Read broadcasts.',
  [DASHBOARD_SCOPES.BROADCASTS_WRITE]: 'Write, send and delete broadcasts.',
  [DASHBOARD_SCOPES.AUDIENCES_READ]: 'Read audiences and their contacts.',
  [DASHBOARD_SCOPES.AUDIENCES_WRITE]:
    'Add and delete audiences, and add, change and delete their contacts.',
  [DASHBOARD_SCOPES.TEMPLATES_READ]: 'Read templates.',
  [DASHBOARD_SCOPES.TEMPLATES_WRITE]: 'Write, publish and delete templates.',
  [DASHBOARD_SCOPES.AUTOMATIONS_READ]: 'Read automations and their runs.',
  [DASHBOARD_SCOPES.AUTOMATIONS_WRITE]:
    'Write, publish, test, pause, resume and delete automations, enrol people and cancel runs.',
  [DASHBOARD_SCOPES.METRICS_READ]: 'Read the metrics and the platform statistics.',
  [DASHBOARD_SCOPES.DOMAINS_READ]: 'Read domains and their DNS records.',
  [DASHBOARD_SCOPES.DOMAINS_WRITE]:
    'Add, verify, change and delete domains, connect a DNS provider, remove a DNS connection and publish the records of a domain.',
  [DASHBOARD_SCOPES.API_KEYS_READ]: 'List the API keys. A key itself is never shown again.',
  [DASHBOARD_SCOPES.API_KEYS_WRITE]: 'Make and revoke API keys.',
  [DASHBOARD_SCOPES.WEBHOOKS_READ]: 'Read webhooks and their deliveries.',
  [DASHBOARD_SCOPES.WEBHOOKS_WRITE]: 'Add, change, test and delete webhooks.',
  [DASHBOARD_SCOPES.LOGS_READ]: 'Read the request logs.',
  [DASHBOARD_SCOPES.WORKSPACE_READ]:
    'Read the workspace, its members, the plans and the invoices, and ask the assistant.',
  [DASHBOARD_SCOPES.WORKSPACE_WRITE]: 'Change the workspace, its members and its plan.',
  [DASHBOARD_SCOPES.METHODS_READ]: 'Read the method catalog.',
  [DASHBOARD_SCOPES.ACCOUNT_READ]: 'Read who the caller is.',
  [DASHBOARD_SCOPES.SUPPRESSIONS_READ]: 'Read the suppression list.',
  [DASHBOARD_SCOPES.SUPPRESSIONS_WRITE]: 'Put an address on the suppression list, or take one off.',
  [DASHBOARD_SCOPES.EVENTS_READ]: 'Read the events and the latest times each was sent.',
  [DASHBOARD_SCOPES.EVENTS_WRITE]: 'Send events, and define, change and delete them.',
  [DASHBOARD_SCOPES.IMPORTS_READ]: 'Read the imports and their reports.',
  [DASHBOARD_SCOPES.IMPORTS_WRITE]:
    'Look into another account, start an import from it and cancel one.',
  [DASHBOARD_SCOPES.IMAGES_READ]:
    'Read the images that were copied or uploaded and where each is served.',
  [DASHBOARD_SCOPES.IMAGES_WRITE]: 'Copy an image from its address, upload one, and delete one.',
}

export const DASHBOARD_DOCS_KIND_DETAILS: Record<DashboardErrorCode, string> = {
  [DASHBOARD_ERROR_CODES.UNAUTHORIZED]: 'No key was sent, or the key is wrong, expired or was revoked.',
  [DASHBOARD_ERROR_CODES.FORBIDDEN]: 'The key or the person is known but may not do this.',
  [DASHBOARD_ERROR_CODES.NOT_FOUND]: 'Nothing has that id in this workspace.',
  [DASHBOARD_ERROR_CODES.VALIDATION_ERROR]: 'The input is wrong. The message names the field.',
  [DASHBOARD_ERROR_CODES.CONFLICT]:
    'The request cannot be done as things stand, for example because a name is taken.',
  [DASHBOARD_ERROR_CODES.LIMIT_REACHED]: 'The plan of the workspace does not allow more of this.',
  [DASHBOARD_ERROR_CODES.UNAVAILABLE]:
    'A service the method needs is not connected, or it did not answer.',
  [DASHBOARD_ERROR_CODES.RATE_LIMITED]: 'Too much was asked in a short time. Try again later.',
  [DASHBOARD_ERROR_CODES.INTERNAL_ERROR]:
    'Something failed on the server. The request id in the answer finds it in the logs.',
}

export const DASHBOARD_DOCS_EVENT_DETAILS: Record<DashboardWebhookEvent, string> = {
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_SENT]: 'The email left for the receiving mail server.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED]:
    'The receiving mail server took the email. `detail` is what it answered.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED]:
    'The receiving mail server asked to try again later. `detail` is what it answered.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED]:
    'The receiving mail server refused the email for good. `detail` is its reason.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED]:
    'The recipient opened the email. Sent when open tracking is on for the domain, and never on a server of your own that sends through OpenEmail or Cloudflare Email.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED]:
    'The recipient followed a link. `detail` is the link. Sent when click tracking is on for the domain, and never on a server of your own that sends through OpenEmail or Cloudflare Email.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED]:
    'The recipient marked the email as spam.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED]:
    'The email could not be sent at all. `detail` says why.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED]:
    'An email arrived on one of your domains. `data.id` is the id of the received email, and `data.attachments` lists its files by id, name, type and size, with the content id and the disposition of each when its HTML shows one in place.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_SCHEDULED]:
    'An email was scheduled, or moved to a new time. `detail` is the time it is due.',
  [DASHBOARD_WEBHOOK_EVENTS.EMAIL_CANCELED]: 'A scheduled email was canceled before it was sent.',
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_ENTERED]:
    'A person entered an automation. `data.runId` is the id of their run.',
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_FINISHED]:
    'A run ended. `data.status` says how, and `data.reason` why when it ended early.',
  [DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_STEP]:
    'A webhook step of an automation ran. Only the endpoint the step names is told, whether or not it asked for this event. `data.step` names the step and `data.data` is what started the run.',
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED]:
    'A contact was added to the workspace. `data` is the contact as `contacts.get` answers it.',
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED]:
    'A contact changed: its names, its status, its properties or the audiences it is in. `data` is the contact as it is now.',
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED]:
    'A contact was deleted. `data` is the contact as it last was.',
  [DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED]:
    'What a contact chose for one or more topics changed. `data.topics` holds only those topics, each with its new `subscription`.',
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED]: 'A topic was made. `data` is the topic.',
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED]: 'A topic was renamed or changed. `data` is the topic as it is now.',
  [DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED]: 'A topic was deleted. `data` is the topic as it last was.',
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED]:
    'A domain was added. `data` is the domain as `domains.get` answers it, with the records to publish.',
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED]:
    'The status, the records or the tracking of a domain changed. `data` is the domain as it is now.',
  [DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED]: 'A domain was removed. `data` is the domain as it last was.',
  [DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED]:
    'An address was put on the suppression list, by hand or after a bounce or a complaint. `data` is the entry as `suppressions.list` answers it.',
  [DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED]:
    'An address was taken off the suppression list. `data` is the entry as it was.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_CREATED]:
    'An inbox was made. `data.inbox` is the inbox as `inboxes.get` answers it.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_UPDATED]:
    'The name, the sender name, the agent, the forwarding or the blocked senders of an inbox changed. `data.inbox` is the inbox as it is now.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DELETED]:
    'An inbox was deleted, and its threads with it. `data.inboxId` is the id it had.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_CREATED]:
    'A conversation began in an inbox, with an email that arrived or one you sent. `data.thread` is the thread and `data.email` its first email, without the text.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_FOLDER_UPDATED]:
    'A thread moved to another folder: `data.from` is where it was and `data.to` where it is now.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_LABELS_UPDATED]:
    'The labels of a thread changed: `data.added` and `data.removed` say how.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_ASSIGNED]:
    'A member was asked to take care of a thread. `data.assigneeEmail` is who, `data.assignedByEmail` who decided it, and `data.previousAssigneeEmail` who had it before.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_THREAD_UNASSIGNED]:
    'Nobody takes care of a thread any more. `data.previousAssigneeEmail` is who did.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED]:
    'An email arrived in an inbox. `data.email` is the email without its text, which `threads.emails` answers. `email.received` is sent for it too.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_SENT]:
    'An email left from the address of an inbox, whoever sent it. `data.email` is the email without its text.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_CREATED]:
    'A draft was written. `data.source` says by whom: a person in the `dashboard`, a program over the `api`, or the `agent` of the inbox. `data.draft` is the draft without its text.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_UPDATED]:
    'A draft changed. `data.draft` is the draft as it is now, without its text.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_DELETED]:
    'A draft was deleted before it was sent. `data.draftId` is the id it had.',
  [DASHBOARD_WEBHOOK_EVENTS.INBOX_DRAFT_SENT]:
    'A draft was sent. `data.emailId` is the id of the email it became, and `inbox.email.sent` is sent for that email too.',
}

export const DASHBOARD_DOCS_SDK_CODES: Record<
  OpenSendErrorCodes[keyof OpenSendErrorCodes],
  string
> = {
  missing_api_key: 'No key was given to the client, and none is in the environment.',
  missing_parameter: 'A value the request needs, such as an id, was not given.',
  network_error: 'The API could not be reached.',
  timeout: 'The API did not answer in time.',
  unexpected_response: 'The API answered with something that is not JSON.',
  invalid_signature: 'The signature of a webhook is missing, too old or wrong.',
  aborted: 'The call was given up through its signal before the API answered.',
  invalid_option: 'A setting of the client is wrong: an address that is not https, a timeout that is not a whole number of milliseconds, or a `maxRetries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
  browser_refused: 'The client was made in a web page, where anyone could read its key. It runs on a server only.',
}

export const DASHBOARD_DOCS_INDEX_FILE: string = 'docs-index.generated.ts'

export const DASHBOARD_DOCS_METHODS_FILE: string = 'docs-methods.generated.ts'

export const DASHBOARD_DOCS_INDEX_HEAD: string[] = [
  "import { DOCS_FACTS } from '@/constants/docs-facts.generated'",
  "import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'",
  "import type { DashboardDocsIndex } from '@repo/api/types/interfaces/dashboard-docs'",
  '',
  'export const DOCS_INDEX: DashboardDocsIndex = {',
  '  ...DOCS_FACTS,',
  '  resources: DOCS_RESOURCES,',
  '',
]

export const DASHBOARD_DOCS_RESOURCES_FILE: string = 'docs-resources.generated.ts'

export const DASHBOARD_DOCS_RESOURCES_HEAD: string[] = [
  "import type { DashboardDocsResource } from '@repo/api/types/interfaces/dashboard-docs'",
  '',
  'export const DOCS_RESOURCES: DashboardDocsResource[] = ',
]

export const DASHBOARD_DOCS_FACTS_FILE: string = 'docs-facts.generated.ts'

export const DASHBOARD_DOCS_FACTS_HEAD: string[] = [
  "import type { DashboardDocsFacts } from '@repo/api/types/interfaces/dashboard-docs'",
  '',
  'export const DOCS_FACTS: DashboardDocsFacts = ',
]

export const DASHBOARD_DOCS_OBJECT_START: string = '{\n'

export const DASHBOARD_DOCS_METHODS_FOLDER: string = 'docs-methods'

export const DASHBOARD_DOCS_SAMPLES_FILE: string = 'docs-samples.generated.ts'

export const DASHBOARD_DOCS_SAMPLES_FOLDER: string = 'docs-samples'

export const DASHBOARD_DOCS_LOADERS_FILE: string = 'docs-method-loaders.generated.ts'

export const DASHBOARD_DOCS_GENERATED: string = '.generated'

export const DASHBOARD_DOCS_METHODS_NAME: string = 'DOCS_METHODS'

export const DASHBOARD_DOCS_SAMPLE_NAME: string = 'DOCS_SAMPLE'

export const DASHBOARD_DOCS_HOSTED_SAMPLE_NAME: string = 'DOCS_HOSTED_SAMPLE'

export const DASHBOARD_DOCS_HOSTED_SAMPLES: string = 'hosted'

export const DASHBOARD_DOCS_METHOD_TYPE_LINE: string =
  "import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'"

export const DASHBOARD_DOCS_SAMPLE_TYPE_LINE: string =
  "import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'"

export const DASHBOARD_DOCS_STARTERS_FILE: string = 'site-starters.generated.ts'

export const DASHBOARD_DOCS_STARTERS_HEAD: string[] = [
  "import type { DashboardDocsStarters } from '@repo/api/types/interfaces/dashboard-docs'",
  '',
  'export const SITE_STARTERS: DashboardDocsStarters = ',
]

export const DASHBOARD_DOCS_STARTER_PICKS: DashboardDocsStarterPick[] = [
  { id: 'welcome', style: DASHBOARD_STARTER_STYLES.MINIMAL },
  { id: 'order-shipped', style: DASHBOARD_STARTER_STYLES.MODERN },
  { id: 'verify-code', style: DASHBOARD_STARTER_STYLES.BOLD },
  { id: 'invoice-receipt', style: DASHBOARD_STARTER_STYLES.CLASSIC },
  { id: 'trial-ending', style: DASHBOARD_STARTER_STYLES.DARK },
  { id: 'event-invitation', style: DASHBOARD_STARTER_STYLES.SOFT },
]

export const DASHBOARD_DOCS_INDENT: number = 2

export const DASHBOARD_DOCS_STEP: string = '  '

export const DASHBOARD_DOCS_UPPER: RegExp = /[A-Z]/g

export const DASHBOARD_DOCS_IDENTIFIER: RegExp = /^[A-Za-z_$][A-Za-z0-9_$]*$/

export const DASHBOARD_DOCS_BARE_WORD: RegExp = /^[A-Za-z0-9_@%+=:,./-]+$/

export const DASHBOARD_DOCS_SINGLE_QUOTE: RegExp = /'/g

export const DASHBOARD_DOCS_JS_ESCAPED: RegExp = /['\\]/g

export const DASHBOARD_DOCS_PLAIN_TEXT: RegExp = /^[\x20-\x7e]*$/

export const DASHBOARD_DOCS_SHELL_QUOTE: string = "'\\''"

export const DASHBOARD_DOCS_CONTINUE: string = ' \\\n  '

export const DASHBOARD_DOCS_INLINE_MAX: number = 72

export const DASHBOARD_DOCS_ID_FIELD: string = 'id'

export const DASHBOARD_DOCS_ARRAY: string = 'array'

export const DASHBOARD_DOCS_OBJECT: string = 'object'

export const DASHBOARD_DOCS_NULL: string = 'null'

export const DASHBOARD_DOCS_UNKNOWN: string = 'unknown'

export const DASHBOARD_DOCS_UNION: string = ' | '

export const DASHBOARD_DOCS_LIST_MARK: string = '[]'

export const DASHBOARD_DOCS_ANY_KEY: string = '*'

export const DASHBOARD_DOCS_PATH_SEPARATOR: string = '.'

export const DASHBOARD_DOCS_FLAG_MARK: string = '--'

export const DASHBOARD_DOCS_LIST_SEPARATOR: string = ','

export const DASHBOARD_DOCS_DELIVERY_EVENT: DashboardWebhookEvent =
  DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED

export const DASHBOARD_DOCS_NO_EXAMPLE: string = 'The example did not run'

export const DASHBOARD_DOCS_NO_EVENT: string = 'No example of the event'

export const docsAlways = (value: string): string => `Always \`${value}\`.`

export const docsDefault = (value: string): string => `Default: \`${value}\`.`

export const docsUpToCharacters = (max: number): string =>
  `Up to ${max.toLocaleString('en-US')} characters.`

export const docsUpToItems = (max: number): string =>
  `Up to ${max.toLocaleString('en-US')} items.`

export const docsBetween = (min: number, max: number): string =>
  `From ${min.toLocaleString('en-US')} to ${max.toLocaleString('en-US')}.`

export const docsAtLeast = (min: number): string => `At least ${min.toLocaleString('en-US')}.`

export const docsAtMost = (max: number): string => `At most ${max.toLocaleString('en-US')}.`

export const docsNumber = (value: string | number): string =>
  typeof value === 'number' ? value.toLocaleString('en-US') : value
