type AutomationsCreateInputStepsShares = {
  /** What the share is called. It shows on the canvas and in the run. */
  name: string
  /** The part of the people who take this share, in percent. The shares add up to 100. */
  percent: number
  /** The id of the step that follows for this share. `null` ends the run. */
  to?: string | null
}
type EmailsSendOutputEvents = {
  /** What happened: the status the email moved to. */
  type: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled'
  /** When it happened. */
  at: string
  /** More about it, such as the reason for a bounce. Often empty. */
  detail: string
}
type ImportsCreateOutputReportNotes = {
  /** What the note is about: a domain, a template, an address. */
  name: string
  /** What happened to it, and what to do about it when there is something. */
  reason: string
  /** The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note. */
  domainId: string | null
}
type ThreadsReplyOutputAttachments = {
  /** The id of the file. */
  id: string
  /** The name of the file. */
  filename: string
  /** Its media type, or `null` when it is not known. */
  mimeType: string | null
  /** Its size in bytes, or `null`. */
  size: number | null
  /** The id the HTML names it by as `cid:`, or `null` when it is not shown in place. */
  contentId: string | null
}
type AudiencesCreateOutput = {
  object: 'audience'
  /** The id of the audience. */
  id: string
  /** The name of the audience. */
  name: string
  /** How many contacts are in it. */
  contacts: number
  /** How many of them are subscribed. */
  subscribed: number
  /** How many of them have unsubscribed. */
  unsubscribed: number
  /** When the audience was made. */
  createdAt: string
}
type WorkspaceGetOutputServices = {
  /** The part: `api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` or `images`, the storage that keeps copies of your images. */
  id: 'api' | 'sending' | 'receiving' | 'webhooks' | 'payments' | 'assistant' | 'images'
  /** `ok` when it works, `off` when it is not connected, `degraded` or `down` when it fails. */
  state: 'ok' | 'off' | 'degraded' | 'down'
}
type EmailsSendOutputAttachments = {
  /** The name of the file. */
  filename: string
  /** The media type of the file, or `null` when none was given. */
  contentType: string | null
  /** The size of the file in bytes, or `null` when it was given by address. */
  size: number | null
  /** The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached. */
  contentId: string | null
}
type ContactPropertiesCreateOutput = {
  object: 'contact_property'
  /** The id of the property. */
  id: string
  /** The name contacts hold a value under, and the name of its `{{slot}}`. */
  key: string
  /** What its values are: `string`, `number` or `boolean`. */
  type: 'string' | 'number' | 'boolean'
  /** What fills its slot for a contact with no value, or `null`. */
  fallback: string | number | boolean | null
  /** When the property was made. */
  createdAt: string
}
type AutomationsCreateOutputBackfill = {
  /** `running` while contacts are still being looked at, `done` once all of them were. */
  status: 'running' | 'done'
  /** How many contacts were looked at so far. */
  checked: number
  /** How many of them entered the automation. */
  entered: number
  /** How many contacts there are to look at, as last counted. */
  total: number
  /** When it started. */
  startedAt: string
  /** When it ended, or `null` while it runs. */
  finishedAt: string | null
}
type WorkspaceGetOutputViewer = {
  /** The name of the person, or of the API key. */
  name: string
  /** The address of the person. Empty for an API key. */
  email: string
  /** The address of their picture, or `null`. */
  image: string | null
  /** How the request was signed: `session` for a signed-in person, `key` for an API key. */
  kind: 'session' | 'key' | 'demo'
  /** Their role in the workspace, or `null` for an API key. */
  role: 'owner' | 'admin' | 'member' | 'viewer' | null
}
type AutomationsCreateOutputStats = {
  /** How many runs have started. */
  entered: number
  /** How many runs are going on now. */
  active: number
  /** How many runs reached the end of their path. */
  completed: number
  /** How many runs left early. */
  exited: number
  /** How many runs ended on a step that failed. */
  failed: number
  /** How many runs were cancelled. */
  canceled: number
  /** How many emails its runs sent. */
  sent: number
  /** When a run last started, or `null`. */
  lastRunAt: string | null
}
type AutomationsCreateOutputProblems = {
  /** What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`. */
  code: 'missing' | 'invalid' | 'unknown_step' | 'unreachable' | 'loop' | 'empty'
  /** The id of the step it is about, or `null` for the trigger and the settings. */
  step: string | null
  /** The field it is about, such as `subject` or `trigger.event`. */
  field: string
  /** The problem in words. */
  message: string
  /** `true` when it has to be fixed before the automation can be published. */
  blocking: boolean
}
type WorkspaceGetOutputExtra = {
  /** How many emails went past the limits of the plan this month. */
  emails: number
  /** What they cost so far, in cents of a US dollar. */
  cents: number
  /** The most emails past the limits of the plan that a calendar month may have, both kinds together, as a person set it under Billing in the dashboard. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` means that no ceiling is set. It holds while the workspace pays for a plan, and is kept when a plan ends. */
  limit: number | null
}
type SuppressionsCreateOutput = {
  object: 'suppression'
  /** The id of the entry. */
  id: string
  /** The address that is not sent to. */
  email: string
  /** Why it is on the list: `bounce`, `complaint` or `manual` when you put it there. */
  reason: 'bounce' | 'complaint' | 'manual'
  /** More about the reason, or `null`. */
  detail: string | null
  /** Whether the entry can be removed. One that complained cannot, unless the service a server of your own sends through allows it. */
  removable: boolean
  /** When the address was put on the list. */
  createdAt: string
}
type EventsCreateOutput = {
  object: 'event'
  /** The id of the event. */
  id: string
  /** The name of the event, such as `order.paid`. */
  name: string
  /** The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data. */
  schema: {
      [key: string]: 'string' | 'number' | 'boolean' | 'date'
    } | null
  /** How many times it has been sent. */
  received: number
  /** When it was last sent, or `null`. */
  lastReceivedAt: string | null
  /** When the event was first defined or sent. */
  createdAt: string
}
type DomainsCreateOutputRecords = {
  /** The id of the record. */
  id: string
  /** The type of DNS record: `MX`, `TXT` or `CNAME`. */
  type: 'MX' | 'TXT' | 'CNAME'
  /** The name to publish the record under. */
  host: string
  /** What the record has to hold. */
  value: string
  /** The priority of an `MX` record, and `null` for the other types. */
  priority: number | null
  /** How long resolvers may keep the record, as your DNS provider writes it. */
  ttl: string
  /** Whether the record was found: `pending`, `verified` or `failed`. */
  status: 'pending' | 'verified' | 'failed'
}
type EventsSendOutput = {
  object: 'event_receipt'
  /** The id of this one event that was sent. */
  id: string
  /** The name of the event. */
  name: string
  /** The address of the person it was about. */
  email: string
  /** The id of their contact, or `null`. */
  contactId: string | null
  /** The data that came with it. */
  data: {
      [key: string]: unknown
    }
  /** How many runs it started. */
  started: number
  /** How many waiting runs it let go on. */
  resumed: number
  /** How many runs it ended. */
  exited: number
  /** When it was received. */
  createdAt: string
}
type EventsListInput = {
  /** Text to search for. Only items that contain it are returned. */
  q?: string
  /** How many items to return, from 1 to 100. Without it you get 25. */
  limit?: number
  /** How many items to skip. Use it with `limit` to read the next page. */
  offset?: number
  /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
  after?: string
  /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
  before?: string
}
type EmailsSendInputAttachments = {
  /** The name of the file as the recipient sees it. */
  filename: string
  /** The file, encoded as Base64. Give this or `path`, not both. */
  content?: string
  /** An `https://` address to fetch the file from. Give this or `content`, not both. */
  path?: string
  /** The media type of the file, such as `application/pdf`. Without it the type is taken from the name. */
  contentType?: string
  /** Shows the file in place inside the HTML, which names it as `cid:` and this id, as `<img src="cid:logo">` does for `logo`. Letters, digits and `. _ - + = $ @`, 128 at most, and one of its own for each file of the email. */
  contentId?: string
}
type InboxesCreateOutputAgent = {
  /** What the agent was told about handling the mail of this inbox, or `null`. */
  instructions: string | null
  /** How its drafts sound, or `null` when that is left to it. */
  tone: 'concise_professional' | 'concise_casual' | 'expanded_professional' | 'expanded_casual' | null
  /** What it may do. It works once it has instructions and at least one action. */
  actions: Array<'draft_reply' | 'forward_thread' | 'add_labels' | 'assign_thread' | 'mark_as_spam' | 'archive' | 'move_to_trash'>
  /** When it goes on, once it has looked at all the emails it may in a day for this workspace. `null` while it can work. */
  pausedUntil: string | null
}
type WorkspaceGetOutputUnsubscribePage = {
  /** The heading of the page a reader sees once they are unsubscribed. */
  title: string
  /** The sentence under the heading. Empty for none. */
  message: string
  /** The words on the button that subscribes the reader again, under the heading. Empty for no button. */
  button: string
  /** The colour of the buttons and of the reason a reader picks, as a hex colour such as `#111111`. */
  accent: string
  /** Whether the page asks why the reader unsubscribed. Their answer is kept on the contact as `unsubscribeReason`. */
  askReason: boolean
  /** Whether every page behind the link shows the picture and the name of the workspace at the top. */
  showLogo: boolean
}
type ThreadsGetOutputOpenDraftsAttachments = {
  /** The id of the file. */
  id: string
  /** The name of the file. */
  filename: string
  /** Its media type, or `null` when it is not known. */
  mimeType: string | null
  /** Its size in bytes, or `null`. */
  size: number | null
  /** The id the HTML names it by as `cid:`, or `null` when it is not shown in place. */
  contentId: string | null
  /** A link that answers the file with no key, for an hour. `null` when it is not kept. */
  downloadUrl: string | null
  /** A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise. */
  inlineUrl: string | null
  /** Why a file that arrived is not kept, in words, such as a virus. `null` otherwise. */
  reason: string | null
}
type AutomationsTestOutputSteps = {
  /** The id of the step. */
  id: string
  /** What the step does. */
  kind: 'send_email' | 'delay' | 'wait_until' | 'wait_for_event' | 'condition' | 'branch' | 'split' | 'update_contact' | 'delete_contact' | 'add_to_audience' | 'remove_from_audience' | 'webhook' | 'send_event' | 'ask_ai' | 'loop' | 'exit'
  /** The name of the step. */
  name: string
  /** What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`. */
  outcome: 'sent' | 'done' | 'waiting' | 'waited' | 'yes' | 'no' | 'skipped' | 'failed'
  /** More about it, such as why it failed. Often empty. */
  detail: string
  /** The id of the email it sent, or `null`. */
  emailId: string | null
  /** When it happened. */
  at: string
}
type AutomationsCreateInputSettingsFrequencyCap = {
  /** How many emails a person may get in the stretch of time, from 1 to 50. */
  emails: number
  /** How long the stretch of time is, in `unit`s, up to 365 days. */
  within: number
  /** The unit of `within`: `minutes`, `hours`, `days` or `weeks`. */
  unit: 'minutes' | 'hours' | 'days' | 'weeks'
  /** Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included. */
  scope: 'automation' | 'workspace' | 'all'
  /** What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again. */
  action: 'skip' | 'wait'
}
type AutomationsCreateOutputStepStats = {
  /** The id of the step. */
  id: string
  /** How many runs got to this step. */
  entered: number
  /** How many runs are waiting at this step now. */
  here: number
  /** How many runs went past it. */
  done: number
  /** How many runs failed on it. */
  failed: number
  /** How many runs skipped it. */
  skipped: number
  /** How many emails it sent. */
  sent: number
  /** How many of those were delivered. */
  delivered: number
  /** How many were opened. */
  opened: number
  /** How many had a link clicked. */
  clicked: number
  /** How many bounced. */
  bounced: number
  /** How many were marked as spam. */
  complained: number
  /** How many runs took its `yes` path. */
  yes: number
  /** How many runs took its `no` path. */
  no: number
}
type ApiKeysEnrollOutput = {
  object: 'api_key'
  /** The id of the key. */
  id: string
  /** The name you gave the key. */
  name: string
  /** What the key may do: `full` for everything, `sending` for sending email and nothing else. */
  access: 'full' | 'sending'
  /** `live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody. */
  mode: 'live' | 'test'
  /** The prefix and the last four characters of the key. */
  preview: string
  /** The id of the one domain a sending key may send from, or `null` when it may send from any. */
  domainId: string | null
  /** The name of that domain, or `null`. */
  domain: string | null
  /** When the key last made a request, or `null` if it never has. */
  lastUsedAt: string | null
  /** When the key was made. */
  createdAt: string
}
type BroadcastsRemoveOutput = {
  /** What kind of thing was removed. */
  object: 'list' | 'email' | 'broadcast' | 'audience' | 'template' | 'template_version' | 'automation_version' | 'template_starter' | 'automation' | 'metrics' | 'domain' | 'api_key' | 'webhook' | 'log' | 'workspace' | 'member' | 'method' | 'account' | 'inbound_email' | 'webhook_delivery' | 'contact' | 'plan' | 'plan_change' | 'checkout' | 'invoice' | 'ask_answer' | 'suppression' | 'chat' | 'automation_run' | 'event' | 'event_receipt' | 'import' | 'import_inventory' | 'topic' | 'contact_property' | 'image' | 'server' | 'statistics' | 'attachment' | 'dns_connection' | 'dns_connection_start' | 'domain_dns' | 'domain_publish' | 'inbox' | 'inbox_label' | 'thread' | 'thread_email' | 'note' | 'draft' | 'draft_text'
  /** The id of what was removed. */
  id: string
  /** Always `true`: it is gone for good. */
  deleted: true
}
type MembersInviteOutput = {
  object: 'member'
  /** The id of the member. */
  id: string
  /** The name of the person. */
  name: string
  /** The address of the person. */
  email: string
  /** What the member may do: `owner`, `admin`, `member` or `viewer`. */
  role: 'owner' | 'admin' | 'member' | 'viewer'
  /** `invited` until the person signs in within 7 days of the invitation, `active` after that. */
  status: 'active' | 'invited'
  /** The name of who invited them. */
  invitedBy: string
  /** When the invitation was sent, or `null` for the person who made the workspace. */
  invitedAt: string | null
  /** When the member last used the workspace, or `null`. */
  lastActiveAt: string | null
  /** A link that lets an invited person choose a password and join without an emailed code, or `null`. Only the owner of a server a team hosts itself is given it, signed in, while the invitation is waiting. */
  invitationUrl: string | null
  /** When the member was added. */
  createdAt: string
}
type TopicsCreateOutput = {
  object: 'topic'
  /** The id of the topic. */
  id: string
  /** The name of the topic, as readers see it. */
  name: string
  /** What the topic is about, as readers see it. Empty when not set. */
  description: string
  /** What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not. */
  defaultSubscription: 'opt_in' | 'opt_out'
  /** `public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do. */
  visibility: 'public' | 'private'
  /** What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact. */
  subscription: 'opt_in' | 'opt_out' | null
  /** When the topic was made. */
  createdAt: string
  /** When the topic last changed. */
  updatedAt: string
}
type BroadcastsCreateInputDesignFonts = {
  /** The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`. */
  family: string
  /** The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has. */
  fallback: string
  /** The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable. */
  url: string
  /** The format of the file: `woff2`, `woff`, `truetype` or `opentype`. */
  format: 'woff2' | 'woff' | 'truetype' | 'opentype'
  /** The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400. */
  weight?: number | string
  /** The style this file holds: `normal` or `italic`. Without it, `normal`. */
  style?: 'normal' | 'italic'
}
type InboundListOutputDataFiles = {
  /** The id of the file. */
  id: string
  /** The name of the file. */
  filename: string
  /** The media type of the file, as the message named it. */
  mimeType: string
  /** The size of the file in bytes. */
  size: number
  /** Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted. */
  state: 'pending' | 'stored' | 'too_large' | 'not_kept' | 'removed'
  /** Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`. */
  reason: string | null
  /** The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise. */
  contentId: string | null
  /** How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing. */
  disposition: 'inline' | 'attachment' | null
}
type LogsListOutputData = {
  object: 'log'
  /** The id of the log entry. */
  id: string
  /** The HTTP verb of the request. */
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** The path that was asked for. */
  path: string
  /** The HTTP status of the answer. */
  status: number
  /** `success` for a 2xx answer, `client_error` for 4xx, `server_error` for 5xx. */
  outcome: 'success' | 'client_error' | 'server_error'
  /** How long the request took, in milliseconds. */
  durationMs: number
  /** The id of the API key that made it, or `null`. */
  keyId: string | null
  /** `test` when a test key made the request, otherwise `live`. */
  mode: 'live' | 'test'
  /** What the client called itself. */
  userAgent: string
  /** The id the answer carried in its request id header. Empty on an older entry. */
  requestId: string
  /** Why the request failed, or `null` when it did not. */
  error: {
      /** The kind of error, as in the answer. */
      type: string
      /** The code of the error, as in the answer. */
      code: string
      /** What the answer said was wrong. */
      message: string
    } | null
  /** What a request that changed something made or changed, or `null`. */
  resource: {
      /** The kind of thing, such as `email` or `domain`. */
      object: string
      /** Its id. */
      id: string
    } | null
  /** The tool an MCP request called, such as `emails_send`, or `null`. */
  tool: string | null
  /** When the request was made. */
  createdAt: string
}
type AudiencesJoinOutput = {
  object: 'contact'
  /** The id of the contact. */
  id: string
  /** The address of the contact. A workspace holds an address once. */
  email: string
  /** The first name of the contact. Empty when it is not known. */
  firstName: string
  /** The last name of the contact. Empty when it is not known. */
  lastName: string
  /** `subscribed` while the contact gets broadcasts, `unsubscribed` after they leave. */
  status: 'subscribed' | 'unsubscribed'
  /** When the contact unsubscribed, or `null`. */
  unsubscribedAt: string | null
  /** Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it. */
  unsubscribeReason: 'too_many_emails' | 'not_for_me' | 'never_signed_up' | 'other' | null
  /** Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them. */
  properties: {
      [key: string]: string | number | boolean
    }
  /** The ids of the audiences the contact is in. */
  audienceIds: string[]
  /** What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default. */
  topics: {
      [key: string]: 'opt_in' | 'opt_out'
    }
  /** When the contact was added. */
  createdAt: string
  /** When the contact last changed. */
  updatedAt: string
}
type WebhooksTestOutput = {
  object: 'webhook_delivery'
  /** The id of the delivery. */
  id: string
  /** The id of the webhook it was for. */
  webhookId: string
  /** The event that was posted. */
  type: 'email.sent' | 'email.delivered' | 'email.delayed' | 'email.bounced' | 'email.opened' | 'email.clicked' | 'email.complained' | 'email.failed' | 'email.received' | 'email.scheduled' | 'email.canceled' | 'automation.entered' | 'automation.finished' | 'automation.step' | 'contact.created' | 'contact.updated' | 'contact.deleted' | 'contact.topics.updated' | 'topic.created' | 'topic.updated' | 'topic.deleted' | 'domain.created' | 'domain.updated' | 'domain.deleted' | 'suppression.added' | 'suppression.removed' | 'inbox.created' | 'inbox.updated' | 'inbox.deleted' | 'inbox.thread.created' | 'inbox.thread.folder.updated' | 'inbox.thread.labels.updated' | 'inbox.thread.assigned' | 'inbox.thread.unassigned' | 'inbox.email.received' | 'inbox.email.sent' | 'inbox.draft.created' | 'inbox.draft.updated' | 'inbox.draft.deleted' | 'inbox.draft.sent'
  /** `pending` while it is still being tried, `delivered` once your address answered 2xx, `failed` after the last try. */
  state: 'pending' | 'delivered' | 'failed'
  /** The HTTP status of the last answer, or 0 when there was none. */
  status: number
  /** How many times it has been tried. */
  attempts: number
  /** What went wrong on the last try. Empty when nothing did. */
  error: string
  /** When it is tried again, or `null`. */
  nextAttemptAt: string | null
  /** When the event happened. */
  createdAt: string
}
type WebhooksListOutputData = {
  object: 'webhook'
  /** The id of the webhook. */
  id: string
  /** The address events are posted to. */
  url: string
  /** The events it is told about. */
  events: Array<'email.sent' | 'email.delivered' | 'email.delayed' | 'email.bounced' | 'email.opened' | 'email.clicked' | 'email.complained' | 'email.failed' | 'email.received' | 'email.scheduled' | 'email.canceled' | 'automation.entered' | 'automation.finished' | 'automation.step' | 'contact.created' | 'contact.updated' | 'contact.deleted' | 'contact.topics.updated' | 'topic.created' | 'topic.updated' | 'topic.deleted' | 'domain.created' | 'domain.updated' | 'domain.deleted' | 'suppression.added' | 'suppression.removed' | 'inbox.created' | 'inbox.updated' | 'inbox.deleted' | 'inbox.thread.created' | 'inbox.thread.folder.updated' | 'inbox.thread.labels.updated' | 'inbox.thread.assigned' | 'inbox.thread.unassigned' | 'inbox.email.received' | 'inbox.email.sent' | 'inbox.draft.created' | 'inbox.draft.updated' | 'inbox.draft.deleted' | 'inbox.draft.sent'>
  /** `enabled` while events are posted to it, `disabled` when it is switched off. */
  status: 'enabled' | 'disabled'
  /** How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects. */
  format: 'native' | 'resend'
  /** When an event was last posted to it, or `null`. */
  lastDeliveryAt: string | null
  /** The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post. */
  lastStatus: number | null
  /** When the webhook was added. */
  createdAt: string
}
type InboundAttachmentsOutputData = {
  object: 'attachment'
  /** The id of the file. */
  id: string
  /** The name of the file. */
  filename: string
  /** The media type of the file, as the message named it. */
  mimeType: string
  /** The size of the file in bytes. */
  size: number
  /** Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted. */
  state: 'pending' | 'stored' | 'too_large' | 'not_kept' | 'removed'
  /** Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`. */
  reason: string | null
  /** The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise. */
  contentId: string | null
  /** How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing. */
  disposition: 'inline' | 'attachment' | null
  /** A link that answers the file itself, as a download. It needs no key, so it can be handed on. `null` unless the file is `stored`. */
  downloadUrl: string | null
  /** A link that answers the file as an image to show in place, where the HTML names it by `cid:`. Only for a stored PNG, JPEG, GIF or WebP file, and `null` otherwise. */
  inlineUrl: string | null
  /** When `downloadUrl` and `inlineUrl` stop working. `null` when there is no link. */
  expiresAt: string | null
}
type ImagesAddOutput = {
  object: 'image'
  /** The id of the image or font. */
  id: string
  /** What the file is: `image`, or `font` for a font an email loads. Once the file is copied it is what the file turned out to be; until then it comes from where the address was found, or from the end of the address. */
  kind: 'image' | 'font'
  /** The address the file is served at. Emails link it in place of `source` when the file was copied, and it is the address to write in an email when it was uploaded. `null` until the file is `ready`. */
  url: string | null
  /** Where the file came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded. */
  source: string
  /** How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file. */
  origin: 'address' | 'upload'
  /** `pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once. */
  status: 'pending' | 'ready' | 'failed'
  /** The media type of the file: `image/png`, `image/jpeg`, `image/gif` or `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf` for a font. `null` until it is `ready`. */
  type: 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp' | 'font/woff2' | 'font/woff' | 'font/ttf' | 'font/otf' | null
  /** The size of the file in bytes, or `null` until it is `ready`. */
  size: number | null
  /** Why the last try to copy it did not work, in words, or `null`. */
  reason: string | null
  /** When the file was first seen. */
  createdAt: string
  /** When it was last copied or tried. */
  updatedAt: string
}
type AutomationsCreateInputTriggerConditionsConditions = {
  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
  field?: string
  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
  value?: string | number | boolean
  /** For `email`: the id of the step that sent it. */
  step?: string
  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
  event?: string
  /** For `event`: how many days back to look. Without it, since the run started. */
  withinDays?: number
  /** For `audience`: the id of the audience. */
  audienceId?: string
  /** `true` turns the test around. */
  not?: boolean
}
type WorkspaceGetOutputPlan = {
  /** The id of the plan: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan and can do nothing. */
  id: string
  /** The name of the plan. */
  name: string
  /** When the counts of the current month start again. */
  renewsAt: string
  /** How the plan is paid: by the `month` or by the `year`. `null` when nobody pays for it. */
  interval: 'month' | 'year' | null
  /** Until when the plan is paid for, or `null`. */
  paidUntil: string | null
  /** When the plan ends, once it is cancelled. `null` while it renews by itself. */
  endsAt: string | null
  /** The plan the workspace moves to when the paid period ends, after somebody chose a smaller one. `null` when no move is planned. */
  next: {
      /** The id of the plan it moves to. */
      id: string
      /** The name of that plan. */
      name: string
      /** How that plan is paid: by the `month` or by the `year`. */
      interval: 'month' | 'year'
      /** When that plan starts. */
      startsAt: string
    } | null
  /** The paid plan that is on hold, because a payment did not go through or the subscription is paused. It comes back once that is settled. `null` when nothing is on hold. */
  onHold: {
      /** The id of the plan on hold. */
      id: string
      /** The name of that plan. */
      name: string
    } | null
  /** Whether an invoice for emails past the limit is unpaid. Until it is paid, sending stops at the limit and no plan can be bought. */
  owes: boolean
  /** What every 1,000 emails past the limit cost now, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it. Where a ceiling is set, `extra.limit` says how many such emails a month may have. */
  extraEmailCents: number | null
  /** Whether sending stops when the emails of the month are used up. When it does not, `extraEmailCents` says what the emails past the limit cost, and sending still stops once the month has as many of them as `extra.limit` allows, where a ceiling is set. */
  stopsAtLimit: boolean
}
type BroadcastsEditInputOperationsSet = {
  /** Where the block sits across its line: `left`, `center` or `right`. */
  align?: 'left' | 'center' | 'right' | null
  /** Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`. */
  className?: string | null
  /** The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere. */
  only?: 'desktop' | 'phone' | null
  /** The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters. */
  text?: string | null
  /** Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`. */
  href?: string | null
  /** Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`. */
  target?: '_blank' | '_self' | null
  /** The address of the picture of an `Img`: a full address, or one variable as the whole value. */
  src?: string | null
  /** What the picture of an `Img` shows, in words, for someone who cannot see it. */
  alt?: string | null
  /** The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`. */
  width?: string | number | null
  /** The height of an `Img`: a number of pixels, or a length. */
  height?: string | number | null
  /** Where the content of a `Column` sits: `top`, `middle` or `bottom`. */
  valign?: 'top' | 'middle' | 'bottom' | null
  /** The level of a `Heading`, from `h1` to `h6`. Without it, `h1`. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | null
  /** The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text. */
  language?: string | null
  /** The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`. */
  theme?: string | null
  /** Whether a `CodeBlock` numbers its lines. */
  lineNumbers?: boolean | null
  /** `true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it. */
  stack?: boolean | null
}
type BroadcastsCreateOutputDesignBody = {
  /** What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is. */
  kind: 'Section' | 'Row' | 'Column' | 'Container' | 'Text' | 'Heading' | 'Button' | 'Link' | 'Img' | 'Hr' | 'Markdown' | 'CodeBlock' | 'CodeInline' | 'Html'
  /** The id of the block. No other block of the design has it. */
  id: string
  /** CSS for the block, by property name, such as `{ "fontSize": "16px", "color": "#111111" }`. Only properties that work in mail are taken. */
  style?: {
      [key: string]: string | number
    }
  /** Where the block sits across its line: `left`, `center` or `right`. */
  align?: 'left' | 'center' | 'right'
  /** Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`. */
  className?: string
  /** The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere. */
  only?: 'desktop' | 'phone'
  /** CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ "fontSize": "14px", "padding": "12px" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height. */
  phone?: {
      [key: string]: string | number
    }
  /** Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ "color": "#f4f4f5" }`. It takes: color, backgroundColor, borderColor. */
  dark?: {
      [key: string]: string | number
    }
  /** The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters. */
  text?: string
  /** The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only. */
  children?: unknown[]
  /** Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`. */
  href?: string
  /** Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`. */
  target?: '_blank' | '_self'
  /** The address of the picture of an `Img`: a full address, or one variable as the whole value. */
  src?: string
  /** What the picture of an `Img` shows, in words, for someone who cannot see it. */
  alt?: string
  /** The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`. */
  width?: string | number
  /** The height of an `Img`: a number of pixels, or a length. */
  height?: string | number
  /** Where the content of a `Column` sits: `top`, `middle` or `bottom`. */
  valign?: 'top' | 'middle' | 'bottom'
  /** The level of a `Heading`, from `h1` to `h6`. Without it, `h1`. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  /** The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text. */
  language?: string
  /** The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`. */
  theme?: string
  /** Whether a `CodeBlock` numbers its lines. */
  lineNumbers?: boolean
  /** `true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it. */
  stack?: boolean
}
type BroadcastsCreateInputDesignBody = {
  /** What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is. */
  kind: 'Section' | 'Row' | 'Column' | 'Container' | 'Text' | 'Heading' | 'Button' | 'Link' | 'Img' | 'Hr' | 'Markdown' | 'CodeBlock' | 'CodeInline' | 'Html'
  /** A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one. */
  id?: string
  /** CSS for the block, by property name, such as `{ "fontSize": "16px", "color": "#111111" }`. Only properties that work in mail are taken. */
  style?: {
      [key: string]: string | number
    }
  /** Where the block sits across its line: `left`, `center` or `right`. */
  align?: 'left' | 'center' | 'right'
  /** Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`. */
  className?: string
  /** The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere. */
  only?: 'desktop' | 'phone'
  /** CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ "fontSize": "14px", "padding": "12px" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height. */
  phone?: {
      [key: string]: string | number
    }
  /** Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ "color": "#f4f4f5" }`. It takes: color, backgroundColor, borderColor. */
  dark?: {
      [key: string]: string | number
    }
  /** The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters. */
  text?: string
  /** The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only. */
  children?: unknown[]
  /** Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`. */
  href?: string
  /** Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`. */
  target?: '_blank' | '_self'
  /** The address of the picture of an `Img`: a full address, or one variable as the whole value. */
  src?: string
  /** What the picture of an `Img` shows, in words, for someone who cannot see it. */
  alt?: string
  /** The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`. */
  width?: string | number
  /** The height of an `Img`: a number of pixels, or a length. */
  height?: string | number
  /** Where the content of a `Column` sits: `top`, `middle` or `bottom`. */
  valign?: 'top' | 'middle' | 'bottom'
  /** The level of a `Heading`, from `h1` to `h6`. Without it, `h1`. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  /** The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text. */
  language?: string
  /** The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`. */
  theme?: string
  /** Whether a `CodeBlock` numbers its lines. */
  lineNumbers?: boolean
  /** `true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it. */
  stack?: boolean
}

export interface OpenSendInputs {
  emails: {
    /**
     * Send email. Sends one email to up to fifty addresses, from an address on a verified domain of the workspace. Each address counts as one email of the month. Past the limit a paid plan charges for each, and any other refuses with `email_limit`. It takes cc, bcc, a reply address, headers, tags, attachments, a published template with its variables and a time to send at. With a topic it goes only to the addresses that get that topic, and is kept as `failed` when none does. With a time to send at as well, the topic is checked again then, and the email goes out up to a minute later. With an idempotency key (the field, or the Idempotency-Key header) a repeat within a day answers with the first email. Sent with a test key, or to test addresses only, the email belongs to the sandbox: its `mode` is `test`, it reaches nobody and what happens to it is simulated. With a live key, test addresses and real ones in one email are refused with `sandbox_mixed`.
     *
     * Calls `POST /v1/emails`.
     * @see https://opensend.sh/docs/sdk/emails/send
     * @see https://opensend.sh/docs/api/emails/send
     */
    send: {
      /** The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one. */
      from?: string
      /** Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50 addresses at most together. A test address, such as `delivered@opensend.test` or `bounced@opensend.test`, reaches nobody and ends the way its name says. */
      to: string | string[]
      /** Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together. */
      cc?: string | string[]
      /** Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together. */
      bcc?: string | string[]
      /** The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace. */
      replyTo?: string
      /** The subject line. Needed unless a template gives one. */
      subject?: string
      /** The message as HTML. It is ignored with a template, whose HTML is sent in its place. */
      html?: string
      /** The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template. */
      text?: string
      /** Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers. */
      headers?: {
          [key: string]: string
        }
      /** Labels of your own for the email, by name, such as `{ "campaign": "welcome" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks. */
      tags?: {
          [key: string]: string
        }
      /** A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none. */
      template?: {
          /** The id or the alias of a published template. */
          id: string
          /** A value for each `{{NAME}}` in the template, by name. A variable with a default in the template can be left out. */
          variables?: {
              [key: string]: string | number
            }
        }
      /** The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes. */
      topicId?: string
      /** Files to attach. Up to 10, and 10 MB together. A file with a `contentId` is shown in place where the HTML names it. */
      attachments?: EmailsSendInputAttachments[]
      /** When to send it, as an ISO 8601 time with an offset, such as `2026-12-01T09:00:00Z`. Up to 30 days ahead. Without it the email is sent now. With `topicId` it goes out up to a minute after that time, to the addresses that still get the topic then. */
      scheduledAt?: string
      /** A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same. */
      idempotencyKey?: string
    }
    /**
     * Send emails in a batch. Sends up to a hundred emails in one request. Every email is checked first and one that is refused refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the refused one is listed with its reason. Either way, a malformed field in any email refuses the whole batch, and so does a plan that stops at its limit and has no room for all of it, with `email_limit`. After that each email is accepted or refused by itself, and the answer says which. An email on a topic that none of its addresses gets refuses nothing: it is kept as `failed`, with the code `topic_opted_out` in its entry.
     *
     * Calls `POST /v1/emails/batch`.
     * @see https://opensend.sh/docs/sdk/emails/batch
     * @see https://opensend.sh/docs/api/emails/batch
     */
    batch: {
      /** The emails to send, up to 100. Each takes the same fields as one email, without attachments or a schedule. */
      emails: Array<{
          /** The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one. */
          from?: string
          /** Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50 addresses at most together. A test address, such as `delivered@opensend.test` or `bounced@opensend.test`, reaches nobody and ends the way its name says. */
          to: string | string[]
          /** Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together. */
          cc?: string | string[]
          /** Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together. */
          bcc?: string | string[]
          /** The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace. */
          replyTo?: string
          /** The subject line. Needed unless a template gives one. */
          subject?: string
          /** The message as HTML. It is ignored with a template, whose HTML is sent in its place. */
          html?: string
          /** The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template. */
          text?: string
          /** Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers. */
          headers?: {
              [key: string]: string
            }
          /** Labels of your own for the email, by name, such as `{ "campaign": "welcome" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks. */
          tags?: {
              [key: string]: string
            }
          /** A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none. */
          template?: {
              /** The id or the alias of a published template. */
              id: string
              /** A value for each `{{NAME}}` in the template, by name. A variable with a default in the template can be left out. */
              variables?: {
                  [key: string]: string | number
                }
            }
          /** The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes. */
          topicId?: string
        }>
      /** What an email refused while the batch is checked does to the others: `strict` refuses the whole batch and sends nothing, `permissive` sends the rest and lists the refused one with its reason. Without it you get `strict`. A malformed field in any email refuses the whole batch either way. */
      validation?: 'strict' | 'permissive'
      /** A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same. */
      idempotencyKey?: string
    }
    /**
     * Reschedule email. Moves an email that is still scheduled to another time, at most 30 days ahead.
     *
     * Calls `PATCH /v1/emails/{id}`.
     * @see https://opensend.sh/docs/sdk/emails/update
     * @see https://opensend.sh/docs/api/emails/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** The new time to send it, as an ISO 8601 time with an offset. Up to 30 days ahead. */
      scheduledAt: string
    }
    /**
     * Cancel email. Cancels an email that is still scheduled, so it is never sent.
     *
     * Calls `POST /v1/emails/{id}/cancel`.
     * @see https://opensend.sh/docs/sdk/emails/cancel
     * @see https://opensend.sh/docs/api/emails/cancel
     */
    cancel: {
      /** The id of the item. */
      id: string
    }
    /**
     * Retrieve email. One email with its body and every event that has happened to it.
     *
     * Calls `GET /v1/emails/{id}`.
     * @see https://opensend.sh/docs/sdk/emails/get
     * @see https://opensend.sh/docs/api/emails/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List emails. The emails the workspace has sent, newest first, by status, time and search.
     *
     * Calls `GET /v1/emails`.
     * @see https://opensend.sh/docs/sdk/emails/list
     * @see https://opensend.sh/docs/api/emails/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** Only emails in this state. */
      status?: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled'
      /** Only real emails (`live`) or only emails of the sandbox (`test`). */
      mode?: 'live' | 'test'
    }
  }
  broadcasts: {
    /**
     * Create broadcast. Creates a draft broadcast for one audience, written as `html`, built from blocks with `design`, or begun from a ready-made template with `starter`. Nothing is sent until you send it.
     *
     * Calls `POST /v1/broadcasts`.
     * @see https://opensend.sh/docs/sdk/broadcasts/create
     * @see https://opensend.sh/docs/api/broadcasts/create
     */
    create: {
      /** A name to recognise the broadcast by. Recipients never see it. */
      name: string
      /** The id of the audience to send to. */
      audienceId: string
      /** The id of a topic. The broadcast then only reaches the contacts who get that topic, and its unsubscribe link takes a reader out of the topic and not out of everything. */
      topicId?: string | null
      /** The subject line. `{{first_name}}`, `{{last_name}}`, `{{email}}` and the keys of your contact properties are filled in for each contact. */
      subject?: string
      /** The sender, on a verified domain, such as `Acme <news@mail.example.com>`. */
      from?: string
      /** The address replies go to, when it is not the sender. Empty to leave it to the default of the workspace. */
      replyTo?: '' | string
      /** Whether to count the opens of its messages. Without it, yes. A broadcast follows its own switches, not those of its domain. */
      openTracking?: boolean
      /** Whether to count the clicks in its messages, which rewrites its links. Without it, yes. */
      clickTracking?: boolean
      /** The HTML of the message. The same variables as the subject, and `{{unsubscribe_url}}` for the unsubscribe link, which is added at the end when the HTML has none. Leave it out with `design`. */
      html?: string
      /** The plain text of the message, with the same variables. An unsubscribe link is added at its end when it has no `{{unsubscribe_url}}`. Leave it out with `design`. */
      text?: string
      /** The message as blocks, in place of `html` and `text`, which are then made from it. The same variables stand in the text of a block, and `{{unsubscribe_url}}` as the whole `href` of a link. `null` or nothing for a broadcast written as HTML. */
      design?: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateInputDesignBody[]
        } | null
      /** The id of a ready-made template to start from, such as `announcement`, in place of `design`, `html` and `text`. `templates.starters` lists them. The broadcast gets its blocks, and its subject when you give none. A broadcast holds no defaults, so the variables of the starter are written out: each becomes its default, or its label when it has none, and a link or a picture with no default gets an example address to replace. The names a broadcast fills for each contact stay variables: `first_name`, `last_name`, `email`, `unsubscribe_url` and the keys of your contact properties. */
      starter?: string
      /** The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only. */
      style?: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
    }
    /**
     * Update broadcast. Changes the name, audience, topic, subject, sender, reply address or message of a broadcast that has not started sending. A scheduled one keeps its time.
     *
     * Calls `PATCH /v1/broadcasts/{id}`.
     * @see https://opensend.sh/docs/sdk/broadcasts/update
     * @see https://opensend.sh/docs/api/broadcasts/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new name. */
      name?: string
      /** The id of another audience to send to. */
      audienceId?: string
      /** The id of another topic, or `null` to send on no topic. */
      topicId?: string | null
      /** A new subject line. */
      subject?: string
      /** A new sender, on a verified domain. */
      from?: string
      /** A new address for replies. Empty to leave it to the default of the workspace, or to the sender when there is none. */
      replyTo?: '' | string
      /** Whether to count the opens of its messages. */
      openTracking?: boolean
      /** Whether to count the clicks in its messages. */
      clickTracking?: boolean
      /** New HTML, or `null` to remove it. A broadcast built from blocks takes `design` in its place. */
      html?: string | null
      /** New plain text, or `null` to remove it. A broadcast built from blocks takes `design` in its place. */
      text?: string | null
      /** New blocks, as the whole design. The HTML and the plain text are made from them again. `null` turns the broadcast into one written as HTML, which keeps the HTML and the plain text it has unless they come with it. */
      design?: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateInputDesignBody[]
        } | null
    }
    /**
     * Edit broadcast design. Changes single blocks of a broadcast built from blocks, in place of sending its whole design, while it is a draft or scheduled: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. It takes the operations `templates.edit` takes. They run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again, and the audience, the recipients and the schedule stay as they are.
     *
     * Calls `POST /v1/broadcasts/{id}/edit`.
     * @see https://opensend.sh/docs/sdk/broadcasts/edit
     * @see https://opensend.sh/docs/api/broadcasts/edit
     */
    edit: {
      /** The id of the item. */
      id: string
      /** What to change, in order: 1 to 50 operations. Each one works on the design the one before it left, and the design has to hold after each. When one is refused, nothing is saved. */
      operations: Array<{
          /** What to do: `insert` adds a block, `update` changes one, `move` puts one somewhere else, `remove` takes one out with everything inside it, `duplicate` copies one right after itself with new ids, and `page` changes the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. */
          op: 'insert' | 'update' | 'move' | 'remove' | 'duplicate' | 'page'
          /** For `update`, `move`, `remove` and `duplicate`: the id of the block. */
          id?: string
          /** For `insert`: the block to add, shaped like a block of the `body` of a design, with `children` when it holds other blocks. Without an `id` it gets one. */
          block?: BroadcastsCreateInputDesignBody
          /** For `insert` and `move`: the id of the block that takes it, which is a `Section`, a `Row`, a `Column` or a `Container`. Leave it out, or give `null`, for the top level of the message. */
          parent?: string | null
          /** For `insert` and `move`: where the block ends up among the blocks of its parent, counted from 0. Leave it out for the end. */
          index?: number
          /** For `update`: the fields of the block to change, by name. A field set to `null` is taken off the block. `kind`, `id` and `children` cannot be changed, and `style`, `phone` and `dark` have fields of their own in the operation. */
          set?: BroadcastsEditInputOperationsSet
          /** For `update` and `page`: CSS to merge into the style of the block or of the whole message, by property name. A property set to `null` is taken out. */
          style?: {
              [key: string]: string | number | null
            }
          /** For `page`: the line a mail app shows beside the subject before the message is opened. `null` takes it out. */
          preview?: string | null
          /** For `page`: the fonts of the message as the whole list, each shaped like a font of a design. `null` takes them all out. */
          fonts?: BroadcastsCreateInputDesignFonts[] | null
          /** For `update`: CSS to merge into the phone style of the block, by property name. A property set to `null` is taken out. */
          phone?: {
              [key: string]: string | number | null
            }
          /** For `update` and `page`: colours to merge into the dark mode colours of the block or of the whole message, by property name. A property set to `null` is taken out. */
          dark?: {
              [key: string]: string | number | null
            }
          /** For `page`: the CSS of the whole message, as the whole text. `null` takes it out. */
          css?: string | null
        }>
    }
    /**
     * Send broadcast. Sends a broadcast now, or at `scheduledAt`, to everyone subscribed to its audience. It is refused without a subject or a message, with a sender not on a verified domain, when nobody is subscribed, or when the plan stops at its limit and has too few emails left this month. A paid plan charges for the ones past it. Sending a scheduled one again replaces its time, and deleting a broadcast is the only way to stop it.
     *
     * Calls `POST /v1/broadcasts/{id}/send`.
     * @see https://opensend.sh/docs/sdk/broadcasts/send
     * @see https://opensend.sh/docs/api/broadcasts/send
     */
    send: {
      /** The id of the item. */
      id: string
      /** When to start sending, as an ISO 8601 time in UTC that ends in `Z`, such as `2026-12-01T09:00:00Z`. Without it the broadcast starts now. */
      scheduledAt?: string
    }
    /**
     * Send test of broadcast. Sends the broadcast as it is saved now to the addresses you give, with "[Test]" before the subject, and leaves the broadcast as it is. It needs a sender, a subject and a message, and it is a real email that counts as one. Only `{{first_name}}`, `{{last_name}}`, `{{email}}` and `{{unsubscribe_url}}` are filled in, and the names and the link are empty unless the first address is a contact of the audience and the key may read contacts, which one with sending access may not. A test key may send it to test addresses only, and the email is then simulated.
     *
     * Calls `POST /v1/broadcasts/{id}/test`.
     * @see https://opensend.sh/docs/sdk/broadcasts/test
     * @see https://opensend.sh/docs/api/broadcasts/test
     */
    test: {
      /** The id of the item. */
      id: string
      /** Who gets the test: one address, or up to 50. */
      to: string | string[]
    }
    /**
     * Duplicate broadcast. Copies a broadcast into a new draft: its audience, topic, sender, reply address, subject and message. It works on one that was already sent, and the copy is not scheduled.
     *
     * Calls `POST /v1/broadcasts/{id}/duplicate`.
     * @see https://opensend.sh/docs/sdk/broadcasts/duplicate
     * @see https://opensend.sh/docs/api/broadcasts/duplicate
     */
    duplicate: {
      /** The id of the item. */
      id: string
      /** A name for the copy. Without it the name gets "(copy)" added. */
      name?: string
    }
    /**
     * Retrieve broadcast. One broadcast with its audience, its schedule and how many it reached.
     *
     * Calls `GET /v1/broadcasts/{id}`.
     * @see https://opensend.sh/docs/sdk/broadcasts/get
     * @see https://opensend.sh/docs/api/broadcasts/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List broadcasts. The broadcasts of the workspace, newest first, by status and audience.
     *
     * Calls `GET /v1/broadcasts`.
     * @see https://opensend.sh/docs/sdk/broadcasts/list
     * @see https://opensend.sh/docs/api/broadcasts/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only broadcasts in this state: `draft`, `scheduled`, `sending` or `sent`. */
      status?: 'draft' | 'scheduled' | 'sent' | 'sending'
      /** Only broadcasts for this audience. */
      audienceId?: string
    }
    /**
     * Delete broadcast. Deletes a broadcast. A scheduled one is never sent, and one that is sending stops. The emails it already sent are kept.
     *
     * Calls `DELETE /v1/broadcasts/{id}`.
     * @see https://opensend.sh/docs/sdk/broadcasts/remove
     * @see https://opensend.sh/docs/api/broadcasts/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  audiences: {
    /**
     * Create audience. Creates an empty audience that contacts can join and broadcasts can be sent to.
     *
     * Calls `POST /v1/audiences`.
     * @see https://opensend.sh/docs/sdk/audiences/create
     * @see https://opensend.sh/docs/api/audiences/create
     */
    create: {
      /** A name for the audience, such as `Newsletter`. */
      name: string
    }
    /**
     * List audiences. The audiences of the workspace with how many contacts each holds.
     *
     * Calls `GET /v1/audiences`.
     * @see https://opensend.sh/docs/sdk/audiences/list
     * @see https://opensend.sh/docs/api/audiences/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** Only the audiences this contact is in, by the id of the contact or their address. They come in the order the contact joined them. */
      contact?: string
    }
    /**
     * Retrieve audience. One audience with how many contacts it holds.
     *
     * Calls `GET /v1/audiences/{id}`.
     * @see https://opensend.sh/docs/sdk/audiences/get
     * @see https://opensend.sh/docs/api/audiences/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * Rename audience. Gives an audience another name. Its contacts and its broadcasts stay as they are.
     *
     * Calls `PATCH /v1/audiences/{id}`.
     * @see https://opensend.sh/docs/sdk/audiences/update
     * @see https://opensend.sh/docs/api/audiences/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** The new name of the audience. */
      name: string
    }
    /**
     * Delete audience. Deletes an audience. Its contacts stay in the workspace and in their other audiences.
     *
     * Calls `DELETE /v1/audiences/{id}`.
     * @see https://opensend.sh/docs/sdk/audiences/remove
     * @see https://opensend.sh/docs/api/audiences/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
    /**
     * Add contact to audience. Puts a contact of the workspace into an audience. A contact can be in 50 audiences at most, and one that is already in it stays as it is.
     *
     * Calls `POST /v1/audiences/{id}/contacts/{contact}`.
     * @see https://opensend.sh/docs/sdk/audiences/join
     * @see https://opensend.sh/docs/api/audiences/join
     */
    join: {
      /** The id of the audience. */
      id: string
      /** The id of the contact, or their address. */
      contact: string
    }
    /**
     * Remove contact from audience. Takes a contact out of one audience. The contact stays in the workspace and in their other audiences.
     *
     * Calls `DELETE /v1/audiences/{id}/contacts/{contact}`.
     * @see https://opensend.sh/docs/sdk/audiences/leave
     * @see https://opensend.sh/docs/api/audiences/leave
     */
    leave: {
      /** The id of the audience. */
      id: string
      /** The id of the contact, or their address. */
      contact: string
    }
  }
  templates: {
    /**
     * Create template. Creates a draft template: a subject and HTML, and when you want them a plain text version, a sender, a reply address and defaults for its variables. Give `design` to build it from blocks, or `starter` to begin with a ready-made one. Its alias is made from its name unless you give one, and a template whose alias is taken is refused with `alias_taken`.
     *
     * Calls `POST /v1/templates`.
     * @see https://opensend.sh/docs/sdk/templates/create
     * @see https://opensend.sh/docs/api/templates/create
     */
    create: {
      /** A name for the template. */
      name: string
      /** A short name of your own to send with. It is kept in lowercase letters, digits and hyphens, so `Order Confirmation` becomes `order-confirmation`. Without it one is made from the name. */
      alias?: string
      /** The subject line. `{{NAME}}` marks a variable. */
      subject?: string
      /** The HTML of the message. `{{NAME}}` marks a variable. Leave it out with `design`. */
      html?: string
      /** The message as blocks, in place of `html` and `text`, which are then made from it. `null` or nothing for a template written as HTML. */
      design?: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateInputDesignBody[]
        } | null
      /** The id of a ready-made template to start from, such as `welcome`, in place of `design`, `html` and `text`. `templates.starters` lists them. The template gets its blocks, and its subject and defaults when you give none. */
      starter?: string
      /** The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only. */
      style?: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
      /** The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks. */
      text?: string | null
      /** The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none. */
      from?: '' | string
      /** The address replies go to when the send names none. Empty to leave it to the default of the workspace. */
      replyTo?: '' | string
      /** A value for a variable, by name, used when a send gives none for it, such as `{ "PLAN": "Free" }`. It replaces the defaults saved before. */
      defaults?: {
          [key: string]: string
        }
    }
    /**
     * Get template. One template with its subject, HTML, plain text, sender and defaults.
     *
     * Calls `GET /v1/templates/{id}`.
     * @see https://opensend.sh/docs/sdk/templates/get
     * @see https://opensend.sh/docs/api/templates/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List templates. The templates of the workspace, newest first, by status and search.
     *
     * Calls `GET /v1/templates`.
     * @see https://opensend.sh/docs/sdk/templates/list
     * @see https://opensend.sh/docs/api/templates/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only templates in this state: `draft` or `published`. */
      status?: 'draft' | 'published'
    }
    /**
     * Update template. Changes a template: its name, alias, subject, HTML, plain text, design, sender, reply address or the defaults of its variables. What was published keeps being sent until the template is published again.
     *
     * Calls `PATCH /v1/templates/{id}`.
     * @see https://opensend.sh/docs/sdk/templates/update
     * @see https://opensend.sh/docs/api/templates/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new name. */
      name?: string
      /** A new alias, kept in lowercase letters, digits and hyphens. It has to be free. */
      alias?: string
      /** A new subject line. */
      subject?: string
      /** New HTML. A template built from blocks takes `design` in its place. */
      html?: string
      /** New blocks, as the whole design. The HTML and the plain text are made from them again. To change single blocks, send operations to `templates.edit` in its place. `null` turns the template into one written as HTML, which keeps the HTML it has unless `html` comes with it. */
      design?: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateInputDesignBody[]
        } | null
      /** The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks. */
      text?: string | null
      /** The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none. */
      from?: '' | string
      /** The address replies go to when the send names none. Empty to leave it to the default of the workspace. */
      replyTo?: '' | string
      /** A value for a variable, by name, used when a send gives none for it, such as `{ "PLAN": "Free" }`. It replaces the defaults saved before. */
      defaults?: {
          [key: string]: string
        }
    }
    /**
     * Edit template design. Changes single blocks of a template built from blocks, in place of sending its whole design: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. The operations run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again.
     *
     * Calls `POST /v1/templates/{id}/edit`.
     * @see https://opensend.sh/docs/sdk/templates/edit
     * @see https://opensend.sh/docs/api/templates/edit
     */
    edit: OpenSendInputs['broadcasts']['edit']
    /**
     * Publish template. Publishes a template as it is now, so emails can use it. Later edits are not sent until it is published again.
     *
     * Calls `POST /v1/templates/{id}/publish`.
     * @see https://opensend.sh/docs/sdk/templates/publish
     * @see https://opensend.sh/docs/api/templates/publish
     */
    publish: {
      /** The id of the item. */
      id: string
    }
    /**
     * Send test of template. Sends the template as it is saved now, published or not, to the addresses you give, with "[Test]" before the subject. It needs a subject, a message and a sender, given here or saved on the template. It is a real email and counts as one. A test key may send it to test addresses only, and the email is then simulated.
     *
     * Calls `POST /v1/templates/{id}/test`.
     * @see https://opensend.sh/docs/sdk/templates/test
     * @see https://opensend.sh/docs/api/templates/test
     */
    test: {
      /** The id of the item. */
      id: string
      /** Who gets the test: one address, or up to 50. */
      to: string | string[]
      /** The sender of the test, on a verified domain. Without it, the one of the template. */
      from?: string
      /** A value for a variable, by name, for this test only. A variable with no value and no default stays in the message as `{{NAME}}`. */
      variables?: {
          [key: string]: string
        }
    }
    /**
     * Render template design. Turns a design, the blocks a template can be built from, into the HTML and the plain text an email gets from it. Nothing is saved and nothing is sent. Give values for variables to see the message filled in.
     *
     * Calls `POST /v1/templates/render`.
     * @see https://opensend.sh/docs/sdk/templates/render
     * @see https://opensend.sh/docs/api/templates/render
     */
    render: {
      /** The blocks to render, shaped like the `design` of a template. */
      design: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateInputDesignBody[]
        }
      /** A value for a variable, by name. A variable with no value stays in the result as `{{NAME}}`. */
      variables?: {
          [key: string]: string
        }
      /** `true` to mark every block in the HTML with `data-block` and its id, every variable in text with `data-variable` and its name, and the wrapper of custom code with `data-raw`, so an editor can find them. Leave it out for the HTML a template stores and sends. */
      marks?: boolean
    }
    /**
     * Duplicate template. Copies a template as it is saved now into a new draft, with a free alias. The copy is not published.
     *
     * Calls `POST /v1/templates/{id}/duplicate`.
     * @see https://opensend.sh/docs/sdk/templates/duplicate
     * @see https://opensend.sh/docs/api/templates/duplicate
     */
    duplicate: {
      /** The id of the item. */
      id: string
      /** A name for the copy. Without it the name gets "(copy)" added. */
      name?: string
    }
    /**
     * List template versions. The versions of one template, newest first. Every publish that changes something makes one, and the last 50 are kept.
     *
     * Calls `GET /v1/templates/{id}/versions`.
     * @see https://opensend.sh/docs/sdk/templates/versions
     * @see https://opensend.sh/docs/api/templates/versions
     */
    versions: {
      /** The id of the item. */
      id: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
    }
    /**
     * Get template version. One version of a template with everything it holds: the subject, the HTML, the plain text, the sender, the reply address, the defaults and the design.
     *
     * Calls `GET /v1/templates/{id}/versions/{version}`.
     * @see https://opensend.sh/docs/sdk/templates/version
     * @see https://opensend.sh/docs/api/templates/version
     */
    version: {
      /** The id of the item. */
      id: string
      /** The number of the version. The first publish is 1. */
      version: number
    }
    /**
     * Restore template version. Copies a version back into the template as the copy you edit. What is published keeps being sent until you publish again.
     *
     * Calls `POST /v1/templates/{id}/versions/{version}/restore`.
     * @see https://opensend.sh/docs/sdk/templates/restore
     * @see https://opensend.sh/docs/api/templates/restore
     */
    restore: {
      /** The id of the item. */
      id: string
      /** The number of the version. The first publish is 1. */
      version: number
    }
    /**
     * Delete template. Deletes a template and its versions. Emails already sent with it keep their content. A send that names it is refused with `template_missing`, and an automation that sends it pauses when a run reaches that step.
     *
     * Calls `DELETE /v1/templates/{id}`.
     * @see https://opensend.sh/docs/sdk/templates/remove
     * @see https://opensend.sh/docs/api/templates/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
    /**
     * List template starters. The ready-made templates a new template or broadcast can start from, by kind and search. Each has a name, what it is for, the subject it starts with and the looks it can be drawn in. Its variables and its message come with `templates.starter`.
     *
     * Calls `GET /v1/template-starters`.
     * @see https://opensend.sh/docs/sdk/templates/starters
     * @see https://opensend.sh/docs/api/templates/starters
     */
    starters: {
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** Text to search for. Only starters that have it in their name or their description are returned. */
      q?: string
      /** Only starters of this kind: `account`, `commerce`, `notify`, `marketing`, `events`, `hospitality`, `health`, `education`, `real-estate`, `nonprofit`, `travel`, `recruiting` or `community`. */
      category?: 'account' | 'commerce' | 'notify' | 'marketing' | 'events' | 'hospitality' | 'health' | 'education' | 'real-estate' | 'nonprofit' | 'travel' | 'recruiting' | 'community'
    }
    /**
     * Get template starter. One ready-made template drawn in one of its looks: its blocks with their colours for dark mode, the defaults of its variables, and the HTML and the plain text it makes with those defaults filled in. Nothing is saved. To make a template from it, pass its id as `starter` to `templates.create`, or to `broadcasts.create` for a broadcast.
     *
     * Calls `GET /v1/template-starters/{id}`.
     * @see https://opensend.sh/docs/sdk/templates/starter
     * @see https://opensend.sh/docs/api/templates/starter
     */
    starter: {
      /** The id of the starter, such as `welcome`. */
      id: string
      /** The look to draw it in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. */
      style?: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
    }
  }
  automations: {
    /**
     * Create automation. Creates a draft automation: what starts it, its steps and its rules. Nothing runs until it is published.
     *
     * Calls `POST /v1/automations`.
     * @see https://opensend.sh/docs/sdk/automations/create
     * @see https://opensend.sh/docs/api/automations/create
     */
    create: {
      /** A name for the automation. */
      name: string
      /** A sentence about what it is for. */
      description?: string
      /** What starts a run. Without it the automation waits for an event you name later. */
      trigger?: {
          /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
          kind: 'event' | 'schedule' | 'date' | 'manual'
          /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
          event?: string
          /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
          audienceId?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
          every?: 'day' | 'week' | 'month'
          /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
          time?: string
          /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For a monthly `schedule`: the day of the month, from 1 to 28. */
          dayOfMonth?: number
          /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
          property?: string
          /** For `date`: how many days after the date to start. A negative number starts before it. */
          offsetDays?: number
          /** For `date`: `true` to start every year on that day, as for a birthday. */
          yearly?: boolean
        }
      /** The steps of the flow. The first one is where a run starts. */
      steps?: Array<{
          /** An id for the step, unique in the flow: letters, digits and underscores, starting with a letter. */
          id: string
          /** What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`. */
          kind: 'send_email' | 'delay' | 'wait_until' | 'wait_for_event' | 'condition' | 'branch' | 'split' | 'update_contact' | 'delete_contact' | 'add_to_audience' | 'remove_from_audience' | 'webhook' | 'send_event' | 'ask_ai' | 'loop' | 'exit'
          /** A name of your own for the step. */
          name?: string
          /** The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run. */
          next?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run. */
          yes?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run. */
          no?: string | null
          /** For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out. */
          from?: string
          /** For `send_email`: another recipient than the person of the run, such as a team address. */
          to?: string
          /** For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace. */
          replyTo?: string
          /** For `send_email`: the subject line. `{{name}}` slots are filled in. */
          subject?: string
          /** For `send_email`: the message as HTML. `{{name}}` slots are filled in. */
          html?: string
          /** For `send_email`: the message as plain text. With a template it replaces the plain text of the template. */
          text?: string
          /** For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`. */
          template?: string
          /** For `send_email`: the message built from blocks, as a template takes it. The `html` and `text` of the step are made from it each time the flow is saved, so what you send in them is replaced. Not with `template`. */
          design?: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateInputDesignBody[]
            }
          /** For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`. */
          variables?: {
              [key: string]: string
            }
          /** For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run. */
          topicId?: string
          /** For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days. */
          amount?: number
          /** The unit of `amount`: `minutes`, `hours`, `days` or `weeks`. */
          unit?: 'minutes' | 'hours' | 'days' | 'weeks'
          /** For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day. */
          time?: string
          /** For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run. */
          date?: string
          /** For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after. */
          before?: boolean
          /** For `wait_until`: the days of the week it may go on, such as `["mon", "tue"]`. Without it, any day. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own. */
          event?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does. */
          branches?: Array<{
              /** What the path is called. It shows on the canvas and in the run. */
              name: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** The tests a run has to pass to take this path, as on a `condition` step. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** The id of the step that follows when this path is taken. `null` ends the run. */
              to?: string | null
            }>
          /** For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`. */
          percent?: number
          /** For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`. */
          shares?: AutomationsCreateInputStepsShares[]
          /** For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day). */
          back?: string
          /** For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop. */
          times?: number
          /** For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test. */
          prompt?: string
          /** For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data. */
          save?: string
          /** For `ask_ai`: two to eight answers the model has to choose from, such as `["billing", "support", "sales"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it. */
          choices?: string[]
          /** For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`. */
          model?: 'standard' | 'fast'
          /** For `update_contact`: a new first name. */
          firstName?: string
          /** For `update_contact`: a new last name. */
          lastName?: string
          /** For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots. */
          properties?: {
              [key: string]: string | number | boolean | null
            }
          /** For `update_contact`: `subscribed` or `unsubscribed`. */
          subscription?: 'subscribed' | 'unsubscribed'
          /** For `add_to_audience` and `remove_from_audience`: the id of the audience. */
          audienceId?: string
          /** For `webhook`: the id of the webhook that gets an `automation.step` event. */
          webhookId?: string
          /** For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots. */
          data?: {
              [key: string]: string | number | boolean
            }
        }>
      /** The rules of the automation. What you leave out keeps its default: `timezone` `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes` `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and `timezoneProperty`. */
      settings?: {
          /** The time zone its times are read in, such as `Europe/London`. */
          timezone?: string
          /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
          reentry?: 'once' | 'after_exit' | 'always'
          /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
          reentryAfterDays?: number
          /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
          window?: {
              /** The days emails may go out on, such as `["mon", "fri"]`. */
              days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** When the sending hours open, as `HH:MM`. */
              from: string
              /** When they close, as `HH:MM`. */
              to: string
            } | null
          /** Events that take a person out of the automation when they arrive. */
          exitOn?: string[]
          /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
          respectUnsubscribes?: boolean
          /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
          frequencyCap?: AutomationsCreateInputSettingsFrequencyCap | null
          /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
          timezoneProperty?: string | null
        }
    }
    /**
     * Update automation. Changes the copy you edit: the name, what starts it, its steps or its rules. What is running stays as it was until you publish.
     *
     * Calls `PATCH /v1/automations/{id}`.
     * @see https://opensend.sh/docs/sdk/automations/update
     * @see https://opensend.sh/docs/api/automations/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new name. */
      name?: string
      /** A new sentence about what it is for. */
      description?: string
      /** What starts a run, as it should be saved. */
      trigger?: {
          /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
          kind: 'event' | 'schedule' | 'date' | 'manual'
          /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
          event?: string
          /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
          audienceId?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
          every?: 'day' | 'week' | 'month'
          /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
          time?: string
          /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For a monthly `schedule`: the day of the month, from 1 to 28. */
          dayOfMonth?: number
          /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
          property?: string
          /** For `date`: how many days after the date to start. A negative number starts before it. */
          offsetDays?: number
          /** For `date`: `true` to start every year on that day, as for a birthday. */
          yearly?: boolean
        }
      /** Every step of the flow, as it should be saved. The first one is where a run starts. */
      steps?: Array<{
          /** An id for the step, unique in the flow: letters, digits and underscores, starting with a letter. */
          id: string
          /** What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`. */
          kind: 'send_email' | 'delay' | 'wait_until' | 'wait_for_event' | 'condition' | 'branch' | 'split' | 'update_contact' | 'delete_contact' | 'add_to_audience' | 'remove_from_audience' | 'webhook' | 'send_event' | 'ask_ai' | 'loop' | 'exit'
          /** A name of your own for the step. */
          name?: string
          /** The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run. */
          next?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run. */
          yes?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run. */
          no?: string | null
          /** For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out. */
          from?: string
          /** For `send_email`: another recipient than the person of the run, such as a team address. */
          to?: string
          /** For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace. */
          replyTo?: string
          /** For `send_email`: the subject line. `{{name}}` slots are filled in. */
          subject?: string
          /** For `send_email`: the message as HTML. `{{name}}` slots are filled in. */
          html?: string
          /** For `send_email`: the message as plain text. With a template it replaces the plain text of the template. */
          text?: string
          /** For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`. */
          template?: string
          /** For `send_email`: the message built from blocks, as a template takes it. The `html` and `text` of the step are made from it each time the flow is saved, so what you send in them is replaced. Not with `template`. */
          design?: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateInputDesignBody[]
            }
          /** For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`. */
          variables?: {
              [key: string]: string
            }
          /** For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run. */
          topicId?: string
          /** For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days. */
          amount?: number
          /** The unit of `amount`: `minutes`, `hours`, `days` or `weeks`. */
          unit?: 'minutes' | 'hours' | 'days' | 'weeks'
          /** For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day. */
          time?: string
          /** For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run. */
          date?: string
          /** For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after. */
          before?: boolean
          /** For `wait_until`: the days of the week it may go on, such as `["mon", "tue"]`. Without it, any day. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own. */
          event?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does. */
          branches?: Array<{
              /** What the path is called. It shows on the canvas and in the run. */
              name: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** The tests a run has to pass to take this path, as on a `condition` step. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** The id of the step that follows when this path is taken. `null` ends the run. */
              to?: string | null
            }>
          /** For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`. */
          percent?: number
          /** For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`. */
          shares?: AutomationsCreateInputStepsShares[]
          /** For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day). */
          back?: string
          /** For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop. */
          times?: number
          /** For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test. */
          prompt?: string
          /** For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data. */
          save?: string
          /** For `ask_ai`: two to eight answers the model has to choose from, such as `["billing", "support", "sales"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it. */
          choices?: string[]
          /** For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`. */
          model?: 'standard' | 'fast'
          /** For `update_contact`: a new first name. */
          firstName?: string
          /** For `update_contact`: a new last name. */
          lastName?: string
          /** For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots. */
          properties?: {
              [key: string]: string | number | boolean | null
            }
          /** For `update_contact`: `subscribed` or `unsubscribed`. */
          subscription?: 'subscribed' | 'unsubscribed'
          /** For `add_to_audience` and `remove_from_audience`: the id of the audience. */
          audienceId?: string
          /** For `webhook`: the id of the webhook that gets an `automation.step` event. */
          webhookId?: string
          /** For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots. */
          data?: {
              [key: string]: string | number | boolean
            }
        }>
      /** The rules to change. What you leave out stays as it is. */
      settings?: {
          /** The time zone its times are read in, such as `Europe/London`. */
          timezone?: string
          /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
          reentry?: 'once' | 'after_exit' | 'always'
          /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
          reentryAfterDays?: number
          /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
          window?: {
              /** The days emails may go out on, such as `["mon", "fri"]`. */
              days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** When the sending hours open, as `HH:MM`. */
              from: string
              /** When they close, as `HH:MM`. */
              to: string
            } | null
          /** Events that take a person out of the automation when they arrive. */
          exitOn?: string[]
          /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
          respectUnsubscribes?: boolean
          /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
          frequencyCap?: AutomationsCreateInputSettingsFrequencyCap | null
          /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
          timezoneProperty?: string | null
        }
    }
    /**
     * Publish automation. Makes the copy you edit the one that runs, as a new version. A draft becomes active, and a paused automation stays paused until you resume it. People already in it go on with the steps of the version they entered on, under the rules just published. It is refused while something is missing, and the answer says what.
     *
     * Calls `POST /v1/automations/{id}/publish`.
     * @see https://opensend.sh/docs/sdk/automations/publish
     * @see https://opensend.sh/docs/api/automations/publish
     */
    publish: {
      /** The id of the item. */
      id: string
    }
    /**
     * Pause automation. Pauses an active automation, so nobody new enters. The people already in it are held where they are, finish, or are taken out, as you choose. One that waits because the plan has no emails left can be paused too, and then it does not go on by itself.
     *
     * Calls `POST /v1/automations/{id}/pause`.
     * @see https://opensend.sh/docs/sdk/automations/pause
     * @see https://opensend.sh/docs/api/automations/pause
     */
    pause: {
      /** The id of the item. */
      id: string
      /** What happens to the people already in it: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends each run at its next step, so a waiting run ends when its wait is over. Without it they are held. */
      runs?: 'hold' | 'finish' | 'cancel'
    }
    /**
     * Resume automation. Starts a paused automation again. The people who were held go on from where they stopped.
     *
     * Calls `POST /v1/automations/{id}/resume`.
     * @see https://opensend.sh/docs/sdk/automations/resume
     * @see https://opensend.sh/docs/api/automations/resume
     */
    resume: {
      /** The id of the item. */
      id: string
    }
    /**
     * Test automation. Walks the copy you edit once, now, for one address, and is refused while something a publish needs is missing. Its emails are really sent, with "[Test]" before the subject, and count toward the transactional emails of the plan and show in the metrics. Waits are skipped, a wait for an event takes its `no` path, and steps that change contacts, call webhooks or send events are skipped. The run stays out of the statistics of the automation, and its frequency cap and rule for entering again do not apply.
     *
     * Calls `POST /v1/automations/{id}/test`.
     * @see https://opensend.sh/docs/sdk/automations/test
     * @see https://opensend.sh/docs/api/automations/test
     */
    test: {
      /** The id of the item. */
      id: string
      /** The address the test runs for, as the person of the run. Its emails go there, except those of a step with `to`. */
      email: string
      /** Data to run it with, as an event would carry. */
      data?: {
          [key: string]: unknown
        }
    }
    /**
     * Enrol in automation. Starts a run of an active automation for one person, whatever its trigger is. The rule for entering again still holds.
     *
     * Calls `POST /v1/automations/{id}/enroll`.
     * @see https://opensend.sh/docs/sdk/automations/enroll
     * @see https://opensend.sh/docs/api/automations/enroll
     */
    enroll: {
      /** The id of the item. */
      id: string
      /** The address of the person. Give this or `contactId`. */
      email?: string
      /** The id of a contact. Give this or `email`. */
      contactId?: string
      /** Data for the run, as an event would carry. Its values fill `{{name}}` slots. */
      data?: {
          [key: string]: unknown
        }
    }
    /**
     * Duplicate automation. Copies the automation you edit into a new draft, with its trigger, steps and rules.
     *
     * Calls `POST /v1/automations/{id}/duplicate`.
     * @see https://opensend.sh/docs/sdk/automations/duplicate
     * @see https://opensend.sh/docs/api/automations/duplicate
     */
    duplicate: {
      /** The id of the item. */
      id: string
      /** A name for the copy. Without it the name gets "(copy)" added. */
      name?: string
    }
    /**
     * Retrieve automation. One automation: the copy you edit with what is missing in it, and what happened at each step.
     *
     * Calls `GET /v1/automations/{id}`.
     * @see https://opensend.sh/docs/sdk/automations/get
     * @see https://opensend.sh/docs/api/automations/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List automations. The automations of the workspace, newest first, by status and search, each with what its runs have done.
     *
     * Calls `GET /v1/automations`.
     * @see https://opensend.sh/docs/sdk/automations/list
     * @see https://opensend.sh/docs/api/automations/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only automations in this state: `draft`, `active` or `paused`. */
      status?: 'draft' | 'active' | 'paused'
    }
    /**
     * Delete automation. Deletes an automation with its versions. The runs still going end at their next step.
     *
     * Calls `DELETE /v1/automations/{id}`.
     * @see https://opensend.sh/docs/sdk/automations/remove
     * @see https://opensend.sh/docs/api/automations/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
    /**
     * List automation versions. The published versions of one automation, newest first, each with what starts a run in it and its rules. Every publish makes one, and all of them are kept, because a run follows the version it entered on.
     *
     * Calls `GET /v1/automations/{id}/versions`.
     * @see https://opensend.sh/docs/sdk/automations/versions
     * @see https://opensend.sh/docs/api/automations/versions
     */
    versions: {
      /** The id of the item. */
      id: string
      /** How many versions to return, from 1 to 100, as every list takes. A page holds 20 at most, since a flow can be a megabyte, and `hasMore` says when there are more. Without it you get 10. */
      limit?: number
      /** How many versions to skip. Use it with `limit` to read the next page. */
      offset?: number
    }
    /**
     * Get automation version. One published version of an automation with everything it holds: its steps, what starts a run in it and its rules.
     *
     * Calls `GET /v1/automations/{id}/versions/{version}`.
     * @see https://opensend.sh/docs/sdk/automations/version
     * @see https://opensend.sh/docs/api/automations/version
     */
    version: {
      /** The id of the item. */
      id: string
      /** The number of the version. The first publish is 1. */
      version: number
    }
    /**
     * Restore automation version. Copies a published version back into the copy you edit: its steps, and its trigger and rules when the version kept them. What runs stays as it is until you publish again.
     *
     * Calls `POST /v1/automations/{id}/versions/{version}/restore`.
     * @see https://opensend.sh/docs/sdk/automations/restore
     * @see https://opensend.sh/docs/api/automations/restore
     */
    restore: {
      /** The id of the item. */
      id: string
      /** The number of the version. The first publish is 1. */
      version: number
    }
    /**
     * Enter the people who already qualify. Puts everyone who already fits the trigger of an active automation through it, as if the trigger had just fired for each of them: the members of its audience for `contact.joined`, every contact for `contact.created` and `contact.updated`, the subscribed ones for `contact.subscribed` and the unsubscribed ones for `contact.unsubscribed`. Each goes through the conditions of the trigger and the rule for entering again. It runs in the background, 50 contacts a minute, and `backfill` on the answer says how far it got. Calling it again while it runs changes nothing.
     *
     * Calls `POST /v1/automations/{id}/backfill`.
     * @see https://opensend.sh/docs/sdk/automations/backfill
     * @see https://opensend.sh/docs/api/automations/backfill
     */
    backfill: {
      /** The id of the item. */
      id: string
    }
  }
  runs: {
    /**
     * List runs. The runs of one automation, newest first: one for each time a person went through it, by status and address.
     *
     * Calls `GET /v1/automations/{automationId}/runs`.
     * @see https://opensend.sh/docs/sdk/runs/list
     * @see https://opensend.sh/docs/api/runs/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The id of the automation. */
      automationId: string
      /** Only runs in this state: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`. */
      status?: 'running' | 'waiting' | 'completed' | 'exited' | 'failed' | 'canceled'
    }
    /**
     * Retrieve run. One run with the data that started it and what each step did.
     *
     * Calls `GET /v1/automations/{automationId}/runs/{id}`.
     * @see https://opensend.sh/docs/sdk/runs/get
     * @see https://opensend.sh/docs/api/runs/get
     */
    get: {
      /** The id of the item. */
      id: string
      /** The id of the automation. */
      automationId: string
    }
    /**
     * Cancel run. Takes one person out of an automation. Emails already sent are not recalled.
     *
     * Calls `POST /v1/automations/{automationId}/runs/{id}/cancel`.
     * @see https://opensend.sh/docs/sdk/runs/cancel
     * @see https://opensend.sh/docs/api/runs/cancel
     */
    cancel: {
      /** The id of the item. */
      id: string
      /** The id of the automation. */
      automationId: string
    }
    /**
     * Retry run. Lets a run that failed go on from the step it failed at, on the version it entered with. An email it failed to send is really sent this time. It is refused for a test run, and for a run that did not fail at one of its steps.
     *
     * Calls `POST /v1/automations/{automationId}/runs/{id}/retry`.
     * @see https://opensend.sh/docs/sdk/runs/retry
     * @see https://opensend.sh/docs/api/runs/retry
     */
    retry: {
      /** The id of the item. */
      id: string
      /** The id of the automation. */
      automationId: string
    }
  }
  events: {
    /**
     * Send event. Tells the workspace that something happened to one person. Every active automation that listens for the event starts a run, runs that wait for it go on, and runs it is an exit for end. The answer says how many of each.
     *
     * Calls `POST /v1/events/send`.
     * @see https://opensend.sh/docs/sdk/events/send
     * @see https://opensend.sh/docs/api/events/send
     */
    send: {
      /** The name of the event, such as `order.paid`. A new name is defined as it is sent. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused. */
      name: string
      /** The address of the person it is about. Give this or `contactId`. */
      email?: string
      /** The id of the contact it is about. Give this or `email`. */
      contactId?: string
      /** Values that come with the event, up to 10 KB. They fill `{{name}}` slots in emails and can be tested by conditions. */
      data?: {
          [key: string]: unknown
        }
      /** A key of your own that makes a repeat of this request answer with the first result and start nothing. The `Idempotency-Key` header does the same. */
      idempotencyKey?: string
    }
    /**
     * Define event. Defines an event before it is sent, with the types its data has to carry. An event that is sent without being defined defines itself, with no types, and `events.update` gives it types later. A name the workspace already has is refused.
     *
     * Calls `POST /v1/events`.
     * @see https://opensend.sh/docs/sdk/events/create
     * @see https://opensend.sh/docs/api/events/create
     */
    create: {
      /** A name for the event, such as `order.paid`: up to 64 letters, digits, dots, dashes, colons and underscores, starting with a letter or a digit. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused. */
      name: string
      /** The type each value of its data has to have when it is given, by name: `string`, `number`, `boolean` or `date`. A value that reads as its type, such as `"49"` for a number, is turned into it. Without it the event takes any data. */
      schema?: {
          [key: string]: 'string' | 'number' | 'boolean' | 'date'
        }
    }
    /**
     * List events. The events the workspace knows, newest first, each with how often it was sent and when last.
     *
     * Calls `GET /v1/events`.
     * @see https://opensend.sh/docs/sdk/events/list
     * @see https://opensend.sh/docs/api/events/list
     */
    list: EventsListInput
    /**
     * Retrieve event. One event by its id or its name, with the latest times it was sent and what each one set off.
     *
     * Calls `GET /v1/events/{id}`.
     * @see https://opensend.sh/docs/sdk/events/get
     * @see https://opensend.sh/docs/api/events/get
     */
    get: {
      /** The id or the name of the event. */
      id: string
    }
    /**
     * Update event. Changes the types the data of an event has to carry, or clears them.
     *
     * Calls `PATCH /v1/events/{id}`.
     * @see https://opensend.sh/docs/sdk/events/update
     * @see https://opensend.sh/docs/api/events/update
     */
    update: {
      /** The id or the name of the event. */
      id: string
      /** The type each value of its data has to have when it is given, by name, or `null` to take any data. */
      schema: {
          [key: string]: 'string' | 'number' | 'boolean' | 'date'
        } | null
    }
    /**
     * Delete event. Forgets an event and its types. Automations that listen for its name keep listening, and sending it again defines it again, with `received` counted from 0. The times it was received are kept, and `events.get` shows them again once the event is back.
     *
     * Calls `DELETE /v1/events/{id}`.
     * @see https://opensend.sh/docs/sdk/events/remove
     * @see https://opensend.sh/docs/api/events/remove
     */
    remove: {
      /** The id or the name of the event. */
      id: string
    }
  }
  metrics: {
    /**
     * Retrieve metrics. Volume, delivery and engagement for a period: totals, rates, one row a day and one row a domain. Test emails are not counted.
     *
     * Calls `GET /v1/metrics`.
     * @see https://opensend.sh/docs/sdk/metrics/get
     * @see https://opensend.sh/docs/api/metrics/get
     */
    get: {
      /** The period to count: `today`, `week`, `month`, `year`, `all` or `custom`, which holds 3,660 days at most. Without it you get the last month. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** Only mail sent from this domain. */
      domain?: string
    }
    /**
     * Retrieve statistics. How many emails the sending platform accepted in a period and where each recipient stands now, as totals and a series, with the kinds of email, the senders and the suppression list. A server of your own usually counts them itself. The metrics count each event instead, as it reaches the API.
     *
     * Calls `GET /v1/metrics/statistics`.
     * @see https://opensend.sh/docs/sdk/metrics/inspect
     * @see https://opensend.sh/docs/api/metrics/inspect
     */
    inspect: {
      /** The period to look at: `today`, `week`, `month`, `year`, `all` or `custom`, in whole days, in UTC or in `timezone`. Without it you get the last month. `all` is the last year, the longest period the platform answers. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** The time zone the days are cut in, such as `Europe/Berlin`: each day then runs from midnight to midnight there, summer time included. Without it the days are in UTC. */
      timezone?: string
      /** How long each point of the series is: `minute`, `hour` or `day`. Without it you get `day`. `minute` takes a period of one day, and `hour` one of 60 days at most. */
      grain?: 'minute' | 'hour' | 'day'
      /** Only the emails sent from this address. */
      sender?: string
      /** Only the emails sent to this address, and of their recipients only this one. */
      recipient?: string
      /** Only the emails that carry this tag: its name, such as `campaign`, or its name and value, such as `campaign:welcome`. Several tags separated by commas, up to 10, keep the emails that carry every one. */
      tag?: string
    }
  }
  domains: {
    /**
     * Add domain. Adds a domain to the workspace and returns the DNS records it needs to send.
     *
     * Calls `POST /v1/domains`.
     * @see https://opensend.sh/docs/sdk/domains/create
     * @see https://opensend.sh/docs/api/domains/create
     */
    create: {
      /** The domain to send from, such as `mail.example.com`. A subdomain keeps your main domain apart from your sending. */
      name: string
      /** The region kept on the domain: `us-east-1`, `eu-west-1` or `ap-northeast-1`. It does not change how mail is sent. Without it, `us-east-1`. */
      region?: 'us-east-1' | 'eu-west-1' | 'ap-northeast-1'
      /** Whether to count opens for mail from this domain. Without it, yes. */
      openTracking?: boolean
      /** Whether to count clicks for mail from this domain. Without it, no. */
      clickTracking?: boolean
    }
    /**
     * Verify domain. Looks up every DNS record of the domain and marks each one verified or still pending.
     *
     * Calls `POST /v1/domains/{id}/verify`.
     * @see https://opensend.sh/docs/sdk/domains/verify
     * @see https://opensend.sh/docs/api/domains/verify
     */
    verify: {
      /** The id of the item. */
      id: string
    }
    /**
     * List DNS connections. The DNS providers the workspace has connected through the sending platform, each with the domains whose records it writes. A connection lets `domains.publish` put the records of a domain into its zone, so nobody copies them by hand.
     *
     * Calls `GET /v1/domains/connections`.
     * @see https://opensend.sh/docs/sdk/domains/connections
     * @see https://opensend.sh/docs/api/domains/connections
     */
    connections: Record<string, never>
    /**
     * Connect a DNS provider. Starts a connection to a DNS provider and answers the page where a person signs in to it and allows the sending platform to write records. The provider then sends the person back to the dashboard, which finishes the connection for the workspace they are signed in to, so a link forwarded to somebody else connects nothing. Where the sending platform cannot do that, it answers `dns_connect_unavailable`, and `connectable` in `domains.connections` says so.
     *
     * Calls `POST /v1/domains/connections`.
     * @see https://opensend.sh/docs/sdk/domains/connect
     * @see https://opensend.sh/docs/api/domains/connect
     */
    connect: Record<string, never>
    /**
     * Remove a DNS connection. Removes a DNS connection. The records it wrote are taken out of the zones and the records they replaced are put back, so a domain that relied on them stops verifying until its records are published again.
     *
     * Calls `DELETE /v1/domains/connections/{id}`.
     * @see https://opensend.sh/docs/sdk/domains/disconnect
     * @see https://opensend.sh/docs/api/domains/disconnect
     */
    disconnect: {
      /** The id of the DNS connection, from `domains.connections`. */
      id: string
    }
    /**
     * Retrieve domain. One domain with its DNS records and the history of its checks.
     *
     * Calls `GET /v1/domains/{id}`.
     * @see https://opensend.sh/docs/sdk/domains/get
     * @see https://opensend.sh/docs/api/domains/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List domains. The domains of the workspace, newest first, with their status and region.
     *
     * Calls `GET /v1/domains`.
     * @see https://opensend.sh/docs/sdk/domains/list
     * @see https://opensend.sh/docs/api/domains/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only domains in this state: `pending`, `verified` or `failed`. */
      status?: 'pending' | 'verified' | 'failed'
      /** Only domains in this region. */
      region?: 'us-east-1' | 'eu-west-1' | 'ap-northeast-1'
    }
    /**
     * Update domain. Switches open tracking and click tracking on or off for a domain.
     *
     * Calls `PATCH /v1/domains/{id}`.
     * @see https://opensend.sh/docs/sdk/domains/update
     * @see https://opensend.sh/docs/api/domains/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** Whether to count opens for mail from this domain. */
      openTracking?: boolean
      /** Whether to count clicks for mail from this domain. */
      clickTracking?: boolean
    }
    /**
     * Delete domain. Removes a domain from the workspace. Mail can no longer be sent from it, and an API key limited to it can send nothing, even after the same name is added again.
     *
     * Calls `DELETE /v1/domains/{id}`.
     * @see https://opensend.sh/docs/sdk/domains/remove
     * @see https://opensend.sh/docs/api/domains/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
    /**
     * Retrieve the DNS of a domain. Whether a DNS connection can write the zone of a domain, which one, and what the last publish left. When `zone` is `resolved`, `domains.publish` can put its records in place. On a server of your own that sends through Cloudflare Email or OpenEmail no connection is needed, and `state` is `ready` once receiving is set up.
     *
     * Calls `GET /v1/domains/{id}/dns`.
     * @see https://opensend.sh/docs/sdk/domains/dns
     * @see https://opensend.sh/docs/api/domains/dns
     */
    dns: {
      /** The id of the domain. */
      id: string
    }
    /**
     * Publish the records of a domain. Writes the DNS records of a domain into its zone through a DNS connection, then checks the domain again. A record that stands where one of ours goes is never replaced unless `replace` is `true`: without it the answer lists it and nothing is written. On a server of your own that sends through Cloudflare Email or OpenEmail this turns receiving on and never replaces anything. Cloudflare writes its records itself, and the MX record OpenEmail adds is yours to publish.
     *
     * Calls `POST /v1/domains/{id}/publish`.
     * @see https://opensend.sh/docs/sdk/domains/publish
     * @see https://opensend.sh/docs/api/domains/publish
     */
    publish: {
      /** The id of the domain. */
      id: string
      /** Whether to replace the records that stand where these go. Without it nothing is replaced: the answer lists them as `conflicts` and nothing is written, so you can choose. */
      replace?: boolean
      /** The connection to publish through, when more than one can write the zone. `domains.dns` lists them as `candidates`. */
      connectionId?: string
    }
  }
  apiKeys: {
    /**
     * Create API key. Creates an API key. The token is in this answer and is never shown again, so store it now. A key made with an expiring key expires with it. A key with sending access can be limited to one domain: it then sends from that domain only. With `mode: test` the key belongs to the sandbox: what it sends is simulated and reaches nobody.
     *
     * Calls `POST /v1/api-keys`.
     * @see https://opensend.sh/docs/sdk/api-keys/create
     * @see https://opensend.sh/docs/api/api-keys/create
     */
    create: {
      /** A name to recognise the key by, such as the app that uses it. */
      name: string
      /** What the key may do: `full` for everything, `sending` for sending email and nothing else. Without it the key gets `sending`. */
      access?: 'full' | 'sending'
      /** The id of the one domain the key may send from. Only for a key with `sending` access. */
      domainId?: string
      /** `live` for a key that sends real email. `test` for a key of the sandbox: every email it sends is simulated, reaches nobody and needs no verified domain. A test key always has `sending` access, and it may also read test emails with `emails.get` and `emails.list`. Without it the key is `live`. */
      mode?: 'live' | 'test'
    }
    /**
     * Enroll existing API key. Makes a key you already use at Resend work here, so a program that holds it only needs a new address. The key is checked with Resend, kept as a hash like any other key, and gets the access it has there unless you narrow it. A key is enrolled in one workspace at a time: enrolling it again, here or in another workspace, answers `key_enrolled`.
     *
     * Calls `POST /v1/api-keys/enroll`.
     * @see https://opensend.sh/docs/sdk/api-keys/enroll
     * @see https://opensend.sh/docs/api/api-keys/enroll
     */
    enroll: {
      /** A name to recognise the key by, such as the app that holds it. */
      name: string
      /** The key itself, as Resend gave it. It starts with `re_`. It is checked with Resend, kept as a hash and never shown again. */
      token: string
      /** What the key may do here: `full` or `sending`. Without it the key keeps what it may do at Resend. A key that only sends there cannot be given `full`. */
      access?: 'full' | 'sending'
      /** The id of the one domain the key may send from. Only for a key with `sending` access. */
      domainId?: string
    }
    /**
     * List API keys. The API keys of the workspace, with what each may do and when it was last used.
     *
     * Calls `GET /v1/api-keys`.
     * @see https://opensend.sh/docs/sdk/api-keys/list
     * @see https://opensend.sh/docs/api/api-keys/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only keys with this access: `full` or `sending`. */
      access?: 'full' | 'sending'
      /** Only keys in this mode: `live` or `test`. */
      mode?: 'live' | 'test'
    }
    /**
     * Revoke API key. Revokes an API key at once. Requests that use it are refused from then on.
     *
     * Calls `DELETE /v1/api-keys/{id}`.
     * @see https://opensend.sh/docs/sdk/api-keys/remove
     * @see https://opensend.sh/docs/api/api-keys/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  webhooks: {
    /**
     * Add webhook. Adds an endpoint that is told about the events you pick. One event goes to at most 100 endpoints: the newest that asked for it. The signing secret is in this answer and is never shown again.
     *
     * Calls `POST /v1/webhooks`.
     * @see https://opensend.sh/docs/sdk/webhooks/create
     * @see https://opensend.sh/docs/api/webhooks/create
     */
    create: {
      /** A public `https://` address of yours that takes a POST. */
      url: string
      /** The events to be told about. Without it the webhook gets every event. */
      events?: Array<'email.sent' | 'email.delivered' | 'email.delayed' | 'email.bounced' | 'email.opened' | 'email.clicked' | 'email.complained' | 'email.failed' | 'email.received' | 'email.scheduled' | 'email.canceled' | 'automation.entered' | 'automation.finished' | 'automation.step' | 'contact.created' | 'contact.updated' | 'contact.deleted' | 'contact.topics.updated' | 'topic.created' | 'topic.updated' | 'topic.deleted' | 'domain.created' | 'domain.updated' | 'domain.deleted' | 'suppression.added' | 'suppression.removed' | 'inbox.created' | 'inbox.updated' | 'inbox.deleted' | 'inbox.thread.created' | 'inbox.thread.folder.updated' | 'inbox.thread.labels.updated' | 'inbox.thread.assigned' | 'inbox.thread.unassigned' | 'inbox.email.received' | 'inbox.email.sent' | 'inbox.draft.created' | 'inbox.draft.updated' | 'inbox.draft.deleted' | 'inbox.draft.sent'>
      /** How an event is written and signed. `resend` sends the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body an endpoint built for Resend already reads. Without it, `native`. */
      format?: 'native' | 'resend'
      /** The signing secret the endpoint already checks with, as Resend gave it: `whsec_` and Base64. Only for the `resend` format. Without it a new secret is made. */
      secret?: string
    }
    /**
     * List webhooks. The endpoints of the workspace with the events each one receives.
     *
     * Calls `GET /v1/webhooks`.
     * @see https://opensend.sh/docs/sdk/webhooks/list
     * @see https://opensend.sh/docs/api/webhooks/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only webhooks in this state: `enabled` or `disabled`. */
      status?: 'enabled' | 'disabled'
    }
    /**
     * Update webhook. Changes the address, the events, the format or whether an endpoint is switched on. An automation whose webhook step names a switched-off endpoint is paused when a run reaches that step.
     *
     * Calls `PATCH /v1/webhooks/{id}`.
     * @see https://opensend.sh/docs/sdk/webhooks/update
     * @see https://opensend.sh/docs/api/webhooks/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new address. */
      url?: string
      /** The events to be told about from now on. */
      events?: Array<'email.sent' | 'email.delivered' | 'email.delayed' | 'email.bounced' | 'email.opened' | 'email.clicked' | 'email.complained' | 'email.failed' | 'email.received' | 'email.scheduled' | 'email.canceled' | 'automation.entered' | 'automation.finished' | 'automation.step' | 'contact.created' | 'contact.updated' | 'contact.deleted' | 'contact.topics.updated' | 'topic.created' | 'topic.updated' | 'topic.deleted' | 'domain.created' | 'domain.updated' | 'domain.deleted' | 'suppression.added' | 'suppression.removed' | 'inbox.created' | 'inbox.updated' | 'inbox.deleted' | 'inbox.thread.created' | 'inbox.thread.folder.updated' | 'inbox.thread.labels.updated' | 'inbox.thread.assigned' | 'inbox.thread.unassigned' | 'inbox.email.received' | 'inbox.email.sent' | 'inbox.draft.created' | 'inbox.draft.updated' | 'inbox.draft.deleted' | 'inbox.draft.sent'>
      /** `enabled` to post events, `disabled` to stop. */
      status?: 'enabled' | 'disabled'
      /** `native` or `resend`: how events are written and signed from now on. */
      format?: 'native' | 'resend'
    }
    /**
     * Delete webhook. Deletes an endpoint. It is told about nothing from then on, and an automation whose webhook step names it is paused when a run reaches that step.
     *
     * Calls `DELETE /v1/webhooks/{id}`.
     * @see https://opensend.sh/docs/sdk/webhooks/remove
     * @see https://opensend.sh/docs/api/webhooks/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
    /**
     * Send test event. Posts one signed sample of the first event an endpoint asked for and answers with what the endpoint said. An email event gets only a short sample with the id, the sender, the recipients and the subject of an email, while any other event gets sample data shaped like the real event. A test that is not answered with 2xx is tried again later, like any delivery.
     *
     * Calls `POST /v1/webhooks/{id}/test`.
     * @see https://opensend.sh/docs/sdk/webhooks/test
     * @see https://opensend.sh/docs/api/webhooks/test
     */
    test: {
      /** The id of the item. */
      id: string
    }
    /**
     * List webhook deliveries. What was posted to an endpoint, newest first, with the answer and the tries.
     *
     * Calls `GET /v1/webhooks/{id}/deliveries`.
     * @see https://opensend.sh/docs/sdk/webhooks/deliveries
     * @see https://opensend.sh/docs/api/webhooks/deliveries
     */
    deliveries: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The id of the item. */
      id: string
    }
    /**
     * Redeliver webhook event. Posts one delivery to its endpoint again, now: the same event with the same id, under a new signature, so an endpoint that keeps the ids it has seen can tell a repeat from a new event. It counts as one more try. A try that is not answered with 2xx is tried again later while the delivery has tries left, and one with none left stays failed. Use it once an endpoint that failed is fixed.
     *
     * Calls `POST /v1/webhooks/{id}/deliveries/{deliveryId}/redeliver`.
     * @see https://opensend.sh/docs/sdk/webhooks/redeliver
     * @see https://opensend.sh/docs/api/webhooks/redeliver
     */
    redeliver: {
      /** The id of the item. */
      id: string
      /** The id of the delivery, as the list of deliveries gives it. */
      deliveryId: string
    }
  }
  imports: {
    /**
     * Look into another account. Counts what a key can read in a Resend account: domains, contacts, templates, webhooks and the rest, and says which of them an import brings over. It reads and changes nothing, there or here, and the key is not kept.
     *
     * Calls `POST /v1/imports/inspect`.
     * @see https://opensend.sh/docs/sdk/imports/inspect
     * @see https://opensend.sh/docs/api/imports/inspect
     */
    inspect: {
      /** The service to read the account from. Without it, `resend`. */
      source?: 'resend'
      /** A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there. */
      apiKey: string
    }
    /**
     * Start import. Brings a Resend account over: its domains, inboxes with their labels and agents, suppression list, segments as audiences, contacts with their properties and topics, templates, draft broadcasts, webhooks, event definitions and automations, and the names of its API keys, listed in the report for you to enroll. It runs in the background, one import at a time in a workspace, and leaves out the contacts the plan has no room for. It can be run again without making anything twice: a contact already here joins the audiences of its segments, is unsubscribed when Resend has it unsubscribed, and takes the property values and topic choices it has there, but a topic somebody left here stays left. Nothing arrives in a state that sends: an automation comes as a draft to check and publish, and one that cannot work the same way here is named and left out. The key is kept sealed only while the import runs, and an import still running a day after it started stops as `failed`.
     *
     * Calls `POST /v1/imports`.
     * @see https://opensend.sh/docs/sdk/imports/create
     * @see https://opensend.sh/docs/api/imports/create
     */
    create: {
      /** The service to read the account from. Without it, `resend`. */
      source?: 'resend'
      /** A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there. */
      apiKey: string
      /** What to bring over: any of `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` and `api_keys`. Without it, all of them. */
      resources?: Array<'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'>
    }
    /**
     * Retrieve import. One import with where it stands and its report so far.
     *
     * Calls `GET /v1/imports/{id}`.
     * @see https://opensend.sh/docs/sdk/imports/get
     * @see https://opensend.sh/docs/api/imports/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List imports. The imports of the workspace, newest first, each with its report.
     *
     * Calls `GET /v1/imports`.
     * @see https://opensend.sh/docs/sdk/imports/list
     * @see https://opensend.sh/docs/api/imports/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only imports in this state. */
      status?: 'queued' | 'running' | 'completed' | 'failed' | 'canceled'
    }
    /**
     * Cancel import. Stops an import that is queued or running and wipes its key. What it already brought over stays.
     *
     * Calls `POST /v1/imports/{id}/cancel`.
     * @see https://opensend.sh/docs/sdk/imports/cancel
     * @see https://opensend.sh/docs/api/imports/cancel
     */
    cancel: {
      /** The id of the item. */
      id: string
    }
  }
  images: {
    /**
     * Add image or font. Copies the image or the font file at an address and answers with where the copy is served. Emails then link the copy in place of that address. The same address twice answers with the copy that is there, and a file that failed is tried again. A copy counts toward the storage of the plan. A file that cannot be copied, because the storage is full or for any other reason, comes back `failed` with a `reason`, and emails leave it out until it is copied.
     *
     * Calls `POST /v1/images`.
     * @see https://opensend.sh/docs/sdk/images/add
     * @see https://opensend.sh/docs/api/images/add
     */
    add: {
      /** The public `https://` address of the file: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most. */
      url: string
    }
    /**
     * Upload image or font. Stores an image or a font file and answers with the address it is served at, which is the address to write in an email: the `src` of an image, or the `url` of a font in a design. It takes a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most, sent as Base64, and reads the kind from the file itself. The same file twice answers with the one that is there. It counts toward the storage of the plan, and is refused with `storage_full` when the file does not fit.
     *
     * Calls `POST /v1/images/upload`.
     * @see https://opensend.sh/docs/sdk/images/upload
     * @see https://opensend.sh/docs/api/images/upload
     */
    upload: {
      /** The name of the file, such as `logo.png` or `brand.woff2`. The file is listed and found by it. What kind of file it is, is read from the file itself, never from the name. */
      name: string
      /** The file itself, encoded as Base64 with no `data:` prefix: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most. */
      content: string
    }
    /**
     * List images and fonts. The images and fonts of the workspace, copied from an address or uploaded, newest first, by kind, status and search.
     *
     * Calls `GET /v1/images`.
     * @see https://opensend.sh/docs/sdk/images/list
     * @see https://opensend.sh/docs/api/images/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only files in this state: `pending`, `ready` or `failed`. */
      status?: 'pending' | 'ready' | 'failed'
      /** Only images, with `image`, or only fonts, with `font`. */
      kind?: 'image' | 'font'
    }
    /**
     * Retrieve image or font. One image or font: where it came from, whether it is ready and where it is served.
     *
     * Calls `GET /v1/images/{id}`.
     * @see https://opensend.sh/docs/sdk/images/get
     * @see https://opensend.sh/docs/api/images/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * Delete image or font. Deletes the stored file, frees the storage it took and forgets it. Emails that were already sent stop showing it, because they link that file. A copied file that a template, a broadcast or an automation still uses is copied again the next time that one is saved. An uploaded file has no address to copy it from: it comes back, at the same address, when the same file is uploaded again.
     *
     * Calls `DELETE /v1/images/{id}`.
     * @see https://opensend.sh/docs/sdk/images/remove
     * @see https://opensend.sh/docs/api/images/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  billing: {
    /**
     * List plans. The plans, what each allows, what it costs by the month and by the year, and which one the workspace is on. `extraEmailCents` says whether sending stops at the limit or what 1,000 emails more cost.
     *
     * Calls `GET /v1/billing/plans`.
     * @see https://opensend.sh/docs/sdk/billing/plans
     * @see https://opensend.sh/docs/api/billing/plans
     */
    plans: Record<string, never>
    /**
     * Start checkout. Answers with the address of a checkout page for a plan. The plan changes once it is paid. A workspace that pays already gets the address of its billing page instead, where a person confirms the move, so it never pays for two.
     *
     * Calls `POST /v1/billing/checkout`.
     * @see https://opensend.sh/docs/sdk/billing/checkout
     * @see https://opensend.sh/docs/api/billing/checkout
     */
    checkout: {
      /** The plan to buy: `starter`, `pro` or `max`. */
      planId: 'free' | 'starter' | 'pro' | 'max'
      /** Pay by the `month` or by the `year`. By the month when left out. */
      interval?: 'month' | 'year'
    }
    /**
     * Open billing portal. Answers with the address of the page to change the card and the name, address and tax ID on the invoices, read them and cancel the plan. The workspace must have opened a checkout before.
     *
     * Calls `POST /v1/billing/portal`.
     * @see https://opensend.sh/docs/sdk/billing/portal
     * @see https://opensend.sh/docs/api/billing/portal
     */
    portal: Record<string, never>
    /**
     * List invoices. What the workspace has been charged, newest first, up to 50 invoices. The list is empty when no payment provider is connected.
     *
     * Calls `GET /v1/billing/invoices`.
     * @see https://opensend.sh/docs/sdk/billing/invoices
     * @see https://opensend.sh/docs/api/billing/invoices
     */
    invoices: Record<string, never>
  }
  contacts: {
    /**
     * Add contact. Adds one person to the workspace, subscribed unless you say otherwise, and to the audiences you name. An address that is already a contact is refused: add that contact to an audience instead. A new address is refused with `contact_limit` once the workspace holds every contact its plan allows.
     *
     * Calls `POST /v1/contacts`.
     * @see https://opensend.sh/docs/sdk/contacts/create
     * @see https://opensend.sh/docs/api/contacts/create
     */
    create: {
      /** The address of the contact. A workspace holds an address once. */
      email: string
      /** The first name, used for `{{first_name}}` in broadcasts. */
      firstName?: string
      /** The last name, used for `{{last_name}}` in broadcasts. */
      lastName?: string
      /** `subscribed` or `unsubscribed`. Without it the contact is subscribed. */
      status?: 'subscribed' | 'unsubscribed'
      /** Values of your own, by name, such as `{ "plan": "pro" }`: text, numbers and true or false. Up to 50. */
      properties?: {
          [key: string]: string | number | boolean
        }
      /** The ids of the audiences to put the contact in. Without it, in none. */
      audienceIds?: string[]
      /** What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic left out follows its own default. */
      topics?: {
          [key: string]: 'opt_in' | 'opt_out'
        }
    }
    /**
     * List contacts. The people of the workspace, or of one audience, newest first, by address, name and status.
     *
     * Calls `GET /v1/contacts`.
     * @see https://opensend.sh/docs/sdk/contacts/list
     * @see https://opensend.sh/docs/api/contacts/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only the contacts in this audience. Without it, every contact of the workspace. */
      audienceId?: string
      /** Only contacts in this state: `subscribed` or `unsubscribed`. */
      status?: 'subscribed' | 'unsubscribed'
    }
    /**
     * Retrieve contact. One person, by id or by address, with their properties, the audiences they are in and what they chose for each topic.
     *
     * Calls `GET /v1/contacts/{id}`.
     * @see https://opensend.sh/docs/sdk/contacts/get
     * @see https://opensend.sh/docs/api/contacts/get
     */
    get: {
      /** The id of the contact, or their address. */
      id: string
    }
    /**
     * Update contact. Changes the name, the properties or the topic choices of a contact, or subscribes and unsubscribes them. It holds in every audience they are in.
     *
     * Calls `PATCH /v1/contacts/{id}`.
     * @see https://opensend.sh/docs/sdk/contacts/update
     * @see https://opensend.sh/docs/api/contacts/update
     */
    update: {
      /** The id of the contact, or their address. */
      id: string
      /** A new first name. */
      firstName?: string
      /** A new last name. */
      lastName?: string
      /** `subscribed` or `unsubscribed`. */
      status?: 'subscribed' | 'unsubscribed'
      /** Properties to set, by name. `null` removes one. The others stay as they are. A contact holds up to 50, and a change that would leave it with more is refused. */
      properties?: {
          [key: string]: string | number | boolean | null
        }
      /** Choices to set, by the id of the topic: `opt_in` or `opt_out`. `null` goes back to the default of the topic. The others stay as they are. */
      topics?: {
          [key: string]: 'opt_in' | 'opt_out' | null
        }
    }
    /**
     * Delete contact. Removes a person from the workspace and from every audience, for good.
     *
     * Calls `DELETE /v1/contacts/{id}`.
     * @see https://opensend.sh/docs/sdk/contacts/remove
     * @see https://opensend.sh/docs/api/contacts/remove
     */
    remove: {
      /** The id of the contact, or their address. */
      id: string
    }
  }
  contactProperties: {
    /**
     * Create contact property. Names a value every contact can hold, with its type and what to use when a contact has none. From then on a value of another type is refused, and broadcasts and automations fill `{{key}}` with the value or the fallback. A workspace takes 100 properties at most.
     *
     * Calls `POST /v1/contact-properties`.
     * @see https://opensend.sh/docs/sdk/contact-properties/create
     * @see https://opensend.sh/docs/api/contact-properties/create
     */
    create: {
      /** The name of the property, such as `plan`: letters, digits and underscores, not starting with a digit. */
      key: string
      /** What its values are: `string`, `number` or `boolean`. Without it, `string`. */
      type?: 'string' | 'number' | 'boolean'
      /** What fills `{{key}}` for a contact with no value, of the same type as the property. Without it, nothing. */
      fallback?: string | number | boolean | null
    }
    /**
     * List contact properties. The properties of the workspace, newest first, with their types and fallbacks.
     *
     * Calls `GET /v1/contact-properties`.
     * @see https://opensend.sh/docs/sdk/contact-properties/list
     * @see https://opensend.sh/docs/api/contact-properties/list
     */
    list: EventsListInput
    /**
     * Retrieve contact property. One property with its type and its fallback.
     *
     * Calls `GET /v1/contact-properties/{id}`.
     * @see https://opensend.sh/docs/sdk/contact-properties/get
     * @see https://opensend.sh/docs/api/contact-properties/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * Update contact property. Changes the fallback of a property. Its key and its type stay as they are.
     *
     * Calls `PATCH /v1/contact-properties/{id}`.
     * @see https://opensend.sh/docs/sdk/contact-properties/update
     * @see https://opensend.sh/docs/api/contact-properties/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** The new fallback, of the same type as the property, or `null` for none. */
      fallback: string | number | boolean | null
    }
    /**
     * Delete contact property. Deletes a property. The values contacts hold under its key stay on them, with no type and no fallback.
     *
     * Calls `DELETE /v1/contact-properties/{id}`.
     * @see https://opensend.sh/docs/sdk/contact-properties/remove
     * @see https://opensend.sh/docs/api/contact-properties/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  topics: {
    /**
     * Create topic. Makes a kind of mail readers can say yes or no to, such as product news. A broadcast, an email or the email of an automation that is sent on a topic only reaches the people who get that topic. A workspace takes 100 topics at most.
     *
     * Calls `POST /v1/topics`.
     * @see https://opensend.sh/docs/sdk/topics/create
     * @see https://opensend.sh/docs/api/topics/create
     */
    create: {
      /** A name for the topic, such as `Product news`. */
      name: string
      /** A line about what the topic is, shown to readers. */
      description?: string
      /** `opt_in` when contacts get the topic unless they say no, `opt_out` when they only get it after they say yes. Without it, `opt_in`. It cannot be changed later. */
      defaultSubscription?: 'opt_in' | 'opt_out'
      /** `public` or `private`. Without it, `public`. */
      visibility?: 'public' | 'private'
    }
    /**
     * List topics. The topics of the workspace, newest first. Name a contact to see what that contact gets.
     *
     * Calls `GET /v1/topics`.
     * @see https://opensend.sh/docs/sdk/topics/list
     * @see https://opensend.sh/docs/api/topics/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The id of a contact, or their address. Each topic then says in `subscription` what that contact chose, or its default. */
      contact?: string
    }
    /**
     * Retrieve topic. One topic with what holds for a contact who never chose.
     *
     * Calls `GET /v1/topics/{id}`.
     * @see https://opensend.sh/docs/sdk/topics/get
     * @see https://opensend.sh/docs/api/topics/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * Update topic. Changes the name, the description or who sees a topic. What holds for a contact who never chose cannot be changed.
     *
     * Calls `PATCH /v1/topics/{id}`.
     * @see https://opensend.sh/docs/sdk/topics/update
     * @see https://opensend.sh/docs/api/topics/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new name. */
      name?: string
      /** A new description. */
      description?: string
      /** `public` or `private`. */
      visibility?: 'public' | 'private'
    }
    /**
     * Delete topic. Deletes a topic. It is refused while something still sends on it: a broadcast that has not been sent, an email that waits for its time, or a step of an automation, in the copy you edit or the published one.
     *
     * Calls `DELETE /v1/topics/{id}`.
     * @see https://opensend.sh/docs/sdk/topics/remove
     * @see https://opensend.sh/docs/api/topics/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  suppressions: {
    /**
     * Suppress an address. Adds an address to the suppression list, so nothing is sent to it any more.
     *
     * Calls `POST /v1/suppressions`.
     * @see https://opensend.sh/docs/sdk/suppressions/create
     * @see https://opensend.sh/docs/api/suppressions/create
     */
    create: {
      /** The address to stop sending to. */
      email: string
    }
    /**
     * List suppressed addresses. The addresses the workspace does not send to: the ones that bounced, the ones that complained and the ones added by hand. Newest first, a page at a time: pass next as cursor for the following page.
     *
     * Calls `GET /v1/suppressions`.
     * @see https://opensend.sh/docs/sdk/suppressions/list
     * @see https://opensend.sh/docs/api/suppressions/list
     */
    list: {
      /** Only addresses that contain this text. */
      q?: string
      /** Only entries with this reason: `bounce`, `complaint` or `manual`. */
      reason?: 'bounce' | 'complaint' | 'manual'
      /** How many entries to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** The `next` value of the page before, to read the page after it. */
      cursor?: string
    }
    /**
     * Remove a suppressed address. Takes an address off the suppression list, so it can be sent to again. One whose `removable` is `false`, such as one that complained, is refused with `suppression_refused`.
     *
     * Calls `DELETE /v1/suppressions/{id}`.
     * @see https://opensend.sh/docs/sdk/suppressions/remove
     * @see https://opensend.sh/docs/api/suppressions/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  inbound: {
    /**
     * List received emails. The mail that arrived at the domains of the workspace, newest first. A test key may not read it.
     *
     * Calls `GET /v1/inbound`.
     * @see https://opensend.sh/docs/sdk/inbound/list
     * @see https://opensend.sh/docs/api/inbound/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** Only mail received on this domain. */
      domain?: string
    }
    /**
     * Retrieve received email. One received email with its text, its HTML and its attached files. A test key may not read it.
     *
     * Calls `GET /v1/inbound/{id}`.
     * @see https://opensend.sh/docs/sdk/inbound/get
     * @see https://opensend.sh/docs/api/inbound/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
    /**
     * List attachments. The files attached to one received email: the name, the type, the size and the state of each, and the links to each one that is stored. A link needs no key and works for 60 minutes, so it can be handed on. A test key may not read them.
     *
     * Calls `GET /v1/inbound/{id}/attachments`.
     * @see https://opensend.sh/docs/sdk/inbound/attachments
     * @see https://opensend.sh/docs/api/inbound/attachments
     */
    attachments: {
      /** The id of the item. */
      id: string
    }
    /**
     * Retrieve attachment. One file of a received email, with a link that downloads it while it is stored. The link needs no key and works for 60 minutes. A test key may not read it.
     *
     * Calls `GET /v1/inbound/{id}/attachments/{attachment}`.
     * @see https://opensend.sh/docs/sdk/inbound/attachment
     * @see https://opensend.sh/docs/api/inbound/attachment
     */
    attachment: {
      /** The id of the item. */
      id: string
      /** The id of one file of the email, such as `att_01_0`. */
      attachment: string
    }
    /**
     * Delete attachments. Deletes files of one received email and frees the storage they took. The email stays, and each file stays in its list with the state `removed`. A file named twice, or deleted before, changes nothing. A test key may not.
     *
     * Calls `PATCH /v1/inbound/{id}`.
     * @see https://opensend.sh/docs/sdk/inbound/update
     * @see https://opensend.sh/docs/api/inbound/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** The ids of files to delete. Each stays in `files` with the state `removed`, so the email still lists what arrived. */
      removeAttachments: string[]
    }
    /**
     * Delete received email. Deletes one received email with every file of it that is stored, and frees the storage they took. Nothing deletes received mail by itself. It still counts toward the received emails of its month. A test key may not.
     *
     * Calls `DELETE /v1/inbound/{id}`.
     * @see https://opensend.sh/docs/sdk/inbound/remove
     * @see https://opensend.sh/docs/api/inbound/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  inboxes: {
    /**
     * Create inbox. Gives one address of yours a shared inbox. From then on its mail is kept as threads, with labels, notes, drafts and a member who takes care of each. Mail that came before stays where it is.
     *
     * Calls `POST /v1/inboxes`.
     * @see https://opensend.sh/docs/sdk/inboxes/create
     * @see https://opensend.sh/docs/api/inboxes/create
     */
    create: {
      /** The address, such as `support@example.com`, on a verified domain of the workspace. */
      address: string
      /** What your team calls it, 64 characters at most. Without it, the address. */
      name?: string
      /** The name readers see beside the address, such as `Acme Support`. */
      fromName?: string
      /** Whether you forward its mail from a mailbox you already have, for a domain whose MX record stays with another provider. The inbox then gets an address to forward to, `receivingAddress`. Without it the domain has to receive here. */
      forwarding?: boolean
    }
    /**
     * List inboxes. The inboxes of the workspace, newest first, with how many threads are unread in each.
     *
     * Calls `GET /v1/inboxes`.
     * @see https://opensend.sh/docs/sdk/inboxes/list
     * @see https://opensend.sh/docs/api/inboxes/list
     */
    list: EventsListInput
    /**
     * Retrieve inbox. One inbox with its labels and its agent.
     *
     * Calls `GET /v1/inboxes/{id}`.
     * @see https://opensend.sh/docs/sdk/inboxes/get
     * @see https://opensend.sh/docs/api/inboxes/get
     */
    get: {
      /** The id of the inbox, or its address. */
      id: string
    }
    /**
     * Update inbox. Changes the name, the sender name or the agent of an inbox, turns forwarding to it on or off, and blocks or lets in senders. The address stays: make another inbox for another address.
     *
     * Calls `PATCH /v1/inboxes/{id}`.
     * @see https://opensend.sh/docs/sdk/inboxes/update
     * @see https://opensend.sh/docs/api/inboxes/update
     */
    update: {
      /** The id of the inbox, or its address. */
      id: string
      /** What your team calls it, 64 characters at most. */
      name?: string
      /** The name readers see beside the address. `null` leaves only the address. */
      fromName?: string | null
      /** The agent that sorts new mail and drafts answers, a language model reached through OpenRouter in the hosted service. It sends nothing. What you leave out stays as it is. */
      agent?: {
          /** What to do with new mail, in your own words, 4,000 characters at most. `null` turns the agent off. */
          instructions?: string | null
          /** How its drafts sound. `null` leaves that to it. */
          tone?: 'concise_professional' | 'concise_casual' | 'expanded_professional' | 'expanded_casual' | null
          /** Everything it may do. It never sends: an answer or a forward waits as a draft. An empty list turns it off. */
          actions?: Array<'draft_reply' | 'forward_thread' | 'add_labels' | 'assign_thread' | 'mark_as_spam' | 'archive' | 'move_to_trash'>
        }
      /** `true` gives it an address to forward your mail to, `receivingAddress`. `false` closes that address, and `true` later makes a new one. */
      forwarding?: boolean
      /** Senders to block: addresses, or a whole domain with its subdomains, as `@example.com`. Their new mail goes to Spam. */
      block?: string[]
      /** Senders to let in again, written as they are in `blocked`. */
      unblock?: string[]
    }
    /**
     * Delete inbox. Deletes an inbox for good, with its threads, labels, notes and drafts and the files that were sent from it. Its emails stay, and new mail to the address still arrives, except on a subdomain of a server of one's own with Cloudflare Email.
     *
     * Calls `DELETE /v1/inboxes/{id}`.
     * @see https://opensend.sh/docs/sdk/inboxes/remove
     * @see https://opensend.sh/docs/api/inboxes/remove
     */
    remove: {
      /** The id of the inbox, or its address. */
      id: string
    }
  }
  labels: {
    /**
     * Create label. Makes a label for the threads of one inbox, such as Billing. An inbox takes 100 labels at most, and `inboxes.get` lists them.
     *
     * Calls `POST /v1/inboxes/{id}/labels`.
     * @see https://opensend.sh/docs/sdk/labels/create
     * @see https://opensend.sh/docs/api/labels/create
     */
    create: {
      /** The id of the inbox, or its address. */
      id: string
      /** The name of the label, 64 characters at most. No two labels share one. */
      name: string
      /** Its colour, as a hex colour such as `#2563EB`. Without it one is picked. */
      color?: string
    }
    /**
     * Update label. Changes the name or the colour of a label, on every thread that has it.
     *
     * Calls `PATCH /v1/inboxes/{id}/labels/{label}`.
     * @see https://opensend.sh/docs/sdk/labels/update
     * @see https://opensend.sh/docs/api/labels/update
     */
    update: {
      /** The id of the inbox, or its address. */
      id: string
      /** The id of the label. */
      label: string
      /** The new name. */
      name?: string
      /** The new colour, as a hex colour such as `#2563EB`. */
      color?: string
    }
    /**
     * Delete label. Deletes a label and takes it off every thread. The threads stay.
     *
     * Calls `DELETE /v1/inboxes/{id}/labels/{label}`.
     * @see https://opensend.sh/docs/sdk/labels/remove
     * @see https://opensend.sh/docs/api/labels/remove
     */
    remove: {
      /** The id of the inbox, or its address. */
      id: string
      /** The id of the label. */
      label: string
    }
  }
  threads: {
    /**
     * List threads. The threads of your inboxes, the one that was active last first. Search their emails with `q`, or narrow them by inbox, folder, label, assignee and whether they were read.
     *
     * Calls `GET /v1/threads`.
     * @see https://opensend.sh/docs/sdk/threads/list
     * @see https://opensend.sh/docs/api/threads/list
     */
    list: {
      /** Words to look for in the emails of a thread. `"two words"` is a phrase and `-word` leaves out. Also `from:`, `to:`, `cc:`, `bcc:`, `label:`, `in:inbox`, `is:unread`, `has:attachment`, `after:2026-12-01` and `before:2026-12-31`. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only threads of this inbox, by its id or its address. */
      inbox?: string
      /** Only this folder. `sent` has every thread you wrote in. Without it you get `inbox`, or `inbox`, `archive` and `sent` once you search or filter by label or assignee. */
      folder?: 'inbox' | 'archive' | 'sent' | 'spam' | 'trash'
      /** Only threads with this label, by its id or its name. */
      label?: string
      /** Only threads that are `read`, or that are `unread`. */
      status?: 'read' | 'unread'
      /** Only threads this member takes care of, by their id or address. `none` for those nobody does. */
      assignee?: string
    }
    /**
     * Retrieve thread. One thread with the notes of your team and the drafts that wait in it. `threads.emails` answers its emails.
     *
     * Calls `GET /v1/threads/{id}`.
     * @see https://opensend.sh/docs/sdk/threads/get
     * @see https://opensend.sh/docs/api/threads/get
     */
    get: {
      /** The id of the thread. */
      id: string
    }
    /**
     * List the emails of a thread. What was received and sent in one thread, oldest first, each with its text, its HTML and links to its files. When they are very long, the older ones of the page come without their text and say so. Reading them this way marks nothing as read.
     *
     * Calls `GET /v1/threads/{id}/emails`.
     * @see https://opensend.sh/docs/sdk/threads/emails
     * @see https://opensend.sh/docs/api/threads/emails
     */
    emails: {
      /** How many emails to return, from 1 to 50. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The id of the thread. */
      id: string
    }
    /**
     * Reply in a thread. Answers an email from the address of its inbox and keeps the answer in the thread. It goes to who wrote it, or to the address they asked for answers at. To let somebody read it first, make a draft instead.
     *
     * Calls `POST /v1/threads/{id}/reply`.
     * @see https://opensend.sh/docs/sdk/threads/reply
     * @see https://opensend.sh/docs/api/threads/reply
     */
    reply: {
      /** The id of the thread. */
      id: string
      /** The id of the email of the thread it is about. Without it, the newest one you received, or the newest one while you received none. */
      email?: string
      /** Answers everyone on the email, not only who wrote it. */
      replyAll?: boolean
      /** Who gets a copy: one address, or a list. */
      cc?: string | string[]
      /** Who gets a copy without the others seeing: one address, or a list. */
      bcc?: string | string[]
      /** What you write, as HTML. */
      html?: string
      /** What you write, as plain text. With `html`, or alone. */
      text?: string
      /** Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread. */
      headers?: {
          [key: string]: string
        }
      /** The subject line. Without it, the one of the thread after `Re:`. */
      subject?: string
      /** Files to attach. Up to 10, and 10 MB together. */
      attachments?: EmailsSendInputAttachments[]
      /** A key of your own. A repeat with the same key within a day answers with the first result and sends nothing. */
      idempotencyKey?: string
    }
    /**
     * Forward an email of a thread. Sends an email of a thread on to somebody else from the address of its inbox, under what you write, with its files. The forward stays in the thread, and so does an answer to it. It passes on what the email says, so it needs `emails:read` too.
     *
     * Calls `POST /v1/threads/{id}/forward`.
     * @see https://opensend.sh/docs/sdk/threads/forward
     * @see https://opensend.sh/docs/api/threads/forward
     */
    forward: {
      /** The id of the thread. */
      id: string
      /** The id of the email of the thread it is about. Without it, the newest one you received, or the newest one while you received none. */
      email?: string
      /** Who it goes to: one address, or a list. */
      to: string | string[]
      /** Who gets a copy: one address, or a list. */
      cc?: string | string[]
      /** Who gets a copy without the others seeing: one address, or a list. */
      bcc?: string | string[]
      /** What you write, as HTML. */
      html?: string
      /** What you write, as plain text. With `html`, or alone. */
      text?: string
      /** Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread. */
      headers?: {
          [key: string]: string
        }
      /** The subject line. Without it, the one of the thread after `Fwd:`. */
      subject?: string
      /** Whether the files of the email go along. They do unless you say `false`. */
      withFiles?: boolean
      /** Files to attach. Up to 10, and 10 MB together. */
      attachments?: EmailsSendInputAttachments[]
      /** A key of your own. A repeat with the same key within a day answers with the first result and sends nothing. */
      idempotencyKey?: string
    }
    /**
     * Update thread. Moves a thread to another folder, marks it as read or unread, changes its labels or gives it to a member. What you leave out stays as it is.
     *
     * Calls `PATCH /v1/threads/{id}`.
     * @see https://opensend.sh/docs/sdk/threads/update
     * @see https://opensend.sh/docs/api/threads/update
     */
    update: {
      /** The id of the thread. */
      id: string
      /** Where to move it. What is in the trash is deleted after 30 days. */
      folder?: 'inbox' | 'archive' | 'spam' | 'trash'
      /** Marks every email in it as read, or as unread. */
      read?: boolean
      /** The labels it should have in place of those it has, by id or name. */
      labels?: string[]
      /** Labels to add, by id or name. */
      addLabels?: string[]
      /** Labels to take off, by id or name. */
      removeLabels?: string[]
      /** The member who takes care of it, by their id or address. `null` for nobody. */
      assignee?: string | null
    }
    /**
     * Delete thread. Deletes a thread at once and for good, with its notes, its drafts and the files that were sent from it. To be able to bring it back for 30 days, move it to the trash with `threads.update` instead. Its emails stay among the sent and the received ones.
     *
     * Calls `DELETE /v1/threads/{id}`.
     * @see https://opensend.sh/docs/sdk/threads/remove
     * @see https://opensend.sh/docs/api/threads/remove
     */
    remove: {
      /** The id of the thread. */
      id: string
    }
  }
  notes: {
    /**
     * Add note. Writes a note on a thread for your team. The people you write with never see it, and it is never sent.
     *
     * Calls `POST /v1/threads/{id}/notes`.
     * @see https://opensend.sh/docs/sdk/notes/create
     * @see https://opensend.sh/docs/api/notes/create
     */
    create: {
      /** The id of the thread. */
      id: string
      /** What to note, 10,000 characters at most. */
      text: string
    }
    /**
     * Delete note. Deletes a note from a thread.
     *
     * Calls `DELETE /v1/threads/{id}/notes/{note}`.
     * @see https://opensend.sh/docs/sdk/notes/remove
     * @see https://opensend.sh/docs/api/notes/remove
     */
    remove: {
      /** The id of the thread. */
      id: string
      /** The id of the note. */
      note: string
    }
  }
  drafts: {
    /**
     * Create draft. Writes an email for your team to look at before it is sent: a new one from an inbox, or an answer or a forward of an email in a thread. An email has one unsent reply at a time, so when somebody started it you get theirs back, unchanged.
     *
     * Calls `POST /v1/drafts`.
     * @see https://opensend.sh/docs/sdk/drafts/create
     * @see https://opensend.sh/docs/api/drafts/create
     */
    create: {
      /** The inbox it is sent from, by id or address. Needed for a new email, and known from `email` otherwise. */
      inbox?: string
      /** The id of the email of a thread that it answers or forwards. */
      email?: string
      /** `reply` or `forward` when you give `email`, and `new` when you do not. */
      kind?: 'new' | 'reply' | 'forward'
      /** Makes a reply go to everyone on the email, not only to who wrote it. */
      replyAll?: boolean
      /** Who it goes to. A reply without it goes to who wrote the email. */
      to?: string | string[]
      /** Who gets a copy. */
      cc?: string | string[]
      /** Who gets a copy without the others seeing. */
      bcc?: string | string[]
      /** The subject line. A reply or a forward without it keeps the one of the thread. */
      subject?: string
      /** The text as HTML. */
      html?: string
      /** The text as plain text. */
      text?: string
      /** Files to keep with it. Up to 10, and 10 MB together. */
      attachments?: EmailsSendInputAttachments[]
      /** For a forward: whether the files of the email go along. They do unless you say `false`. */
      withFiles?: boolean
      /** A key of your own. A repeat with the same key within a day answers with the first result. */
      idempotencyKey?: string
    }
    /**
     * List drafts. The drafts that were not sent yet, the one that changed last first.
     *
     * Calls `GET /v1/drafts`.
     * @see https://opensend.sh/docs/sdk/drafts/list
     * @see https://opensend.sh/docs/api/drafts/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only drafts of this inbox, by its id or its address. */
      inbox?: string
    }
    /**
     * Retrieve draft. One draft with its text and its files. One that was sent is still there, and `sentId` names the email it became.
     *
     * Calls `GET /v1/drafts/{id}`.
     * @see https://opensend.sh/docs/sdk/drafts/get
     * @see https://opensend.sh/docs/api/drafts/get
     */
    get: {
      /** The id of the draft. */
      id: string
    }
    /**
     * Update draft. Changes a draft that was not sent yet. What you leave out stays as it is.
     *
     * Calls `PATCH /v1/drafts/{id}`.
     * @see https://opensend.sh/docs/sdk/drafts/update
     * @see https://opensend.sh/docs/api/drafts/update
     */
    update: {
      /** The id of the draft. */
      id: string
      /** Who it goes to, in place of who it went to. */
      to?: string | string[]
      /** Who gets a copy. */
      cc?: string | string[]
      /** Who gets a copy without the others seeing. */
      bcc?: string | string[]
      /** The subject line. */
      subject?: string
      /** The text as HTML. `html` and `text` replace each other: give both to keep both. */
      html?: string | null
      /** The text as plain text. */
      text?: string | null
      /** All the files it should have: `{ "id": "file_01" }` keeps one it has, and a new one is given like any attachment. */
      attachments?: Array<{
          /** The id of a file it has. */
          id: string
        } | EmailsSendInputAttachments>
      /** For a forward: whether the files of the email go along. They do unless you say `false`. */
      withFiles?: boolean
      /** The `updatedAt` of the draft as you read it. When somebody changed the draft since, nothing happens and you get `draft_changed`. */
      updatedAt?: string
    }
    /**
     * Delete draft. Deletes a draft that was not sent yet, with its files.
     *
     * Calls `DELETE /v1/drafts/{id}`.
     * @see https://opensend.sh/docs/sdk/drafts/remove
     * @see https://opensend.sh/docs/api/drafts/remove
     */
    remove: {
      /** The id of the draft. */
      id: string
    }
    /**
     * Send draft. Sends a draft from the address of its inbox. It needs an address to go to and a text, and a new email needs a subject. A reply or a forward without one gets the subject of its thread. A forward takes the email it is about along, with its files unless `withFiles` is `false`, and needs `emails:read` too.
     *
     * Calls `POST /v1/drafts/{id}/send`.
     * @see https://opensend.sh/docs/sdk/drafts/send
     * @see https://opensend.sh/docs/api/drafts/send
     */
    send: {
      /** The id of the draft. */
      id: string
      /** Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread. */
      headers?: {
          [key: string]: string
        }
      /** The `updatedAt` of the draft as you read it. When somebody changed the draft since, nothing happens and you get `draft_changed`. */
      updatedAt?: string
      /** A key of your own. A repeat with the same key within a day answers with the first result. */
      idempotencyKey?: string
    }
    /**
     * Write draft text. Has a model write the text of an email from what you ask for, in the tone of the inbox. For an answer it reads the thread first. Nothing is saved and nothing is sent: put the text into a draft yourself.
     *
     * Calls `POST /v1/drafts/write`.
     * @see https://opensend.sh/docs/sdk/drafts/write
     * @see https://opensend.sh/docs/api/drafts/write
     */
    write: {
      /** The inbox a new email is sent from, by its id or its address. */
      inbox?: string
      /** The id of the email of a thread that it answers, in place of `inbox`. */
      email?: string
      /** What the email should say, in your own words, 2,000 characters at most. */
      prompt: string
      /** What you have so far, to change or go on with. 10,000 characters at most. */
      text?: string
    }
  }
  logs: {
    /**
     * List logs. Every request an API key has made, newest first, by method, outcome and time.
     *
     * Calls `GET /v1/logs`.
     * @see https://opensend.sh/docs/sdk/logs/list
     * @see https://opensend.sh/docs/api/logs/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time. */
      range?: 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
      /** The first day of a `custom` period, as a date such as `2026-11-01`. */
      from?: string
      /** The last day of a `custom` period, as a date such as `2026-11-30`. */
      to?: string
      /** Only requests with this HTTP verb. */
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
      /** Only requests that ended this way: `success`, `client_error` or `server_error`. */
      outcome?: 'success' | 'client_error' | 'server_error'
      /** Only requests made with this API key. */
      keyId?: string
      /** Only requests that made or changed the thing with this id, such as an email. */
      resourceId?: string
      /** Only MCP requests that called this tool. */
      tool?: string
    }
    /**
     * Retrieve log. One request: what was asked, what was answered and how long it took.
     *
     * Calls `GET /v1/logs/{id}`.
     * @see https://opensend.sh/docs/sdk/logs/get
     * @see https://opensend.sh/docs/api/logs/get
     */
    get: {
      /** The id of the item. */
      id: string
    }
  }
  workspace: {
    /**
     * Retrieve workspace. The workspace this credential acts for: its plan, every limit with what is used, and who is asking.
     *
     * Calls `GET /v1/workspace`.
     * @see https://opensend.sh/docs/sdk/workspace/get
     * @see https://opensend.sh/docs/api/workspace/get
     */
    get: Record<string, never>
    /**
     * Update workspace. Renames the workspace, sets or removes its picture, sets where invoices go, sets the reply address its messages get by default, or replaces the page a recipient sees after they unsubscribe.
     *
     * Calls `PATCH /v1/workspace`.
     * @see https://opensend.sh/docs/sdk/workspace/update
     * @see https://opensend.sh/docs/api/workspace/update
     */
    update: {
      /** A new name for the workspace. */
      name?: string
      /** A new picture for the workspace: the content of a square WebP file in base64, at most 256 by 256 pixels and 64 KB. `null` removes the picture. */
      image?: string | null
      /** How the unsubscribe page should look. Send every field of it. */
      unsubscribePage?: WorkspaceGetOutputUnsubscribePage
      /** Where invoices and billing notices should go. */
      billingEmail?: string
      /** The address replies go to when a message names none and its template has none: every email, broadcast and automation step of the workspace. Empty to have none. */
      replyTo?: '' | string
      /** Kept so that programs written before 2026-12-12 still work, and it changes nothing: every image and font of your templates and broadcasts is copied, and mail links only the copy. */
      hostImages?: boolean
    }
  }
  members: {
    /**
     * Invite member. Invites a person to the workspace by email, with the role they will hold. The invitation counts toward the `members` limit of the plan at once, and the person can join with it for 7 days.
     *
     * Calls `POST /v1/members`.
     * @see https://opensend.sh/docs/sdk/members/invite
     * @see https://opensend.sh/docs/api/members/invite
     */
    invite: {
      /** The address to invite. */
      email: string
      /** The name of the person, shown until they sign in. */
      name?: string
      /** What they may do: `admin`, `member` or `viewer`. Without it they join as a member. */
      role?: 'admin' | 'member' | 'viewer'
    }
    /**
     * List members. The people in the workspace and the invitations still waiting for an answer.
     *
     * Calls `GET /v1/members`.
     * @see https://opensend.sh/docs/sdk/members/list
     * @see https://opensend.sh/docs/api/members/list
     */
    list: {
      /** Text to search for. Only items that contain it are returned. */
      q?: string
      /** How many items to return, from 1 to 100. Without it you get 25. */
      limit?: number
      /** How many items to skip. Use it with `limit` to read the next page. */
      offset?: number
      /** The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile. */
      after?: string
      /** The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both. */
      before?: string
      /** Only members with this role. */
      role?: 'owner' | 'admin' | 'member' | 'viewer'
      /** Only members in this state: `active` or `invited`. */
      status?: 'active' | 'invited'
    }
    /**
     * Update member. Changes the role of a person, or sends an invitation again. A new role that cannot make API keys signs out the programs the person signed in.
     *
     * Calls `PATCH /v1/members/{id}`.
     * @see https://opensend.sh/docs/sdk/members/update
     * @see https://opensend.sh/docs/api/members/update
     */
    update: {
      /** The id of the item. */
      id: string
      /** A new role: `admin`, `member` or `viewer`. */
      role?: 'admin' | 'member' | 'viewer'
      /** Send the invitation again, which gives the person 7 days from now to join. Only for someone who has not joined yet. */
      resend?: boolean
    }
    /**
     * Remove member. Removes a person, or withdraws an invitation, from the workspace. When an invitation that is still open is withdrawn, the invited address gets an email that says so. The owner cannot be removed. The programs the person signed in are signed out, and an API key they made by hand keeps working.
     *
     * Calls `DELETE /v1/members/{id}`.
     * @see https://opensend.sh/docs/sdk/members/remove
     * @see https://opensend.sh/docs/api/members/remove
     */
    remove: {
      /** The id of the item. */
      id: string
    }
  }
  server: {
    /**
     * Retrieve server settings. The settings of a server a team hosts itself: whether anybody may sign up, and what each workspace on it may use.
     *
     * Calls `GET /v1/server`.
     * @see https://opensend.sh/docs/sdk/server/get
     * @see https://opensend.sh/docs/api/server/get
     */
    get: Record<string, never>
    /**
     * Inspect how the server sends. How a server a team hosts itself sends email: with the engine on the server, or through Nextmail, OpenEmail, Cloudflare Email or Amazon SES. It says whether a key is saved and never the key. Only the owner of the server, signed in, is told how many domains it holds, and on our cloud it says the email goes through Nextmail.
     *
     * Calls `GET /v1/server/sending`.
     * @see https://opensend.sh/docs/sdk/server/inspect
     * @see https://opensend.sh/docs/api/server/inspect
     */
    inspect: Record<string, never>
  }
  account: {
    /**
     * Retrieve account. Who is asking and every workspace they can open. A workspace a person was invited to is not one of them until they join it.
     *
     * Calls `GET /v1/account`.
     * @see https://opensend.sh/docs/sdk/account/get
     * @see https://opensend.sh/docs/api/account/get
     */
    get: Record<string, never>
  }
  methods: {
    /**
     * List methods. Everything this API can do: each method with its route, its tool name, the scope it needs and a sample input.
     *
     * Calls `GET /v1/methods`.
     * @see https://opensend.sh/docs/sdk/methods/list
     * @see https://opensend.sh/docs/api/methods/list
     */
    list: {
      /** Only the methods of this group. */
      namespace?: 'emails' | 'broadcasts' | 'audiences' | 'templates' | 'automations' | 'metrics' | 'domains' | 'apiKeys' | 'webhooks' | 'logs' | 'workspace' | 'members' | 'methods' | 'account' | 'inbound' | 'contacts' | 'billing' | 'ask' | 'suppressions' | 'runs' | 'events' | 'imports' | 'topics' | 'contactProperties' | 'images' | 'server' | 'inboxes' | 'labels' | 'threads' | 'drafts' | 'notes'
    }
  }
  ask: {
    /**
     * Ask the assistant. Answers a question about the workspace by looking it up with the methods of this API. The question can carry files, such as a list of contacts, an email or a screenshot. A change is never carried out by asking: the answer holds the change it proposes, and sending that back as run carries it out.
     *
     * Calls `POST /v1/ask`.
     * @see https://opensend.sh/docs/sdk/ask/send
     * @see https://opensend.sh/docs/api/ask/send
     */
    send: {
      /** The conversation so far, oldest first. The last message is the question. */
      messages: Array<{
          /** Who said it: `user` or `assistant`. */
          role: 'user' | 'assistant'
          /** What was said. */
          text: string
          /** Files that go with the question, on the last message only: text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML, `.eml`) of up to 1 MB, PNG, JPEG, WebP or GIF images of up to 3 MB, and PDFs with text and Excel spreadsheets (`.xlsx`) of up to 3 MB, read as their text, 6 MB together. They are read for this question and not kept. */
          files?: Array<{
              /** The name of the file, such as `contacts.csv`. The model is shown it. */
              name: string
              /** The media type of the file, such as `text/csv` or `image/png`. Without it, or when it is not a type the assistant reads, the type is taken from the end of the name. */
              type?: string
              /** The file, encoded as Base64. */
              content: string
            }>
        }>
      /** The screen the person is on, so the answer can be about it. */
      page?: string
      /** A change the assistant proposed and the person confirmed. With it the change is made and no model is asked. */
      run?: {
          /** The name of the method to run, such as `domains.create`. */
          call: string
          /** The input for that method. Leave it out when you send `batch`. */
          input?: {
              [key: string]: unknown
            }
          /** The inputs of a batch the assistant proposed, in its order, in place of `input`. The method is run once for each, and the answer says which were refused. */
          batch?: Array<{
              [key: string]: unknown
            }>
        }
    }
  }
}

export interface OpenSendOutputs {
  emails: {
    /** Send email. Sends one email to up to fifty addresses, from an address on a verified domain of the workspace. Each address counts as one email of the month. Past the limit a paid plan charges for each, and any other refuses with `email_limit`. It takes cc, bcc, a reply address, headers, tags, attachments, a published template with its variables and a time to send at. With a topic it goes only to the addresses that get that topic, and is kept as `failed` when none does. With a time to send at as well, the topic is checked again then, and the email goes out up to a minute later. With an idempotency key (the field, or the Idempotency-Key header) a repeat within a day answers with the first email. Sent with a test key, or to test addresses only, the email belongs to the sandbox: its `mode` is `test`, it reaches nobody and what happens to it is simulated. With a live key, test addresses and real ones in one email are refused with `sandbox_mixed`. */
    send: {
      object: 'email'
      /** The id of the email. */
      id: string
      /** The sender. */
      from: string
      /** Who the email is for. */
      to: string[]
      /** The subject line. */
      subject: string
      /** Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts. */
      status: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled'
      /** `live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated. */
      mode: 'live' | 'test'
      /** The domain it was sent from. */
      domain: string
      /** Who got a copy. */
      cc: string[]
      /** Who got a copy without the others seeing. */
      bcc: string[]
      /** The address replies go to, or `null`. */
      replyTo: string | null
      /** The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does. */
      topicId: string | null
      /** When it is due to be sent, or `null` for an email sent at once. */
      scheduledAt: string | null
      /** When the API accepted the email. */
      createdAt: string
      /** The message as HTML, or `null`. */
      html: string | null
      /** The message as plain text, or `null`. */
      text: string | null
      /** The extra headers you sent, by name. */
      headers: {
          [key: string]: string
        }
      /** The tags you sent, by name. */
      tags: {
          [key: string]: string
        }
      /** The files that were attached. Their content is not kept. */
      attachments: EmailsSendOutputAttachments[]
      /** The id of the template it was built from, or `null`. */
      templateId: string | null
      /** The automation run that sent it, or `null` for an email you sent yourself. */
      automation: {
          /** The id of the automation. */
          id: string
          /** The id of the run. */
          runId: string
          /** The id of the step that sent it. */
          stepId: string
        } | null
      /** What has happened to the email, oldest first. */
      events: EmailsSendOutputEvents[]
    }
    /** Send emails in a batch. Sends up to a hundred emails in one request. Every email is checked first and one that is refused refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the refused one is listed with its reason. Either way, a malformed field in any email refuses the whole batch, and so does a plan that stops at its limit and has no room for all of it, with `email_limit`. After that each email is accepted or refused by itself, and the answer says which. An email on a topic that none of its addresses gets refuses nothing: it is kept as `failed`, with the code `topic_opted_out` in its entry. */
    batch: {
      object: 'list'
      /** One entry for each email you sent, in the same order. */
      data: Array<{
          /** The position of this email in the list you sent, from 0. */
          index: number
          /** The id of the email, or `null` when it was refused. An email that nobody on its topic gets is not refused: it is kept, so it has an id. */
          id: string | null
          /** The status of the email, or `null` when it was refused. `failed` for an email that was kept and not sent, because nobody it was for gets its topic. */
          status: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled' | null
          /** `live` for a real email, `test` for an email of the sandbox, or `null` when it was refused. */
          mode: 'live' | 'test' | null
          /** Why it was refused, or why it was kept as `failed` and not sent. `null` for an email that was accepted. */
          error: {
              /** The code of the refusal, or `topic_opted_out` for an email that was kept as `failed`. */
              code: string
              /** The reason in words. */
              message: string
            } | null
        }>
      /** How many were accepted. */
      sent: number
      /** How many were refused, or kept as `failed` because nobody on their topic gets them. */
      failed: number
    }
    /** Reschedule email. Moves an email that is still scheduled to another time, at most 30 days ahead. */
    update: OpenSendOutputs['emails']['send']
    /** Cancel email. Cancels an email that is still scheduled, so it is never sent. */
    cancel: OpenSendOutputs['emails']['send']
    /** Retrieve email. One email with its body and every event that has happened to it. */
    get: {
      object: 'email'
      /** The id of the email. */
      id: string
      /** The sender. */
      from: string
      /** Who the email is for. */
      to: string[]
      /** The subject line. */
      subject: string
      /** Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts. */
      status: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled'
      /** `live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated. */
      mode: 'live' | 'test'
      /** The domain it was sent from. */
      domain: string
      /** Who got a copy. */
      cc: string[]
      /** Who got a copy without the others seeing. */
      bcc: string[]
      /** The address replies go to, or `null`. */
      replyTo: string | null
      /** The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does. */
      topicId: string | null
      /** When it is due to be sent, or `null` for an email sent at once. */
      scheduledAt: string | null
      /** When the API accepted the email. */
      createdAt: string
      /** The message as HTML, or `null`. */
      html: string | null
      /** The message as plain text, or `null`. */
      text: string | null
      /** The extra headers you sent, by name. */
      headers: {
          [key: string]: string
        }
      /** The tags you sent, by name. */
      tags: {
          [key: string]: string
        }
      /** The files that were attached. Their content is not kept. */
      attachments: EmailsSendOutputAttachments[]
      /** The id of the template it was built from, or `null`. */
      templateId: string | null
      /** The automation run that sent it, or `null` for an email you sent yourself. */
      automation: {
          /** The id of the automation. */
          id: string
          /** The id of the run. */
          runId: string
          /** The id of the step that sent it. */
          stepId: string
        } | null
      /** What has happened to the email, oldest first. */
      events: EmailsSendOutputEvents[]
      /** The id of the thread the email is in, or `null` when no inbox has it. */
      threadId: string | null
    }
    /** List emails. The emails the workspace has sent, newest first, by status, time and search. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'email'
          /** The id of the email. */
          id: string
          /** The sender. */
          from: string
          /** Who the email is for. */
          to: string[]
          /** The subject line. */
          subject: string
          /** Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts. */
          status: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled'
          /** `live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated. */
          mode: 'live' | 'test'
          /** The domain it was sent from. */
          domain: string
          /** Who got a copy. */
          cc: string[]
          /** Who got a copy without the others seeing. */
          bcc: string[]
          /** The address replies go to, or `null`. */
          replyTo: string | null
          /** The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does. */
          topicId: string | null
          /** When it is due to be sent, or `null` for an email sent at once. */
          scheduledAt: string | null
          /** When the API accepted the email. */
          createdAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
  }
  broadcasts: {
    /** Create broadcast. Creates a draft broadcast for one audience, written as `html`, built from blocks with `design`, or begun from a ready-made template with `starter`. Nothing is sent until you send it. */
    create: {
      object: 'broadcast'
      /** The id of the broadcast. */
      id: string
      /** The name of the broadcast. Recipients never see it. */
      name: string
      /** The subject line. */
      subject: string
      /** The id of the audience it goes to. */
      audienceId: string
      /** The name of that audience. */
      audienceName: string
      /** The id of the topic it is sent on, or `null`. On a topic it only reaches the contacts who get that topic. */
      topicId: string | null
      /** `draft` until it is sent or scheduled, `scheduled` until its time, `sending` while it goes out, `sent` after that. */
      status: 'draft' | 'scheduled' | 'sent' | 'sending'
      /** Why it is not going on right now, or `null`. `limit` means the plan has no marketing emails left this month. It goes on by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `service` means the service that sends takes none of it for now, such as at its limit for a day, and `pausedDetail` says more. It goes on by itself once that service does. `sender` means the domain of its sender is not verified. It goes on once it is, and after a day whoever is left counts in `failed`. */
      pausedReason: 'limit' | 'service' | 'sender' | null
      /** What the service that sends said about it while `pausedReason` is `service`. Empty when there is nothing to add. */
      pausedDetail: string
      /** When it starts sending, or `null` when no time is set. */
      scheduledAt: string | null
      /** When the last message was handed over, or `null`. */
      sentAt: string | null
      /** Before it sends, how many people are subscribed to its audience. Once it starts sending, how many messages it has handed over. */
      recipients: number
      /** How many messages were delivered. */
      delivered: number
      /** How many could not be sent. */
      failed: number
      /** Why the last of those could not be sent. Empty while there is none. */
      failedDetail: string
      /** The sender, such as `Acme <news@mail.example.com>`. */
      from: string
      /** The address replies go to. Empty when it is the default of the workspace, or the sender when there is none. */
      replyTo: string
      /** Whether the opens of its messages are counted. On unless it was switched off. */
      openTracking: boolean
      /** Whether the clicks in its messages are counted. On unless it was switched off. */
      clickTracking: boolean
      /** The HTML of the message, or `null`. */
      html: string | null
      /** The plain text of the message, or `null`. */
      text: string | null
      /** The blocks the broadcast is built from, or `null` for a broadcast written as HTML. When it is set, `html` and `text` are made from it. */
      design: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateOutputDesignBody[]
        } | null
      /** When the broadcast was made. */
      createdAt: string
    }
    /** Update broadcast. Changes the name, audience, topic, subject, sender, reply address or message of a broadcast that has not started sending. A scheduled one keeps its time. */
    update: OpenSendOutputs['broadcasts']['create']
    /** Edit broadcast design. Changes single blocks of a broadcast built from blocks, in place of sending its whole design, while it is a draft or scheduled: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. It takes the operations `templates.edit` takes. They run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again, and the audience, the recipients and the schedule stay as they are. */
    edit: OpenSendOutputs['broadcasts']['create']
    /** Send broadcast. Sends a broadcast now, or at `scheduledAt`, to everyone subscribed to its audience. It is refused without a subject or a message, with a sender not on a verified domain, when nobody is subscribed, or when the plan stops at its limit and has too few emails left this month. A paid plan charges for the ones past it. Sending a scheduled one again replaces its time, and deleting a broadcast is the only way to stop it. */
    send: OpenSendOutputs['broadcasts']['create']
    /** Send test of broadcast. Sends the broadcast as it is saved now to the addresses you give, with "[Test]" before the subject, and leaves the broadcast as it is. It needs a sender, a subject and a message, and it is a real email that counts as one. Only `{{first_name}}`, `{{last_name}}`, `{{email}}` and `{{unsubscribe_url}}` are filled in, and the names and the link are empty unless the first address is a contact of the audience and the key may read contacts, which one with sending access may not. A test key may send it to test addresses only, and the email is then simulated. */
    test: OpenSendOutputs['emails']['send']
    /** Duplicate broadcast. Copies a broadcast into a new draft: its audience, topic, sender, reply address, subject and message. It works on one that was already sent, and the copy is not scheduled. */
    duplicate: OpenSendOutputs['broadcasts']['create']
    /** Retrieve broadcast. One broadcast with its audience, its schedule and how many it reached. */
    get: OpenSendOutputs['broadcasts']['create']
    /** List broadcasts. The broadcasts of the workspace, newest first, by status and audience. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'broadcast'
          /** The id of the broadcast. */
          id: string
          /** The name of the broadcast. Recipients never see it. */
          name: string
          /** The subject line. */
          subject: string
          /** The id of the audience it goes to. */
          audienceId: string
          /** The name of that audience. */
          audienceName: string
          /** The id of the topic it is sent on, or `null`. On a topic it only reaches the contacts who get that topic. */
          topicId: string | null
          /** `draft` until it is sent or scheduled, `scheduled` until its time, `sending` while it goes out, `sent` after that. */
          status: 'draft' | 'scheduled' | 'sent' | 'sending'
          /** Why it is not going on right now, or `null`. `limit` means the plan has no marketing emails left this month. It goes on by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `service` means the service that sends takes none of it for now, such as at its limit for a day, and `pausedDetail` says more. It goes on by itself once that service does. `sender` means the domain of its sender is not verified. It goes on once it is, and after a day whoever is left counts in `failed`. */
          pausedReason: 'limit' | 'service' | 'sender' | null
          /** What the service that sends said about it while `pausedReason` is `service`. Empty when there is nothing to add. */
          pausedDetail: string
          /** When it starts sending, or `null` when no time is set. */
          scheduledAt: string | null
          /** When the last message was handed over, or `null`. */
          sentAt: string | null
          /** Before it sends, how many people are subscribed to its audience. Once it starts sending, how many messages it has handed over. */
          recipients: number
          /** How many messages were delivered. */
          delivered: number
          /** How many could not be sent. */
          failed: number
          /** Why the last of those could not be sent. Empty while there is none. */
          failedDetail: string
          /** The sender, such as `Acme <news@mail.example.com>`. */
          from: string
          /** The address replies go to. Empty when it is the default of the workspace, or the sender when there is none. */
          replyTo: string
          /** Whether the opens of its messages are counted. On unless it was switched off. */
          openTracking: boolean
          /** Whether the clicks in its messages are counted. On unless it was switched off. */
          clickTracking: boolean
          /** The HTML of the message, or `null`. */
          html: string | null
          /** The plain text of the message, or `null`. */
          text: string | null
          /** The blocks the broadcast is built from, or `null` for a broadcast written as HTML. When it is set, `html` and `text` are made from it. */
          design: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateOutputDesignBody[]
            } | null
          /** When the broadcast was made. */
          createdAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Delete broadcast. Deletes a broadcast. A scheduled one is never sent, and one that is sending stops. The emails it already sent are kept. */
    remove: BroadcastsRemoveOutput
  }
  audiences: {
    /** Create audience. Creates an empty audience that contacts can join and broadcasts can be sent to. */
    create: AudiencesCreateOutput
    /** List audiences. The audiences of the workspace with how many contacts each holds. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: AudiencesCreateOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve audience. One audience with how many contacts it holds. */
    get: AudiencesCreateOutput
    /** Rename audience. Gives an audience another name. Its contacts and its broadcasts stay as they are. */
    update: AudiencesCreateOutput
    /** Delete audience. Deletes an audience. Its contacts stay in the workspace and in their other audiences. */
    remove: BroadcastsRemoveOutput
    /** Add contact to audience. Puts a contact of the workspace into an audience. A contact can be in 50 audiences at most, and one that is already in it stays as it is. */
    join: AudiencesJoinOutput
    /** Remove contact from audience. Takes a contact out of one audience. The contact stays in the workspace and in their other audiences. */
    leave: AudiencesJoinOutput
  }
  templates: {
    /** Create template. Creates a draft template: a subject and HTML, and when you want them a plain text version, a sender, a reply address and defaults for its variables. Give `design` to build it from blocks, or `starter` to begin with a ready-made one. Its alias is made from its name unless you give one, and a template whose alias is taken is refused with `alias_taken`. */
    create: {
      object: 'template'
      /** The id of the template. */
      id: string
      /** The name of the template. */
      name: string
      /** A short name of your own to send with in place of the id, such as `welcome`. */
      alias: string
      /** `draft` until it is published, `published` after that. */
      status: 'draft' | 'published'
      /** The subject line, as last saved. */
      subject: string
      /** The HTML, as last saved. */
      html: string
      /** The plain text version, as last saved, or `null` when it has none. */
      text: string | null
      /** The sender an email built from it gets when the send names none. Empty for none. */
      from: string
      /** The address replies go to when the send names none. Empty to leave it to the default of the workspace. */
      replyTo: string
      /** A value for a variable, by name, used when a send gives none for it. */
      defaults: {
          [key: string]: string
        }
      /** The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it. */
      design: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateOutputDesignBody[]
        } | null
      /** How its preview is drawn in the dashboard. */
      layout: 'start' | 'center' | 'split'
      /** The names of the `{{NAME}}` variables in the subject, the HTML and the plain text. */
      variables: string[]
      /** How many times it was published. 0 for a template that never was. */
      version: number
      /** When it was last published, or `null`. */
      publishedAt: string | null
      /** Whether what is saved differs from what was last published. Emails use the published version until you publish again. */
      changed: boolean
      /** When it was last saved. */
      updatedAt: string
      /** When the template was made. */
      createdAt: string
    }
    /** Get template. One template with its subject, HTML, plain text, sender and defaults. */
    get: OpenSendOutputs['templates']['create']
    /** List templates. The templates of the workspace, newest first, by status and search. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'template'
          /** The id of the template. */
          id: string
          /** The name of the template. */
          name: string
          /** A short name of your own to send with in place of the id, such as `welcome`. */
          alias: string
          /** `draft` until it is published, `published` after that. */
          status: 'draft' | 'published'
          /** The subject line, as last saved. */
          subject: string
          /** The HTML, as last saved. */
          html: string
          /** The plain text version, as last saved, or `null` when it has none. */
          text: string | null
          /** The sender an email built from it gets when the send names none. Empty for none. */
          from: string
          /** The address replies go to when the send names none. Empty to leave it to the default of the workspace. */
          replyTo: string
          /** A value for a variable, by name, used when a send gives none for it. */
          defaults: {
              [key: string]: string
            }
          /** The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it. */
          design: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateOutputDesignBody[]
            } | null
          /** How its preview is drawn in the dashboard. */
          layout: 'start' | 'center' | 'split'
          /** The names of the `{{NAME}}` variables in the subject, the HTML and the plain text. */
          variables: string[]
          /** How many times it was published. 0 for a template that never was. */
          version: number
          /** When it was last published, or `null`. */
          publishedAt: string | null
          /** Whether what is saved differs from what was last published. Emails use the published version until you publish again. */
          changed: boolean
          /** When it was last saved. */
          updatedAt: string
          /** When the template was made. */
          createdAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Update template. Changes a template: its name, alias, subject, HTML, plain text, design, sender, reply address or the defaults of its variables. What was published keeps being sent until the template is published again. */
    update: OpenSendOutputs['templates']['create']
    /** Edit template design. Changes single blocks of a template built from blocks, in place of sending its whole design: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. The operations run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again. */
    edit: OpenSendOutputs['templates']['create']
    /** Publish template. Publishes a template as it is now, so emails can use it. Later edits are not sent until it is published again. */
    publish: OpenSendOutputs['templates']['create']
    /** Send test of template. Sends the template as it is saved now, published or not, to the addresses you give, with "[Test]" before the subject. It needs a subject, a message and a sender, given here or saved on the template. It is a real email and counts as one. A test key may send it to test addresses only, and the email is then simulated. */
    test: OpenSendOutputs['emails']['send']
    /** Render template design. Turns a design, the blocks a template can be built from, into the HTML and the plain text an email gets from it. Nothing is saved and nothing is sent. Give values for variables to see the message filled in. */
    render: {
      /** The HTML the design makes, as a whole document. */
      html: string
      /** The same message as plain text. */
      text: string
    }
    /** Duplicate template. Copies a template as it is saved now into a new draft, with a free alias. The copy is not published. */
    duplicate: OpenSendOutputs['templates']['create']
    /** List template versions. The versions of one template, newest first. Every publish that changes something makes one, and the last 50 are kept. */
    versions: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'template_version'
          /** The id of the template it is a version of. */
          templateId: string
          /** The number of the version. The first publish is 1. */
          version: number
          /** The subject line of that version. */
          subject: string
          /** When that version was published. */
          publishedAt: string
          /** `true` for the version emails are built from now. */
          live: boolean
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Get template version. One version of a template with everything it holds: the subject, the HTML, the plain text, the sender, the reply address, the defaults and the design. */
    version: {
      object: 'template_version'
      /** The id of the template it is a version of. */
      templateId: string
      /** The number of the version. The first publish is 1. */
      version: number
      /** The subject line of that version. */
      subject: string
      /** When that version was published. */
      publishedAt: string
      /** `true` for the version emails are built from now. */
      live: boolean
      /** The HTML of that version. */
      html: string
      /** The plain text of that version, or `null`. */
      text: string | null
      /** The sender that version gives an email. Empty for none. */
      from: string
      /** The reply address of that version. Empty for none. */
      replyTo: string
      /** The default of each variable in that version, by name. */
      defaults: {
          [key: string]: string
        }
      /** The blocks of that version, or `null` when it was written as HTML. */
      design: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateOutputDesignBody[]
        } | null
    }
    /** Restore template version. Copies a version back into the template as the copy you edit. What is published keeps being sent until you publish again. */
    restore: OpenSendOutputs['templates']['create']
    /** Delete template. Deletes a template and its versions. Emails already sent with it keep their content. A send that names it is refused with `template_missing`, and an automation that sends it pauses when a run reaches that step. */
    remove: BroadcastsRemoveOutput
    /** List template starters. The ready-made templates a new template or broadcast can start from, by kind and search. Each has a name, what it is for, the subject it starts with and the looks it can be drawn in. Its variables and its message come with `templates.starter`. */
    starters: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'template_starter'
          /** The id of the starter. Pass it as `starter` to `templates.create` or `broadcasts.create`. */
          id: string
          /** The name of the starter. */
          name: string
          /** What the message is for and what it holds. */
          description: string
          /** The kind of mail it is, such as `account` or `commerce`. */
          category: 'account' | 'commerce' | 'notify' | 'marketing' | 'events' | 'hospitality' | 'health' | 'education' | 'real-estate' | 'nonprofit' | 'travel' | 'recruiting' | 'community'
          /** The subject line a template made from it starts with. `{{name}}` marks a variable. */
          subject: string
          /** The looks it can be drawn in. */
          styles: Array<'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'>
          /** The look it is drawn in when you name none. */
          defaultStyle: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Get template starter. One ready-made template drawn in one of its looks: its blocks with their colours for dark mode, the defaults of its variables, and the HTML and the plain text it makes with those defaults filled in. Nothing is saved. To make a template from it, pass its id as `starter` to `templates.create`, or to `broadcasts.create` for a broadcast. */
    starter: {
      object: 'template_starter'
      /** The id of the starter. Pass it as `starter` to `templates.create` or `broadcasts.create`. */
      id: string
      /** The name of the starter. */
      name: string
      /** What the message is for and what it holds. */
      description: string
      /** The kind of mail it is, such as `account` or `commerce`. */
      category: 'account' | 'commerce' | 'notify' | 'marketing' | 'events' | 'hospitality' | 'health' | 'education' | 'real-estate' | 'nonprofit' | 'travel' | 'recruiting' | 'community'
      /** The subject line a template made from it starts with. `{{name}}` marks a variable. */
      subject: string
      /** The looks it can be drawn in. */
      styles: Array<'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'>
      /** The look it is drawn in when you name none. */
      defaultStyle: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
      /** The variables of its subject and its message, each with its default. */
      variables: Array<{
          /** The name of the variable. It stands in the message as `{{name}}`. */
          name: string
          /** What the variable holds, in a few words. */
          label: string
          /** What it takes: `text`, `url` for a full address or `image` for the address of a picture. */
          kind: 'text' | 'url' | 'image'
          /** The value it gets when a send gives none. `null` when it has none: it then stays in the message as `{{name}}` until a send fills it. */
          default: string | null
        }>
      /** The look it is drawn in here. */
      style: 'minimal' | 'modern' | 'bold' | 'classic' | 'dark' | 'soft'
      /** The blocks of the message in that look, with their colours for dark mode, shaped like the `design` of a template. */
      design: {
          /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
          preview?: string
          /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
          style?: {
              [key: string]: string | number
            }
          /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
          dark?: {
              [key: string]: string | number
            }
          /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
          fonts?: BroadcastsCreateInputDesignFonts[]
          /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
          css?: string
          /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
          body: BroadcastsCreateOutputDesignBody[]
        }
      /** The default of every variable that has one, by name. A template made from the starter gets them. */
      defaults: {
          [key: string]: string
        }
      /** The HTML the design makes, with the defaults filled in. A variable with no default stays as `{{name}}`. */
      html: string
      /** The same message as plain text. */
      text: string
    }
  }
  automations: {
    /** Create automation. Creates a draft automation: what starts it, its steps and its rules. Nothing runs until it is published. */
    create: {
      object: 'automation'
      /** The id of the automation. */
      id: string
      /** The name of the automation. */
      name: string
      /** A sentence about what it is for. Empty when none was given. */
      description: string
      /** `draft` until it is published, `active` while people can enter, `paused` when it is held. */
      status: 'draft' | 'active' | 'paused'
      /** Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused. */
      pausedReason: 'manual' | 'sender' | 'template' | 'audience' | 'webhook' | 'limit' | 'model' | null
      /** More about why it is paused. Empty when a person paused it. */
      pausedDetail: string
      /** What starts a run, in the copy you edit. */
      trigger: {
          /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
          kind: 'event' | 'schedule' | 'date' | 'manual'
          /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
          event?: string
          /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
          audienceId?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
          every?: 'day' | 'week' | 'month'
          /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
          time?: string
          /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For a monthly `schedule`: the day of the month, from 1 to 28. */
          dayOfMonth?: number
          /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
          property?: string
          /** For `date`: how many days after the date to start. A negative number starts before it. */
          offsetDays?: number
          /** For `date`: `true` to start every year on that day, as for a birthday. */
          yearly?: boolean
        }
      /** The rules of the automation, in the copy you edit. */
      settings: {
          /** The time zone its times are read in, such as `Europe/London`. */
          timezone: string
          /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
          reentry: 'once' | 'after_exit' | 'always'
          /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
          reentryAfterDays: number
          /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
          window: {
              /** The days emails may go out on, such as `["mon", "fri"]`. */
              days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** When the sending hours open, as `HH:MM`. */
              from: string
              /** When they close, as `HH:MM`. */
              to: string
            } | null
          /** Events that take a person out of the automation when they arrive. */
          exitOn: string[]
          /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
          respectUnsubscribes: boolean
          /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
          frequencyCap: AutomationsCreateInputSettingsFrequencyCap | null
          /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
          timezoneProperty: string | null
        }
      /** How many steps the copy you edit has. */
      stepCount: number
      /** The number of the published version. 0 when it was never published. */
      version: number
      /** When it was last published, or `null`. */
      publishedAt: string | null
      /** `true` when the copy you edit differs from the published one. */
      changed: boolean
      /** What its runs have done so far. */
      stats: AutomationsCreateOutputStats
      /** When the automation was made. */
      createdAt: string
      /** When it was last changed. */
      updatedAt: string
      /** The steps of the copy you edit. The first one is where a run starts. */
      steps: Array<{
          /** An id for the step, unique in the flow: letters, digits and underscores, starting with a letter. */
          id: string
          /** What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`. */
          kind: 'send_email' | 'delay' | 'wait_until' | 'wait_for_event' | 'condition' | 'branch' | 'split' | 'update_contact' | 'delete_contact' | 'add_to_audience' | 'remove_from_audience' | 'webhook' | 'send_event' | 'ask_ai' | 'loop' | 'exit'
          /** A name of your own for the step. */
          name?: string
          /** The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run. */
          next?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run. */
          yes?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run. */
          no?: string | null
          /** For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out. */
          from?: string
          /** For `send_email`: another recipient than the person of the run, such as a team address. */
          to?: string
          /** For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace. */
          replyTo?: string
          /** For `send_email`: the subject line. `{{name}}` slots are filled in. */
          subject?: string
          /** For `send_email`: the message as HTML. `{{name}}` slots are filled in. */
          html?: string
          /** For `send_email`: the message as plain text. With a template it replaces the plain text of the template. */
          text?: string
          /** For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`. */
          template?: string
          /** For `send_email`: the message built from blocks, when the step has one. */
          design?: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateOutputDesignBody[]
            }
          /** For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`. */
          variables?: {
              [key: string]: string
            }
          /** For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run. */
          topicId?: string
          /** For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days. */
          amount?: number
          /** The unit of `amount`: `minutes`, `hours`, `days` or `weeks`. */
          unit?: 'minutes' | 'hours' | 'days' | 'weeks'
          /** For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day. */
          time?: string
          /** For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run. */
          date?: string
          /** For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after. */
          before?: boolean
          /** For `wait_until`: the days of the week it may go on, such as `["mon", "tue"]`. Without it, any day. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own. */
          event?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does. */
          branches?: Array<{
              /** What the path is called. It shows on the canvas and in the run. */
              name: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** The tests a run has to pass to take this path, as on a `condition` step. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** The id of the step that follows when this path is taken. `null` ends the run. */
              to?: string | null
            }>
          /** For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`. */
          percent?: number
          /** For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`. */
          shares?: AutomationsCreateInputStepsShares[]
          /** For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day). */
          back?: string
          /** For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop. */
          times?: number
          /** For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test. */
          prompt?: string
          /** For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data. */
          save?: string
          /** For `ask_ai`: two to eight answers the model has to choose from, such as `["billing", "support", "sales"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it. */
          choices?: string[]
          /** For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`. */
          model?: 'standard' | 'fast'
          /** For `update_contact`: a new first name. */
          firstName?: string
          /** For `update_contact`: a new last name. */
          lastName?: string
          /** For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots. */
          properties?: {
              [key: string]: string | number | boolean | null
            }
          /** For `update_contact`: `subscribed` or `unsubscribed`. */
          subscription?: 'subscribed' | 'unsubscribed'
          /** For `add_to_audience` and `remove_from_audience`: the id of the audience. */
          audienceId?: string
          /** For `webhook`: the id of the webhook that gets an `automation.step` event. */
          webhookId?: string
          /** For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots. */
          data?: {
              [key: string]: string | number | boolean
            }
        }>
      /** What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused. */
      problems: AutomationsCreateOutputProblems[]
      /** What happened at each step, by step id. */
      stepStats: AutomationsCreateOutputStepStats[]
      /** How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did. */
      backfill: AutomationsCreateOutputBackfill | null
    }
    /** Update automation. Changes the copy you edit: the name, what starts it, its steps or its rules. What is running stays as it was until you publish. */
    update: OpenSendOutputs['automations']['create']
    /** Publish automation. Makes the copy you edit the one that runs, as a new version. A draft becomes active, and a paused automation stays paused until you resume it. People already in it go on with the steps of the version they entered on, under the rules just published. It is refused while something is missing, and the answer says what. */
    publish: OpenSendOutputs['automations']['create']
    /** Pause automation. Pauses an active automation, so nobody new enters. The people already in it are held where they are, finish, or are taken out, as you choose. One that waits because the plan has no emails left can be paused too, and then it does not go on by itself. */
    pause: OpenSendOutputs['automations']['create']
    /** Resume automation. Starts a paused automation again. The people who were held go on from where they stopped. */
    resume: OpenSendOutputs['automations']['create']
    /** Test automation. Walks the copy you edit once, now, for one address, and is refused while something a publish needs is missing. Its emails are really sent, with "[Test]" before the subject, and count toward the transactional emails of the plan and show in the metrics. Waits are skipped, a wait for an event takes its `no` path, and steps that change contacts, call webhooks or send events are skipped. The run stays out of the statistics of the automation, and its frequency cap and rule for entering again do not apply. */
    test: {
      object: 'automation_run'
      /** The id of the run. */
      id: string
      /** The id of the automation. */
      automationId: string
      /** The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none. */
      version: number
      /** The address of the person. */
      email: string
      /** The id of their contact, or `null` for a bare address. */
      contactId: string | null
      /** Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`. */
      status: 'running' | 'waiting' | 'completed' | 'exited' | 'failed' | 'canceled'
      /** The id of the step it is at, or `null` once it has ended. */
      stepId: string | null
      /** What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in. */
      source: string
      /** `true` for a test run. */
      test: boolean
      /** Why it ended before the end of its path, or `null`. */
      reason: 'exit_step' | 'goal' | 'unsubscribed' | 'contact_deleted' | 'automation_deleted' | 'automation_stopped' | 'missing_variable' | 'send_refused' | 'step_failed' | 'canceled' | null
      /** More about how it ended. Empty while it is going on. */
      detail: string
      /** When a waiting run goes on, or `null`. */
      wakeAt: string | null
      /** When the run started. */
      startedAt: string
      /** When it ended, or `null`. */
      finishedAt: string | null
      /** The data of what started it, with the answers its `ask_ai` steps saved. */
      data: {
          [key: string]: unknown
        }
      /** What each step did, oldest first. */
      steps: AutomationsTestOutputSteps[]
    }
    /** Enrol in automation. Starts a run of an active automation for one person, whatever its trigger is. The rule for entering again still holds. */
    enroll: OpenSendOutputs['automations']['test']
    /** Duplicate automation. Copies the automation you edit into a new draft, with its trigger, steps and rules. */
    duplicate: OpenSendOutputs['automations']['create']
    /** Retrieve automation. One automation: the copy you edit with what is missing in it, and what happened at each step. */
    get: OpenSendOutputs['automations']['create']
    /** List automations. The automations of the workspace, newest first, by status and search, each with what its runs have done. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'automation'
          /** The id of the automation. */
          id: string
          /** The name of the automation. */
          name: string
          /** A sentence about what it is for. Empty when none was given. */
          description: string
          /** `draft` until it is published, `active` while people can enter, `paused` when it is held. */
          status: 'draft' | 'active' | 'paused'
          /** Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused. */
          pausedReason: 'manual' | 'sender' | 'template' | 'audience' | 'webhook' | 'limit' | 'model' | null
          /** More about why it is paused. Empty when a person paused it. */
          pausedDetail: string
          /** What starts a run, in the copy you edit. */
          trigger: {
              /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
              kind: 'event' | 'schedule' | 'date' | 'manual'
              /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
              event?: string
              /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
              audienceId?: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
              every?: 'day' | 'week' | 'month'
              /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
              time?: string
              /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
              days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** For a monthly `schedule`: the day of the month, from 1 to 28. */
              dayOfMonth?: number
              /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
              property?: string
              /** For `date`: how many days after the date to start. A negative number starts before it. */
              offsetDays?: number
              /** For `date`: `true` to start every year on that day, as for a birthday. */
              yearly?: boolean
            }
          /** The rules of the automation, in the copy you edit. */
          settings: {
              /** The time zone its times are read in, such as `Europe/London`. */
              timezone: string
              /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
              reentry: 'once' | 'after_exit' | 'always'
              /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
              reentryAfterDays: number
              /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
              window: {
                  /** The days emails may go out on, such as `["mon", "fri"]`. */
                  days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
                  /** When the sending hours open, as `HH:MM`. */
                  from: string
                  /** When they close, as `HH:MM`. */
                  to: string
                } | null
              /** Events that take a person out of the automation when they arrive. */
              exitOn: string[]
              /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
              respectUnsubscribes: boolean
              /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
              frequencyCap: AutomationsCreateInputSettingsFrequencyCap | null
              /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
              timezoneProperty: string | null
            }
          /** How many steps the copy you edit has. */
          stepCount: number
          /** The number of the published version. 0 when it was never published. */
          version: number
          /** When it was last published, or `null`. */
          publishedAt: string | null
          /** `true` when the copy you edit differs from the published one. */
          changed: boolean
          /** What its runs have done so far. */
          stats: AutomationsCreateOutputStats
          /** When the automation was made. */
          createdAt: string
          /** When it was last changed. */
          updatedAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Delete automation. Deletes an automation with its versions. The runs still going end at their next step. */
    remove: BroadcastsRemoveOutput
    /** List automation versions. The published versions of one automation, newest first, each with what starts a run in it and its rules. Every publish makes one, and all of them are kept, because a run follows the version it entered on. */
    versions: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'automation_version'
          /** The id of the automation it is a version of. */
          automationId: string
          /** The number of the version. The first publish is 1. */
          version: number
          /** How many steps it has. */
          stepCount: number
          /** What starts a run in this version. `null` for a version published before versions kept their trigger and rules. */
          trigger: {
              /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
              kind: 'event' | 'schedule' | 'date' | 'manual'
              /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
              event?: string
              /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
              audienceId?: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
              every?: 'day' | 'week' | 'month'
              /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
              time?: string
              /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
              days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** For a monthly `schedule`: the day of the month, from 1 to 28. */
              dayOfMonth?: number
              /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
              property?: string
              /** For `date`: how many days after the date to start. A negative number starts before it. */
              offsetDays?: number
              /** For `date`: `true` to start every year on that day, as for a birthday. */
              yearly?: boolean
            } | null
          /** The rules of this version. `null` for a version published before versions kept their trigger and rules. */
          settings: {
              /** The time zone its times are read in, such as `Europe/London`. */
              timezone: string
              /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
              reentry: 'once' | 'after_exit' | 'always'
              /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
              reentryAfterDays: number
              /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
              window: {
                  /** The days emails may go out on, such as `["mon", "fri"]`. */
                  days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
                  /** When the sending hours open, as `HH:MM`. */
                  from: string
                  /** When they close, as `HH:MM`. */
                  to: string
                } | null
              /** Events that take a person out of the automation when they arrive. */
              exitOn: string[]
              /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
              respectUnsubscribes: boolean
              /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
              frequencyCap: AutomationsCreateInputSettingsFrequencyCap | null
              /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
              timezoneProperty: string | null
            } | null
          /** `true` for the version that runs now. */
          live: boolean
          /** When it was published, or `null` when that was not kept. */
          publishedAt: string | null
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Get automation version. One published version of an automation with everything it holds: its steps, what starts a run in it and its rules. */
    version: {
      object: 'automation_version'
      /** The id of the automation it is a version of. */
      automationId: string
      /** The number of the version. The first publish is 1. */
      version: number
      /** How many steps it has. */
      stepCount: number
      /** What starts a run in this version. `null` for a version published before versions kept their trigger and rules. */
      trigger: {
          /** What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone). */
          kind: 'event' | 'schedule' | 'date' | 'manual'
          /** For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`. */
          event?: string
          /** The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience. */
          audienceId?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `schedule`: how often it repeats: `day`, `week` or `month`. */
          every?: 'day' | 'week' | 'month'
          /** For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation. */
          time?: string
          /** For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For a monthly `schedule`: the day of the month, from 1 to 28. */
          dayOfMonth?: number
          /** For `date`: the contact property that holds the date, such as `trial_ends_at`. */
          property?: string
          /** For `date`: how many days after the date to start. A negative number starts before it. */
          offsetDays?: number
          /** For `date`: `true` to start every year on that day, as for a birthday. */
          yearly?: boolean
        } | null
      /** The rules of this version. `null` for a version published before versions kept their trigger and rules. */
      settings: {
          /** The time zone its times are read in, such as `Europe/London`. */
          timezone: string
          /** Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it). */
          reentry: 'once' | 'after_exit' | 'always'
          /** With `after_exit`: how many days have to pass after a run ends. 0 for none. */
          reentryAfterDays: number
          /** The sending hours. An email that is due outside them waits until they open. `null` sends at any time. */
          window: {
              /** The days emails may go out on, such as `["mon", "fri"]`. */
              days: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
              /** When the sending hours open, as `HH:MM`. */
              from: string
              /** When they close, as `HH:MM`. */
              to: string
            } | null
          /** Events that take a person out of the automation when they arrive. */
          exitOn: string[]
          /** `true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts. */
          respectUnsubscribes: boolean
          /** How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap. */
          frequencyCap: AutomationsCreateInputSettingsFrequencyCap | null
          /** The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`. */
          timezoneProperty: string | null
        } | null
      /** `true` for the version that runs now. */
      live: boolean
      /** When it was published, or `null` when that was not kept. */
      publishedAt: string | null
      /** The steps of this version. The first one is where a run starts. */
      steps: Array<{
          /** An id for the step, unique in the flow: letters, digits and underscores, starting with a letter. */
          id: string
          /** What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`. */
          kind: 'send_email' | 'delay' | 'wait_until' | 'wait_for_event' | 'condition' | 'branch' | 'split' | 'update_contact' | 'delete_contact' | 'add_to_audience' | 'remove_from_audience' | 'webhook' | 'send_event' | 'ask_ai' | 'loop' | 'exit'
          /** A name of your own for the step. */
          name?: string
          /** The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run. */
          next?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run. */
          yes?: string | null
          /** For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run. */
          no?: string | null
          /** For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out. */
          from?: string
          /** For `send_email`: another recipient than the person of the run, such as a team address. */
          to?: string
          /** For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace. */
          replyTo?: string
          /** For `send_email`: the subject line. `{{name}}` slots are filled in. */
          subject?: string
          /** For `send_email`: the message as HTML. `{{name}}` slots are filled in. */
          html?: string
          /** For `send_email`: the message as plain text. With a template it replaces the plain text of the template. */
          text?: string
          /** For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`. */
          template?: string
          /** For `send_email`: the message built from blocks, when the step has one. */
          design?: {
              /** The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable. */
              preview?: string
              /** CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own. */
              style?: {
                  [key: string]: string | number
                }
              /** Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor. */
              dark?: {
                  [key: string]: string | number
                }
              /** Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts. */
              fonts?: BroadcastsCreateInputDesignFonts[]
              /** CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused. */
              css?: string
              /** The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most. */
              body: BroadcastsCreateOutputDesignBody[]
            }
          /** For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`. */
          variables?: {
              [key: string]: string
            }
          /** For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run. */
          topicId?: string
          /** For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days. */
          amount?: number
          /** The unit of `amount`: `minutes`, `hours`, `days` or `weeks`. */
          unit?: 'minutes' | 'hours' | 'days' | 'weeks'
          /** For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day. */
          time?: string
          /** For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run. */
          date?: string
          /** For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after. */
          before?: boolean
          /** For `wait_until`: the days of the week it may go on, such as `["mon", "tue"]`. Without it, any day. */
          days?: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'>
          /** For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own. */
          event?: string
          /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
          match?: 'all' | 'any'
          /** For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives. */
          conditions?: Array<{
              /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
              kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
              /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
              field?: string
              /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
              operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
              /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
              value?: string | number | boolean
              /** For `email`: the id of the step that sent it. */
              step?: string
              /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
              status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
              /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
              event?: string
              /** For `event`: how many days back to look. Without it, since the run started. */
              withinDays?: number
              /** For `audience`: the id of the audience. */
              audienceId?: string
              /** `true` turns the test around. */
              not?: boolean
              /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
              match?: 'all' | 'any'
              /** For `group`: the tests inside it. */
              conditions?: AutomationsCreateInputTriggerConditionsConditions[]
            }>
          /** For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does. */
          branches?: Array<{
              /** What the path is called. It shows on the canvas and in the run. */
              name: string
              /** `all` when every condition has to hold, `any` when one is enough. Without it, all. */
              match?: 'all' | 'any'
              /** The tests a run has to pass to take this path, as on a `condition` step. */
              conditions?: Array<{
                  /** What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one). */
                  kind: 'data' | 'waited' | 'contact' | 'email' | 'event' | 'audience' | 'subscribed' | 'group'
                  /** For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties. */
                  field?: string
                  /** For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`. */
                  operator?: 'equals' | 'not_equals' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'exists' | 'is_empty'
                  /** What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact. */
                  value?: string | number | boolean
                  /** For `email`: the id of the step that sent it. */
                  step?: string
                  /** For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`. */
                  status?: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
                  /** For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones. */
                  event?: string
                  /** For `event`: how many days back to look. Without it, since the run started. */
                  withinDays?: number
                  /** For `audience`: the id of the audience. */
                  audienceId?: string
                  /** `true` turns the test around. */
                  not?: boolean
                  /** For `group`: `all` when every test inside has to hold, `any` when one is enough. */
                  match?: 'all' | 'any'
                  /** For `group`: the tests inside it. */
                  conditions?: AutomationsCreateInputTriggerConditionsConditions[]
                }>
              /** The id of the step that follows when this path is taken. `null` ends the run. */
              to?: string | null
            }>
          /** For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`. */
          percent?: number
          /** For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`. */
          shares?: AutomationsCreateInputStepsShares[]
          /** For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day). */
          back?: string
          /** For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop. */
          times?: number
          /** For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test. */
          prompt?: string
          /** For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data. */
          save?: string
          /** For `ask_ai`: two to eight answers the model has to choose from, such as `["billing", "support", "sales"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it. */
          choices?: string[]
          /** For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`. */
          model?: 'standard' | 'fast'
          /** For `update_contact`: a new first name. */
          firstName?: string
          /** For `update_contact`: a new last name. */
          lastName?: string
          /** For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots. */
          properties?: {
              [key: string]: string | number | boolean | null
            }
          /** For `update_contact`: `subscribed` or `unsubscribed`. */
          subscription?: 'subscribed' | 'unsubscribed'
          /** For `add_to_audience` and `remove_from_audience`: the id of the audience. */
          audienceId?: string
          /** For `webhook`: the id of the webhook that gets an `automation.step` event. */
          webhookId?: string
          /** For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots. */
          data?: {
              [key: string]: string | number | boolean
            }
        }>
    }
    /** Restore automation version. Copies a published version back into the copy you edit: its steps, and its trigger and rules when the version kept them. What runs stays as it is until you publish again. */
    restore: OpenSendOutputs['automations']['create']
    /** Enter the people who already qualify. Puts everyone who already fits the trigger of an active automation through it, as if the trigger had just fired for each of them: the members of its audience for `contact.joined`, every contact for `contact.created` and `contact.updated`, the subscribed ones for `contact.subscribed` and the unsubscribed ones for `contact.unsubscribed`. Each goes through the conditions of the trigger and the rule for entering again. It runs in the background, 50 contacts a minute, and `backfill` on the answer says how far it got. Calling it again while it runs changes nothing. */
    backfill: OpenSendOutputs['automations']['create']
  }
  runs: {
    /** List runs. The runs of one automation, newest first: one for each time a person went through it, by status and address. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'automation_run'
          /** The id of the run. */
          id: string
          /** The id of the automation. */
          automationId: string
          /** The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none. */
          version: number
          /** The address of the person. */
          email: string
          /** The id of their contact, or `null` for a bare address. */
          contactId: string | null
          /** Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`. */
          status: 'running' | 'waiting' | 'completed' | 'exited' | 'failed' | 'canceled'
          /** The id of the step it is at, or `null` once it has ended. */
          stepId: string | null
          /** What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in. */
          source: string
          /** `true` for a test run. */
          test: boolean
          /** Why it ended before the end of its path, or `null`. */
          reason: 'exit_step' | 'goal' | 'unsubscribed' | 'contact_deleted' | 'automation_deleted' | 'automation_stopped' | 'missing_variable' | 'send_refused' | 'step_failed' | 'canceled' | null
          /** More about how it ended. Empty while it is going on. */
          detail: string
          /** When a waiting run goes on, or `null`. */
          wakeAt: string | null
          /** When the run started. */
          startedAt: string
          /** When it ended, or `null`. */
          finishedAt: string | null
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve run. One run with the data that started it and what each step did. */
    get: OpenSendOutputs['automations']['test']
    /** Cancel run. Takes one person out of an automation. Emails already sent are not recalled. */
    cancel: OpenSendOutputs['automations']['test']
    /** Retry run. Lets a run that failed go on from the step it failed at, on the version it entered with. An email it failed to send is really sent this time. It is refused for a test run, and for a run that did not fail at one of its steps. */
    retry: OpenSendOutputs['automations']['test']
  }
  events: {
    /** Send event. Tells the workspace that something happened to one person. Every active automation that listens for the event starts a run, runs that wait for it go on, and runs it is an exit for end. The answer says how many of each. */
    send: EventsSendOutput
    /** Define event. Defines an event before it is sent, with the types its data has to carry. An event that is sent without being defined defines itself, with no types, and `events.update` gives it types later. A name the workspace already has is refused. */
    create: EventsCreateOutput
    /** List events. The events the workspace knows, newest first, each with how often it was sent and when last. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: EventsCreateOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve event. One event by its id or its name, with the latest times it was sent and what each one set off. */
    get: {
      object: 'event'
      /** The id of the event. */
      id: string
      /** The name of the event, such as `order.paid`. */
      name: string
      /** The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data. */
      schema: {
          [key: string]: 'string' | 'number' | 'boolean' | 'date'
        } | null
      /** How many times it has been sent. */
      received: number
      /** When it was last sent, or `null`. */
      lastReceivedAt: string | null
      /** When the event was first defined or sent. */
      createdAt: string
      /** The latest times it was sent, newest first, with what each one set off. */
      recent: EventsSendOutput[]
    }
    /** Update event. Changes the types the data of an event has to carry, or clears them. */
    update: EventsCreateOutput
    /** Delete event. Forgets an event and its types. Automations that listen for its name keep listening, and sending it again defines it again, with `received` counted from 0. The times it was received are kept, and `events.get` shows them again once the event is back. */
    remove: BroadcastsRemoveOutput
  }
  metrics: {
    /** Retrieve metrics. Volume, delivery and engagement for a period: totals, rates, one row a day and one row a domain. Test emails are not counted. */
    get: {
      object: 'metrics'
      /** The start of the period, or `null` when it has no start. */
      from: string | null
      /** The end of the period. */
      to: string
      /** The counts for the whole period. */
      totals: {
          /** How many recipients were sent to, counting every address in `to`, `cc` and `bcc`. */
          sent: number
          /** How many were delivered. */
          delivered: number
          /** How many were opened. Always zero where `server.inspect` says that `tracking` is off. */
          opened: number
          /** How many had a link clicked. Always zero where opens are not counted. */
          clicked: number
          /** How many bounced. */
          bounced: number
          /** How many were marked as spam by the recipient. */
          complained: number
        }
      /** The same counts as fractions, from 0 to 1. */
      rates: {
          /** Delivered, as a fraction of what was sent. */
          delivered: number
          /** Opened, as a fraction of what was delivered. */
          opened: number
          /** Clicked, as a fraction of what was delivered. */
          clicked: number
          /** Bounced, as a fraction of what was sent. */
          bounced: number
          /** Complaints, as a fraction of what was sent. */
          complained: number
        }
      /** One entry for each day of the period, oldest first, with zeros for a day on which nothing was counted. A period longer than 366 days, `all` included, starts at the first day something was counted. */
      days: Array<{
          /** How many recipients were sent to, counting every address in `to`, `cc` and `bcc`. */
          sent: number
          /** How many were delivered. */
          delivered: number
          /** How many were opened. Always zero where `server.inspect` says that `tracking` is off. */
          opened: number
          /** How many had a link clicked. Always zero where opens are not counted. */
          clicked: number
          /** How many bounced. */
          bounced: number
          /** How many were marked as spam by the recipient. */
          complained: number
          /** The day, as `YYYY-MM-DD` in UTC. */
          day: string
        }>
      /** One entry for each sending domain, every one of them even when `domain` is given. */
      domains: Array<{
          /** How many recipients were sent to, counting every address in `to`, `cc` and `bcc`. */
          sent: number
          /** How many were delivered. */
          delivered: number
          /** How many were opened. Always zero where `server.inspect` says that `tracking` is off. */
          opened: number
          /** How many had a link clicked. Always zero where opens are not counted. */
          clicked: number
          /** How many bounced. */
          bounced: number
          /** How many were marked as spam by the recipient. */
          complained: number
          /** The sending domain. */
          domain: string
        }>
    }
    /** Retrieve statistics. How many emails the sending platform accepted in a period and where each recipient stands now, as totals and a series, with the kinds of email, the senders and the suppression list. A server of your own usually counts them itself. The metrics count each event instead, as it reaches the API. */
    inspect: {
      object: 'statistics'
      /** Whether there are statistics for this workspace. It is `false` while sending is not connected, and then every figure is zero and every list is empty. */
      connected: boolean
      /** The start of the period: midnight of its first day, in UTC or in `timezone`. */
      from: string
      /** The end of the period: midnight after its last day, in UTC or in `timezone`. */
      to: string
      /** How long each point of `series` is: `minute`, `hour` or `day`. */
      grain: 'minute' | 'hour' | 'day'
      /** The time zone the days of `series` are cut in, or `null` for UTC. A platform that cannot cut days in a time zone answers in UTC, and this says so. */
      timezone: string | null
      /** What was counted over the whole period. Each recipient is counted once, by where it stands now. */
      totals: {
          /** How many emails the sending platform accepted in the period. Test emails never reach it, so none of them is here. */
          sent: number
          /** How many recipients those emails had, counting every address in `to`, `cc` and `bcc`. One the platform held back because it was on the suppression list is counted here and in nothing below. */
          recipients: number
          /** How many recipients the receiving mail server took. */
          delivered: number
          /** How many recipients the receiving mail server refused for good. */
          bounced: number
          /** How many recipients marked the email as spam. */
          complained: number
          /** How many recipients the platform could not send to at all. */
          failed: number
          /** How many recipients the platform cannot say were reached, because the sending stopped part of the way. */
          uncertain: number
          /** How many recipients have no answer yet, the ones of scheduled emails included. */
          pending: number
        }
      /** One point for each minute, hour or day of the period, oldest first, the empty ones included. A point counts the emails accepted in it and what has become of their recipients since. */
      series: Array<{
          /** When this minute, hour or day starts. */
          start: string
          /** How many emails the platform accepted in it. */
          sent: number
          /** How many recipients of those emails were delivered to. */
          delivered: number
          /** How many recipients of those emails bounced. */
          bounced: number
          /** How many recipients of those emails marked them as spam. */
          complained: number
          /** How many recipients of those emails could not be sent to at all. */
          failed: number
        }>
      /** The emails of each kind, the most first. */
      kinds: Array<{
          /** The kind of email: `marketing` for broadcasts and the automation emails that count as marketing, `transactional` for the rest. */
          kind: 'transactional' | 'marketing'
          /** How many emails of this kind the platform accepted. */
          sent: number
        }>
      /** The addresses that sent the most emails, the most first. */
      senders: Array<{
          /** The address the emails were sent from. */
          address: string
          /** How many emails were sent from it. */
          sent: number
        }>
      /** The addresses on the suppression list now, by reason, whatever the period. Empty while `sender`, `recipient` or `tag` is given, because the list is not kept by those. A server that counts for itself reads 20,000 addresses at most, and leaves this empty when the list takes too long to read. */
      suppressed: Array<{
          /** Why the addresses are on the list: `bounce`, `complaint` or `manual`. */
          reason: 'bounce' | 'complaint' | 'manual'
          /** How many addresses are on the list for this reason. */
          addresses: number
        }>
    }
  }
  domains: {
    /** Add domain. Adds a domain to the workspace and returns the DNS records it needs to send. */
    create: {
      object: 'domain'
      /** The id of the domain. */
      id: string
      /** The domain name, such as `mail.example.com`. */
      name: string
      /** Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it. */
      status: 'pending' | 'verified' | 'failed'
      /** The region kept on the domain. It does not change how mail is sent. */
      region: 'us-east-1' | 'eu-west-1' | 'ap-northeast-1'
      /** Whether opens are counted for mail from this domain. */
      openTracking: boolean
      /** Whether clicks are counted for mail from this domain. */
      clickTracking: boolean
      /** The DNS records to publish, each with whether it was found. */
      records: DomainsCreateOutputRecords[]
      /** What has happened to the domain since it was added. */
      events: Array<{
          /** The id of the event. */
          id: string
          /** What happened, in a few words. */
          title: string
          /** When it happened. */
          at: string
          /** Where verification stood after it. */
          status: 'pending' | 'verified' | 'failed'
          /** More about what happened. */
          detail: string
        }>
      /** When the domain was added. */
      createdAt: string
    }
    /** Verify domain. Looks up every DNS record of the domain and marks each one verified or still pending. */
    verify: OpenSendOutputs['domains']['create']
    /** List DNS connections. The DNS providers the workspace has connected through the sending platform, each with the domains whose records it writes. A connection lets `domains.publish` put the records of a domain into its zone, so nobody copies them by hand. */
    connections: {
      object: 'list'
      /** The connections of the workspace, newest first. */
      data: Array<{
          object: 'dns_connection'
          /** The id of the connection. */
          id: string
          /** The DNS provider it reaches, such as `cloudflare`. */
          provider: string
          /** Who allowed it at the DNS provider: the address they signed in with there. */
          account: string
          /** The accounts at the DNS provider whose zones it can write, by name. */
          accounts: string[]
          /** `active` while it works, `needs_reauth` when the provider wants it allowed again, `revoked` once it was taken back, `error` when the provider refused it. */
          status: 'active' | 'needs_reauth' | 'revoked' | 'error'
          /** The domains whose records it writes. */
          domains: string[]
          /** How many records it has written and still keeps. */
          records: number
          /** What the provider last refused, or `null`. */
          error: string | null
          /** When it was made. */
          createdAt: string
        }>
      /** Whether DNS connections are available here. Without them the list is empty and records are published by hand. */
      connected: boolean
      /** Whether `domains.connect` can start a connection from here. `false` where the sending platform cannot finish a connection started here, which is when `domains.connect` answers `dns_connect_unavailable`. */
      connectable: boolean
    }
    /** Connect a DNS provider. Starts a connection to a DNS provider and answers the page where a person signs in to it and allows the sending platform to write records. The provider then sends the person back to the dashboard, which finishes the connection for the workspace they are signed in to, so a link forwarded to somebody else connects nothing. Where the sending platform cannot do that, it answers `dns_connect_unavailable`, and `connectable` in `domains.connections` says so. */
    connect: {
      object: 'dns_connection_start'
      /** The page where a person signs in to the DNS provider and allows the sending platform to write records. Open it in a browser, as a member of the workspace who is signed in to the dashboard: the provider sends them back to the dashboard, which finishes the connection for that workspace. It works once and runs out after 30 minutes. */
      url: string
    }
    /** Remove a DNS connection. Removes a DNS connection. The records it wrote are taken out of the zones and the records they replaced are put back, so a domain that relied on them stops verifying until its records are published again. */
    disconnect: {
      object: 'dns_connection'
      /** The id of the connection that was removed. */
      id: string
      /** Always `true`: it is gone for good. */
      deleted: true
      /** How many records it had written that were taken out of the zones. */
      removed: number
      /** How many records it had replaced that were put back as they were. */
      restored: number
      /** Records that could not be taken out, each with why. Remove them at the provider. */
      left: Array<{
          /** The name the record is at. */
          name: string
          /** The type of the record, such as `TXT` or `MX`. */
          type: string
          /** What the record holds. */
          value: string
          /** Why it was left there, and what to do about it. */
          detail: string
        }>
    }
    /** Retrieve domain. One domain with its DNS records and the history of its checks. */
    get: OpenSendOutputs['domains']['create']
    /** List domains. The domains of the workspace, newest first, with their status and region. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'domain'
          /** The id of the domain. */
          id: string
          /** The domain name, such as `mail.example.com`. */
          name: string
          /** Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it. */
          status: 'pending' | 'verified' | 'failed'
          /** The region kept on the domain. It does not change how mail is sent. */
          region: 'us-east-1' | 'eu-west-1' | 'ap-northeast-1'
          /** Whether opens are counted for mail from this domain. */
          openTracking: boolean
          /** Whether clicks are counted for mail from this domain. */
          clickTracking: boolean
          /** The DNS records to publish, each with whether it was found. */
          records: DomainsCreateOutputRecords[]
          /** What has happened to the domain since it was added. */
          events: Array<{
              /** The id of the event. */
              id: string
              /** What happened, in a few words. */
              title: string
              /** When it happened. */
              at: string
              /** Where verification stood after it. */
              status: 'pending' | 'verified' | 'failed'
              /** More about what happened. */
              detail: string
            }>
          /** When the domain was added. */
          createdAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Update domain. Switches open tracking and click tracking on or off for a domain. */
    update: OpenSendOutputs['domains']['create']
    /** Delete domain. Removes a domain from the workspace. Mail can no longer be sent from it, and an API key limited to it can send nothing, even after the same name is added again. */
    remove: BroadcastsRemoveOutput
    /** Retrieve the DNS of a domain. Whether a DNS connection can write the zone of a domain, which one, and what the last publish left. When `zone` is `resolved`, `domains.publish` can put its records in place. On a server of your own that sends through Cloudflare Email or OpenEmail no connection is needed, and `state` is `ready` once receiving is set up. */
    dns: {
      object: 'domain_dns'
      /** The id of the domain. */
      domainId: string
      /** Whether `domains.publish` has something to do here: it writes the records through a DNS connection, and on a server of your own that sends through Cloudflare Email or OpenEmail it turns receiving on. Without it nothing below is known. */
      connected: boolean
      /** `resolved` when one connection can write the zone of the domain, `ambiguous` when several can and one has to be chosen, `none` when none can, `unusable` when the one that could must be allowed again. `null` while it is not known, and with OpenEmail, which writes no records. */
      zone: 'resolved' | 'ambiguous' | 'none' | 'unusable' | null
      /** The zone that holds the domain, or `null`. */
      zoneName: string | null
      /** The connection that writes it, or `null` while none is chosen or where none is needed. */
      connectionId: string | null
      /** The account at the DNS provider that holds the zone. */
      account: string | null
      /** The connections that could write the zone. Pass one as `connectionId` to `domains.publish` when there are several. */
      candidates: Array<{
          /** The id of the connection. */
          connectionId: string
          /** The account at the DNS provider that holds the zone. */
          account: string | null
          /** The zone it would write, such as `example.com`. */
          zoneName: string
        }>
      /** What the last publish left: `ready` when every record is in place, `awaiting_sync` when it should run again, `awaiting_signing` while the signing keys are made, `conflict` when a record stood in the way, `blocked` when the zone cannot be written, `unmanaged` before the first one. With OpenEmail it is `ready` once receiving is turned on and `unmanaged` until then. `null` while it is not known. */
      state: 'unmanaged' | 'ready' | 'awaiting_sync' | 'awaiting_signing' | 'conflict' | 'blocked' | null
      /** When the records were last published, or `null`. */
      publishedAt: string | null
      /** What went wrong the last time, or `null`. */
      error: string | null
      /** The page at the DNS provider where you approve the records for sending, with Amazon SES, or `null`. */
      setupUrl: string | null
    }
    /** Publish the records of a domain. Writes the DNS records of a domain into its zone through a DNS connection, then checks the domain again. A record that stands where one of ours goes is never replaced unless `replace` is `true`: without it the answer lists it and nothing is written. On a server of your own that sends through Cloudflare Email or OpenEmail this turns receiving on and never replaces anything. Cloudflare writes its records itself, and the MX record OpenEmail adds is yours to publish. */
    publish: {
      object: 'domain_publish'
      /** The id of the domain. */
      domainId: string
      /** `published` when the records were written, `needs_choice` when records stand in the way and nothing was written: call again with `replace: true` to replace them. */
      outcome: 'published' | 'needs_choice'
      /** The zone the records went into, or `null`. */
      zoneName: string | null
      /** The connection they went through, or `null` where none is needed. */
      connectionId: string | null
      /** The records that were written. */
      written: Array<{
          /** The name the record was written at. */
          name: string
          /** The type of the record, such as `TXT` or `MX`. */
          type: string
          /** What it is for, such as `dkim`, `spf`, `mx`, `mail_from` or `dmarc`. */
          purpose: string
          /** Whether it was added to a record that was there, as an SPF include is, rather than written on its own. */
          merged: boolean
        }>
      /** How many records were already right and were left as they were. */
      kept: number
      /** What stood in the way. With `needs_choice` these are what `replace: true` replaces. */
      conflicts: Array<{
          /** The name where something is in the way. */
          name: string
          /** The type of our record there, or `null` when it is not known. */
          type: string | null
          /** What our record there is for, or `null`. */
          purpose: string | null
          /** What is in the way: `different_value` for a record the platform would replace, or what kept it from writing one: `name_taken`, `foreign_mx`, `email_routing_locked`, `spf_duplicate`, `spf_redirect`, `spf_lookup_limit`, `zone_not_active`, `delegated` or `cname_flattening`. */
          kind: string
          /** The value our record has to hold, or `null`. */
          value: string | null
          /** What is published there now. */
          found: string[]
          /** What it means and what to do about it. */
          detail: string
          /** Whether publishing again with `replace: true` replaces it. `false` means it has to be changed at the DNS provider. */
          replaceable: boolean
        }>
      /** Records the DNS provider refused. Publish again, or add them yourself. */
      failures: Array<{
          /** The name of the record. */
          name: string
          /** What it is for. */
          purpose: string
          /** What the DNS provider answered. */
          error: string
        }>
      /** Records from an earlier publish that were left in the zone, each with why. */
      left: Array<{
          /** The name the record is at. */
          name: string
          /** The type of the record, such as `TXT` or `MX`. */
          type: string
          /** What the record holds. */
          value: string
          /** Why it was left there, and what to do about it. */
          detail: string
        }>
      /** The domain, checked again only when the records were written. */
      domain: {
          object: 'domain'
          /** The id of the domain. */
          id: string
          /** The domain name, such as `mail.example.com`. */
          name: string
          /** Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it. */
          status: 'pending' | 'verified' | 'failed'
          /** The region kept on the domain. It does not change how mail is sent. */
          region: 'us-east-1' | 'eu-west-1' | 'ap-northeast-1'
          /** Whether opens are counted for mail from this domain. */
          openTracking: boolean
          /** Whether clicks are counted for mail from this domain. */
          clickTracking: boolean
          /** The DNS records to publish, each with whether it was found. */
          records: DomainsCreateOutputRecords[]
          /** What has happened to the domain since it was added. */
          events: Array<{
              /** The id of the event. */
              id: string
              /** What happened, in a few words. */
              title: string
              /** When it happened. */
              at: string
              /** Where verification stood after it. */
              status: 'pending' | 'verified' | 'failed'
              /** More about what happened. */
              detail: string
            }>
          /** When the domain was added. */
          createdAt: string
        }
    }
  }
  apiKeys: {
    /** Create API key. Creates an API key. The token is in this answer and is never shown again, so store it now. A key made with an expiring key expires with it. A key with sending access can be limited to one domain: it then sends from that domain only. With `mode: test` the key belongs to the sandbox: what it sends is simulated and reaches nobody. */
    create: {
      object: 'api_key'
      /** The id of the key. */
      id: string
      /** The name you gave the key. */
      name: string
      /** What the key may do: `full` for everything, `sending` for sending email and nothing else. */
      access: 'full' | 'sending'
      /** `live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody. */
      mode: 'live' | 'test'
      /** The prefix and the last four characters of the key. */
      preview: string
      /** The id of the one domain a sending key may send from, or `null` when it may send from any. */
      domainId: string | null
      /** The name of that domain, or `null`. */
      domain: string | null
      /** When the key last made a request, or `null` if it never has. */
      lastUsedAt: string | null
      /** When the key was made. */
      createdAt: string
      /** The key itself. It is shown this once and cannot be read again. */
      token: string
    }
    /** Enroll existing API key. Makes a key you already use at Resend work here, so a program that holds it only needs a new address. The key is checked with Resend, kept as a hash like any other key, and gets the access it has there unless you narrow it. A key is enrolled in one workspace at a time: enrolling it again, here or in another workspace, answers `key_enrolled`. */
    enroll: ApiKeysEnrollOutput
    /** List API keys. The API keys of the workspace, with what each may do and when it was last used. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: ApiKeysEnrollOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Revoke API key. Revokes an API key at once. Requests that use it are refused from then on. */
    remove: BroadcastsRemoveOutput
  }
  webhooks: {
    /** Add webhook. Adds an endpoint that is told about the events you pick. One event goes to at most 100 endpoints: the newest that asked for it. The signing secret is in this answer and is never shown again. */
    create: {
      object: 'webhook'
      /** The id of the webhook. */
      id: string
      /** The address events are posted to. */
      url: string
      /** The events it is told about. */
      events: Array<'email.sent' | 'email.delivered' | 'email.delayed' | 'email.bounced' | 'email.opened' | 'email.clicked' | 'email.complained' | 'email.failed' | 'email.received' | 'email.scheduled' | 'email.canceled' | 'automation.entered' | 'automation.finished' | 'automation.step' | 'contact.created' | 'contact.updated' | 'contact.deleted' | 'contact.topics.updated' | 'topic.created' | 'topic.updated' | 'topic.deleted' | 'domain.created' | 'domain.updated' | 'domain.deleted' | 'suppression.added' | 'suppression.removed' | 'inbox.created' | 'inbox.updated' | 'inbox.deleted' | 'inbox.thread.created' | 'inbox.thread.folder.updated' | 'inbox.thread.labels.updated' | 'inbox.thread.assigned' | 'inbox.thread.unassigned' | 'inbox.email.received' | 'inbox.email.sent' | 'inbox.draft.created' | 'inbox.draft.updated' | 'inbox.draft.deleted' | 'inbox.draft.sent'>
      /** `enabled` while events are posted to it, `disabled` when it is switched off. */
      status: 'enabled' | 'disabled'
      /** How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects. */
      format: 'native' | 'resend'
      /** When an event was last posted to it, or `null`. */
      lastDeliveryAt: string | null
      /** The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post. */
      lastStatus: number | null
      /** When the webhook was added. */
      createdAt: string
      /** The secret to check signatures with. It is shown this once and cannot be read again. */
      secret: string
    }
    /** List webhooks. The endpoints of the workspace with the events each one receives. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: WebhooksListOutputData[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Update webhook. Changes the address, the events, the format or whether an endpoint is switched on. An automation whose webhook step names a switched-off endpoint is paused when a run reaches that step. */
    update: WebhooksListOutputData
    /** Delete webhook. Deletes an endpoint. It is told about nothing from then on, and an automation whose webhook step names it is paused when a run reaches that step. */
    remove: BroadcastsRemoveOutput
    /** Send test event. Posts one signed sample of the first event an endpoint asked for and answers with what the endpoint said. An email event gets only a short sample with the id, the sender, the recipients and the subject of an email, while any other event gets sample data shaped like the real event. A test that is not answered with 2xx is tried again later, like any delivery. */
    test: WebhooksTestOutput
    /** List webhook deliveries. What was posted to an endpoint, newest first, with the answer and the tries. */
    deliveries: {
      object: 'list'
      /** The items on this page. */
      data: WebhooksTestOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Redeliver webhook event. Posts one delivery to its endpoint again, now: the same event with the same id, under a new signature, so an endpoint that keeps the ids it has seen can tell a repeat from a new event. It counts as one more try. A try that is not answered with 2xx is tried again later while the delivery has tries left, and one with none left stays failed. Use it once an endpoint that failed is fixed. */
    redeliver: WebhooksTestOutput
  }
  imports: {
    /** Look into another account. Counts what a key can read in a Resend account: domains, contacts, templates, webhooks and the rest, and says which of them an import brings over. It reads and changes nothing, there or here, and the key is not kept. */
    inspect: {
      object: 'import_inventory'
      /** The service whose account was looked into: `resend`. */
      source: 'resend'
      /** Everything the key can read there, with how much of it there is. */
      resources: Array<{
          /** What was counted. */
          resource: 'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'
          /** How many the first page holds, up to 100. */
          count: number
          /** Whether there are more than that. */
          more: boolean
          /** Whether an import brings it over. */
          importable: boolean
          /** What to know before bringing it over: why it stays behind when it does, or how it arrives. Empty when there is nothing to add. */
          note: string
        }>
    }
    /** Start import. Brings a Resend account over: its domains, inboxes with their labels and agents, suppression list, segments as audiences, contacts with their properties and topics, templates, draft broadcasts, webhooks, event definitions and automations, and the names of its API keys, listed in the report for you to enroll. It runs in the background, one import at a time in a workspace, and leaves out the contacts the plan has no room for. It can be run again without making anything twice: a contact already here joins the audiences of its segments, is unsubscribed when Resend has it unsubscribed, and takes the property values and topic choices it has there, but a topic somebody left here stays left. Nothing arrives in a state that sends: an automation comes as a draft to check and publish, and one that cannot work the same way here is named and left out. The key is kept sealed only while the import runs, and an import still running a day after it started stops as `failed`. */
    create: {
      object: 'import'
      /** The id of the import. */
      id: string
      /** The service it reads the account from: `resend`. */
      source: 'resend'
      /** Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`. */
      status: 'queued' | 'running' | 'completed' | 'failed' | 'canceled'
      /** What was asked for, in the order it is done. */
      resources: Array<'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'>
      /** What is being read right now, or `null`. */
      step: 'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes' | null
      /** One entry for each thing that was asked for, with what came over and what did not. */
      report: Array<{
          /** What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`. */
          resource: 'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'
          /** How many the other account has, as far as the import has read. */
          found: number
          /** How many were made here. */
          created: number
          /** How many were here already, from an earlier import or under the same name. */
          reused: number
          /** How many were left out. The notes say why. */
          skipped: number
          /** What was left out or changed on the way, each with its reason. The first 50 are kept. */
          notes: ImportsCreateOutputReportNotes[]
        }>
      /** Why it failed, or what it is waiting on before it tries again. `null` otherwise. */
      error: string | null
      /** When the import was started. */
      createdAt: string
      /** When it ended, or `null` while it runs. */
      finishedAt: string | null
    }
    /** Retrieve import. One import with where it stands and its report so far. */
    get: OpenSendOutputs['imports']['create']
    /** List imports. The imports of the workspace, newest first, each with its report. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'import'
          /** The id of the import. */
          id: string
          /** The service it reads the account from: `resend`. */
          source: 'resend'
          /** Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`. */
          status: 'queued' | 'running' | 'completed' | 'failed' | 'canceled'
          /** What was asked for, in the order it is done. */
          resources: Array<'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'>
          /** What is being read right now, or `null`. */
          step: 'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes' | null
          /** One entry for each thing that was asked for, with what came over and what did not. */
          report: Array<{
              /** What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`. */
              resource: 'domains' | 'suppressions' | 'audiences' | 'contacts' | 'templates' | 'broadcasts' | 'webhooks' | 'api_keys' | 'topics' | 'contact_properties' | 'automations' | 'events' | 'inboxes'
              /** How many the other account has, as far as the import has read. */
              found: number
              /** How many were made here. */
              created: number
              /** How many were here already, from an earlier import or under the same name. */
              reused: number
              /** How many were left out. The notes say why. */
              skipped: number
              /** What was left out or changed on the way, each with its reason. The first 50 are kept. */
              notes: ImportsCreateOutputReportNotes[]
            }>
          /** Why it failed, or what it is waiting on before it tries again. `null` otherwise. */
          error: string | null
          /** When the import was started. */
          createdAt: string
          /** When it ended, or `null` while it runs. */
          finishedAt: string | null
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Cancel import. Stops an import that is queued or running and wipes its key. What it already brought over stays. */
    cancel: OpenSendOutputs['imports']['create']
  }
  images: {
    /** Add image or font. Copies the image or the font file at an address and answers with where the copy is served. Emails then link the copy in place of that address. The same address twice answers with the copy that is there, and a file that failed is tried again. A copy counts toward the storage of the plan. A file that cannot be copied, because the storage is full or for any other reason, comes back `failed` with a `reason`, and emails leave it out until it is copied. */
    add: ImagesAddOutput
    /** Upload image or font. Stores an image or a font file and answers with the address it is served at, which is the address to write in an email: the `src` of an image, or the `url` of a font in a design. It takes a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most, sent as Base64, and reads the kind from the file itself. The same file twice answers with the one that is there. It counts toward the storage of the plan, and is refused with `storage_full` when the file does not fit. */
    upload: ImagesAddOutput
    /** List images and fonts. The images and fonts of the workspace, copied from an address or uploaded, newest first, by kind, status and search. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: ImagesAddOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve image or font. One image or font: where it came from, whether it is ready and where it is served. */
    get: ImagesAddOutput
    /** Delete image or font. Deletes the stored file, frees the storage it took and forgets it. Emails that were already sent stop showing it, because they link that file. A copied file that a template, a broadcast or an automation still uses is copied again the next time that one is saved. An uploaded file has no address to copy it from: it comes back, at the same address, when the same file is uploaded again. */
    remove: BroadcastsRemoveOutput
  }
  billing: {
    /** List plans. The plans, what each allows, what it costs by the month and by the year, and which one the workspace is on. `extraEmailCents` says whether sending stops at the limit or what 1,000 emails more cost. */
    plans: {
      object: 'list'
      /** Every plan, cheapest first. */
      data: Array<{
          object: 'plan'
          /** The id of the plan: `free`, `starter`, `pro` or `max`. */
          id: 'free' | 'starter' | 'pro' | 'max'
          /** The name of the plan. */
          name: string
          /** What it costs a month, in cents of a US dollar. */
          priceCents: number
          /** What a year costs when it is paid by the year, in cents of a US dollar. */
          yearlyPriceCents: number
          /** What every 1,000 emails past the limit cost, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it. */
          extraEmailCents: number | null
          /** What the plan allows, by limit id: emails and requests in a month, the rest at any one time, with `storage` in bytes. An id the plan leaves out has no limit. */
          limits: {
              [key: string]: number
            }
          /** Whether the workspace is on this plan now. */
          current: boolean
          /** Whether this installation sells the plan by the month, so a checkout can be opened. */
          sold: boolean
          /** Whether this installation sells the plan by the year. */
          soldYearly: boolean
        }>
      /** Whether a payment provider is connected. Without one no plan can be bought. */
      connected: boolean
      /** How the current plan is paid: by the `month` or by the `year`. `null` when nobody pays for it. */
      interval: 'month' | 'year' | null
    }
    /** Start checkout. Answers with the address of a checkout page for a plan. The plan changes once it is paid. A workspace that pays already gets the address of its billing page instead, where a person confirms the move, so it never pays for two. */
    checkout: {
      object: 'checkout'
      /** The address of the page to send the person to: the checkout, or the billing page. */
      url: string
    }
    /** Open billing portal. Answers with the address of the page to change the card and the name, address and tax ID on the invoices, read them and cancel the plan. The workspace must have opened a checkout before. */
    portal: {
      object: 'checkout'
      /** The address of the page to send the person to: the checkout, or the billing page. */
      url: string
    }
    /** List invoices. What the workspace has been charged, newest first, up to 50 invoices. The list is empty when no payment provider is connected. */
    invoices: {
      object: 'list'
      /** The invoices of the workspace, newest first. */
      data: Array<{
          object: 'invoice'
          /** The id of the invoice. */
          id: string
          /** The number printed on the invoice. */
          number: string
          /** When the invoice was issued. */
          createdAt: string
          /** The amount, in cents. */
          amountCents: number
          /** The currency of the amount. */
          currency: string
          /** Whether it has been paid. */
          paid: boolean
          /** What the invoice is for. */
          product: string
        }>
    }
  }
  contacts: {
    /** Add contact. Adds one person to the workspace, subscribed unless you say otherwise, and to the audiences you name. An address that is already a contact is refused: add that contact to an audience instead. A new address is refused with `contact_limit` once the workspace holds every contact its plan allows. */
    create: AudiencesJoinOutput
    /** List contacts. The people of the workspace, or of one audience, newest first, by address, name and status. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: AudiencesJoinOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve contact. One person, by id or by address, with their properties, the audiences they are in and what they chose for each topic. */
    get: AudiencesJoinOutput
    /** Update contact. Changes the name, the properties or the topic choices of a contact, or subscribes and unsubscribes them. It holds in every audience they are in. */
    update: AudiencesJoinOutput
    /** Delete contact. Removes a person from the workspace and from every audience, for good. */
    remove: BroadcastsRemoveOutput
  }
  contactProperties: {
    /** Create contact property. Names a value every contact can hold, with its type and what to use when a contact has none. From then on a value of another type is refused, and broadcasts and automations fill `{{key}}` with the value or the fallback. A workspace takes 100 properties at most. */
    create: ContactPropertiesCreateOutput
    /** List contact properties. The properties of the workspace, newest first, with their types and fallbacks. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: ContactPropertiesCreateOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve contact property. One property with its type and its fallback. */
    get: ContactPropertiesCreateOutput
    /** Update contact property. Changes the fallback of a property. Its key and its type stay as they are. */
    update: ContactPropertiesCreateOutput
    /** Delete contact property. Deletes a property. The values contacts hold under its key stay on them, with no type and no fallback. */
    remove: BroadcastsRemoveOutput
  }
  topics: {
    /** Create topic. Makes a kind of mail readers can say yes or no to, such as product news. A broadcast, an email or the email of an automation that is sent on a topic only reaches the people who get that topic. A workspace takes 100 topics at most. */
    create: TopicsCreateOutput
    /** List topics. The topics of the workspace, newest first. Name a contact to see what that contact gets. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: TopicsCreateOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve topic. One topic with what holds for a contact who never chose. */
    get: TopicsCreateOutput
    /** Update topic. Changes the name, the description or who sees a topic. What holds for a contact who never chose cannot be changed. */
    update: TopicsCreateOutput
    /** Delete topic. Deletes a topic. It is refused while something still sends on it: a broadcast that has not been sent, an email that waits for its time, or a step of an automation, in the copy you edit or the published one. */
    remove: BroadcastsRemoveOutput
  }
  suppressions: {
    /** Suppress an address. Adds an address to the suppression list, so nothing is sent to it any more. */
    create: SuppressionsCreateOutput
    /** List suppressed addresses. The addresses the workspace does not send to: the ones that bounced, the ones that complained and the ones added by hand. Newest first, a page at a time: pass next as cursor for the following page. */
    list: {
      object: 'list'
      /** The entries on this page, newest first. */
      data: SuppressionsCreateOutput[]
      /** Whether more entries follow this page. */
      hasMore: boolean
      /** The value to send as `cursor` for the next page, or `null` at the end. */
      next: string | null
      /** Whether sending is connected. Without it the list is empty. */
      connected: boolean
    }
    /** Remove a suppressed address. Takes an address off the suppression list, so it can be sent to again. One whose `removable` is `false`, such as one that complained, is refused with `suppression_refused`. */
    remove: BroadcastsRemoveOutput
  }
  inbound: {
    /** List received emails. The mail that arrived at the domains of the workspace, newest first. A test key may not read it. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'inbound_email'
          /** The id of the received email. */
          id: string
          /** The address it came from. */
          from: string
          /** The name of the sender, or `null` when the message gave none. */
          fromName: string | null
          /** The address it was sent to, on one of your domains. */
          to: string
          /** The subject line. */
          subject: string
          /** The domain of yours that received it. */
          domain: string
          /** Whether it was judged to be spam. */
          spam: boolean
          /** Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent. */
          senderCheck: 'verified' | 'failed' | 'unknown' | null
          /** The size of the whole message in bytes. */
          size: number
          /** How many files were attached. */
          attachments: number
          /** The attached files. `inbound.attachments` answers a link to download each one. */
          files: InboundListOutputDataFiles[]
          /** When it arrived. */
          createdAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve received email. One received email with its text, its HTML and its attached files. A test key may not read it. */
    get: {
      object: 'inbound_email'
      /** The id of the received email. */
      id: string
      /** The address it came from. */
      from: string
      /** The name of the sender, or `null` when the message gave none. */
      fromName: string | null
      /** The address it was sent to, on one of your domains. */
      to: string
      /** The subject line. */
      subject: string
      /** The domain of yours that received it. */
      domain: string
      /** Whether it was judged to be spam. */
      spam: boolean
      /** Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent. */
      senderCheck: 'verified' | 'failed' | 'unknown' | null
      /** The size of the whole message in bytes. */
      size: number
      /** How many files were attached. */
      attachments: number
      /** The attached files. `inbound.attachments` answers a link to download each one. */
      files: InboundListOutputDataFiles[]
      /** When it arrived. */
      createdAt: string
      /** The message as plain text, or `null`. */
      text: string | null
      /** The message as HTML, or `null`. */
      html: string | null
      /** Whether the message was too long to keep whole. */
      truncated: boolean
      /** Why `text` and `html` are both `null`, in words. Either the storage of the plan was full when it arrived, and the sender, the recipient, the subject and the files are kept as always. Or it is an email from OpenSend with a secret in it, such as a sign-in code: its subject is masked, and only the person it was sent to can read it, signed in to the dashboard. `null` when the message was kept. */
      bodyReason: string | null
      /** The `Message-ID` header of the message. */
      messageId: string
      /** The id of the thread the email is in, or `null` when no inbox has it. */
      threadId: string | null
    }
    /** List attachments. The files attached to one received email: the name, the type, the size and the state of each, and the links to each one that is stored. A link needs no key and works for 60 minutes, so it can be handed on. A test key may not read them. */
    attachments: {
      object: 'list'
      /** The items on this page. */
      data: InboundAttachmentsOutputData[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve attachment. One file of a received email, with a link that downloads it while it is stored. The link needs no key and works for 60 minutes. A test key may not read it. */
    attachment: InboundAttachmentsOutputData
    /** Delete attachments. Deletes files of one received email and frees the storage they took. The email stays, and each file stays in its list with the state `removed`. A file named twice, or deleted before, changes nothing. A test key may not. */
    update: {
      object: 'inbound_email'
      /** The id of the received email. */
      id: string
      /** The address it came from. */
      from: string
      /** The name of the sender, or `null` when the message gave none. */
      fromName: string | null
      /** The address it was sent to, on one of your domains. */
      to: string
      /** The subject line. */
      subject: string
      /** The domain of yours that received it. */
      domain: string
      /** Whether it was judged to be spam. */
      spam: boolean
      /** Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent. */
      senderCheck: 'verified' | 'failed' | 'unknown' | null
      /** The size of the whole message in bytes. */
      size: number
      /** How many files were attached. */
      attachments: number
      /** The attached files. `inbound.attachments` answers a link to download each one. */
      files: InboundListOutputDataFiles[]
      /** When it arrived. */
      createdAt: string
      /** The message as plain text, or `null`. */
      text: string | null
      /** The message as HTML, or `null`. */
      html: string | null
      /** Whether the message was too long to keep whole. */
      truncated: boolean
      /** Why `text` and `html` are both `null`, in words. Either the storage of the plan was full when it arrived, and the sender, the recipient, the subject and the files are kept as always. Or it is an email from OpenSend with a secret in it, such as a sign-in code: its subject is masked, and only the person it was sent to can read it, signed in to the dashboard. `null` when the message was kept. */
      bodyReason: string | null
      /** The `Message-ID` header of the message. */
      messageId: string
    }
    /** Delete received email. Deletes one received email with every file of it that is stored, and frees the storage they took. Nothing deletes received mail by itself. It still counts toward the received emails of its month. A test key may not. */
    remove: BroadcastsRemoveOutput
  }
  inboxes: {
    /** Create inbox. Gives one address of yours a shared inbox. From then on its mail is kept as threads, with labels, notes, drafts and a member who takes care of each. Mail that came before stays where it is. */
    create: {
      object: 'inbox'
      /** The id of the inbox. */
      id: string
      /** The address it receives at and answers from. */
      address: string
      /** What your team calls it. The address, until you name it. */
      name: string
      /** The name readers see beside the address on mail from it, or `null`. */
      fromName: string | null
      /** How many threads of its Inbox folder are unread. */
      unread: number
      /** When mail that is not spam last arrived, or `null` if none has. */
      lastReceivedAt: string | null
      /** When the inbox was made. */
      createdAt: string
      /** When its settings, its labels or its agent last changed. */
      updatedAt: string
      /** The id of the domain its address is on, or `null` once that domain is gone. */
      domainId: string | null
      /** Whether its mail arrives here. The MX record of its domain decides, or, with forwarding, the first email that came through. */
      receiving: boolean
      /** The address to forward your mail to while forwarding is on, or `null`. */
      receivingAddress: string | null
      /** The senders whose new mail goes to Spam: addresses, and domains as `@example.com`. */
      blocked: string[]
      /** How many drafts wait to be sent. */
      drafts: number
      /** The labels its threads can have, oldest first. */
      labels: Array<{
          object: 'inbox_label'
          /** The id of the label. */
          id: string
          /** The name of the label. */
          name: string
          /** Its colour, as a hex colour such as `#2563EB`. */
          color: string
          /** When the label was made. */
          createdAt: string
        }>
      /** The agent of the inbox, which sorts new mail and drafts answers. */
      agent: InboxesCreateOutputAgent
    }
    /** List inboxes. The inboxes of the workspace, newest first, with how many threads are unread in each. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'inbox'
          /** The id of the inbox. */
          id: string
          /** The address it receives at and answers from. */
          address: string
          /** What your team calls it. The address, until you name it. */
          name: string
          /** The name readers see beside the address on mail from it, or `null`. */
          fromName: string | null
          /** How many threads of its Inbox folder are unread. */
          unread: number
          /** When mail that is not spam last arrived, or `null` if none has. */
          lastReceivedAt: string | null
          /** When the inbox was made. */
          createdAt: string
          /** When its settings, its labels or its agent last changed. */
          updatedAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve inbox. One inbox with its labels and its agent. */
    get: OpenSendOutputs['inboxes']['create']
    /** Update inbox. Changes the name, the sender name or the agent of an inbox, turns forwarding to it on or off, and blocks or lets in senders. The address stays: make another inbox for another address. */
    update: OpenSendOutputs['inboxes']['create']
    /** Delete inbox. Deletes an inbox for good, with its threads, labels, notes and drafts and the files that were sent from it. Its emails stay, and new mail to the address still arrives, except on a subdomain of a server of one's own with Cloudflare Email. */
    remove: BroadcastsRemoveOutput
  }
  labels: {
    /** Create label. Makes a label for the threads of one inbox, such as Billing. An inbox takes 100 labels at most, and `inboxes.get` lists them. */
    create: {
      object: 'inbox_label'
      /** The id of the label. */
      id: string
      /** The name of the label. */
      name: string
      /** Its colour, as a hex colour such as `#2563EB`. */
      color: string
      /** When the label was made. */
      createdAt: string
    }
    /** Update label. Changes the name or the colour of a label, on every thread that has it. */
    update: {
      object: 'inbox_label'
      /** The id of the label. */
      id: string
      /** The name of the label. */
      name: string
      /** Its colour, as a hex colour such as `#2563EB`. */
      color: string
      /** When the label was made. */
      createdAt: string
    }
    /** Delete label. Deletes a label and takes it off every thread. The threads stay. */
    remove: BroadcastsRemoveOutput
  }
  threads: {
    /** List threads. The threads of your inboxes, the one that was active last first. Search their emails with `q`, or narrow them by inbox, folder, label, assignee and whether they were read. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'thread'
          /** The id of the thread. */
          id: string
          /** The id of the inbox it is in. */
          inboxId: string
          /** The subject of its first email. */
          subject: string
          /** Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`. */
          folder: 'inbox' | 'archive' | 'sent' | 'spam' | 'trash'
          /** Whether every email in it was read. */
          read: boolean
          /** The labels it has. */
          labels: Array<{
              /** The id of the label. */
              id: string
              /** The name of the label. */
              name: string
              /** Its colour, as a hex colour such as `#2563EB`. */
              color: string
            }>
          /** The member who takes care of it, or `null`. */
          assignee: {
              /** The id of the member. */
              id: string
              /** Their name. */
              name: string
              /** Their address. */
              email: string
            } | null
          /** Who sent its newest email, with their name when they gave one. */
          from: string
          /** Who its newest email was sent to. */
          to: string[]
          /** Who got a copy of its newest email. */
          cc: string[]
          /** Who got a hidden copy of its newest email, if you sent it. */
          bcc: string[]
          /** Everyone who wrote or was written to in it, apart from the inbox itself. */
          people: string[]
          /** How its newest email begins. */
          snippet: string
          /** How many emails it holds. */
          emails: number
          /** How many drafts wait in it. */
          drafts: number
          /** Whether its newest email has files. */
          hasAttachments: boolean
          /** When it is deleted for good, 30 days after it went to the trash. `null` anywhere else. */
          deletesAt: string | null
          /** When its first email was sent or arrived. */
          createdAt: string
          /** When its newest email was sent or arrived. */
          activeAt: string
          /** The id of the newest email in it that your search matches. `null` when you did not search its emails. */
          matchedEmailId: string | null
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve thread. One thread with the notes of your team and the drafts that wait in it. `threads.emails` answers its emails. */
    get: {
      object: 'thread'
      /** The id of the thread. */
      id: string
      /** The id of the inbox it is in. */
      inboxId: string
      /** The subject of its first email. */
      subject: string
      /** Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`. */
      folder: 'inbox' | 'archive' | 'sent' | 'spam' | 'trash'
      /** Whether every email in it was read. */
      read: boolean
      /** The labels it has. */
      labels: Array<{
          /** The id of the label. */
          id: string
          /** The name of the label. */
          name: string
          /** Its colour, as a hex colour such as `#2563EB`. */
          color: string
        }>
      /** The member who takes care of it, or `null`. */
      assignee: {
          /** The id of the member. */
          id: string
          /** Their name. */
          name: string
          /** Their address. */
          email: string
        } | null
      /** Who sent its newest email, with their name when they gave one. */
      from: string
      /** Who its newest email was sent to. */
      to: string[]
      /** Who got a copy of its newest email. */
      cc: string[]
      /** Who got a hidden copy of its newest email, if you sent it. */
      bcc: string[]
      /** Everyone who wrote or was written to in it, apart from the inbox itself. */
      people: string[]
      /** How its newest email begins. */
      snippet: string
      /** How many emails it holds. */
      emails: number
      /** How many drafts wait in it. */
      drafts: number
      /** Whether its newest email has files. */
      hasAttachments: boolean
      /** When it is deleted for good, 30 days after it went to the trash. `null` anywhere else. */
      deletesAt: string | null
      /** When its first email was sent or arrived. */
      createdAt: string
      /** When its newest email was sent or arrived. */
      activeAt: string
      /** What your team wrote on it for each other, oldest first. No reader ever sees it. */
      notes: Array<{
          object: 'note'
          /** The id of the note. */
          id: string
          /** The id of the thread it is on. */
          threadId: string
          /** What it says. */
          text: string
          /** Who wrote it: a member, or the API key that did. */
          author: string
          /** When it was written. */
          createdAt: string
        }>
      /** Up to ten drafts that wait in it, newest first. `drafts` counts all of them. */
      openDrafts: Array<{
          object: 'draft'
          /** The id of the draft. */
          id: string
          /** The id of the inbox it is sent from. */
          inboxId: string
          /** The id of the thread it answers or forwards, or `null` when it starts a new one. */
          threadId: string | null
          /** The id of the email it answers or forwards, or `null`. */
          emailId: string | null
          /** `new` for an email of its own, `reply` or `forward` for one in a thread. */
          kind: 'new' | 'reply' | 'forward'
          /** Who it goes to. Empty until you say. */
          to: string[]
          /** Who gets a copy. */
          cc: string[]
          /** Who gets a hidden copy. */
          bcc: string[]
          /** Its subject line. Empty until you write one. */
          subject: string
          /** How it begins. */
          snippet: string
          /** What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`. */
          source: 'api' | 'dashboard' | 'agent' | 'system'
          /** Who wrote it, or `null` for the agent. */
          author: string | null
          /** The id of the email it became, or `null` while it is not sent. */
          sentId: string | null
          /** The files it carries, each with a link when it is kept. */
          attachments: ThreadsGetOutputOpenDraftsAttachments[]
          /** Whether the files of the email it forwards go along. `null` for anything but a forward. */
          withFiles: boolean | null
          /** When it was started. */
          createdAt: string
          /** When it last changed. */
          updatedAt: string
          /** Its text, or `null`. */
          text: string | null
          /** Its HTML, or `null`. */
          html: string | null
        }>
    }
    /** List the emails of a thread. What was received and sent in one thread, oldest first, each with its text, its HTML and links to its files. When they are very long, the older ones of the page come without their text and say so. Reading them this way marks nothing as read. */
    emails: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'thread_email'
          /** The id of the email, which `inbound.get` or `emails.get` also answers to. */
          id: string
          /** The id of the thread it is in. */
          threadId: string
          /** `inbound` for mail that arrived, `outbound` for mail sent from the inbox. */
          direction: 'inbound' | 'outbound'
          /** Who sent it, with their name when they gave one. */
          from: string
          /** Who it was sent to. */
          to: string[]
          /** Who got a copy. */
          cc: string[]
          /** Who got a hidden copy. Always empty for mail that arrived. */
          bcc: string[]
          /** Where answers to it go, when it says so. */
          replyTo: string[]
          /** Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent. */
          senderCheck: 'verified' | 'failed' | 'unknown' | null
          /** Whether it joined a thread its sender was not part of before. Anybody who got an email of a thread can write into it. */
          newcomer: boolean
          /** Its subject line. */
          subject: string
          /** Its `Message-ID` header, or `null` for sent mail whose header is not known. */
          messageId: string | null
          /** Whether it was read. Mail you send is. */
          read: boolean
          /** What put it here: `system` for mail that arrived, `dashboard` or `api` for mail a person or a program sent. */
          source: 'api' | 'dashboard' | 'agent' | 'system'
          /** Who sent it from the inbox: a member, or an API key. `null` for mail that arrived. */
          author: string | null
          /** `live`, or `test` for one that went only to test addresses and so reached nobody. */
          mode: 'live' | 'test'
          /** Its files, each with a link when it is kept. */
          attachments: ThreadsGetOutputOpenDraftsAttachments[]
          /** When it was sent or arrived. */
          createdAt: string
          /** Its text, or `null`. */
          text: string | null
          /** Its HTML, or `null`. */
          html: string | null
          /** Why there is neither text nor HTML here, in words, or `null`. */
          bodyReason: string | null
          /** How far an email you sent has got, such as `delivered`. `null` for mail that arrived. */
          status: 'queued' | 'sent' | 'delivered' | 'delayed' | 'bounced' | 'opened' | 'clicked' | 'complained' | 'failed' | 'scheduled' | 'canceled' | null
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Reply in a thread. Answers an email from the address of its inbox and keeps the answer in the thread. It goes to who wrote it, or to the address they asked for answers at. To let somebody read it first, make a draft instead. */
    reply: {
      object: 'thread_email'
      /** The id of the email, which `inbound.get` or `emails.get` also answers to. */
      id: string
      /** The id of the thread it is in. */
      threadId: string
      /** `inbound` for mail that arrived, `outbound` for mail sent from the inbox. */
      direction: 'inbound' | 'outbound'
      /** Who sent it, with their name when they gave one. */
      from: string
      /** Who it was sent to. */
      to: string[]
      /** Who got a copy. */
      cc: string[]
      /** Who got a hidden copy. Always empty for mail that arrived. */
      bcc: string[]
      /** Where answers to it go, when it says so. */
      replyTo: string[]
      /** Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent. */
      senderCheck: 'verified' | 'failed' | 'unknown' | null
      /** Whether it joined a thread its sender was not part of before. Anybody who got an email of a thread can write into it. */
      newcomer: boolean
      /** Its subject line. */
      subject: string
      /** Its `Message-ID` header, or `null` for sent mail whose header is not known. */
      messageId: string | null
      /** Whether it was read. Mail you send is. */
      read: boolean
      /** What put it here: `system` for mail that arrived, `dashboard` or `api` for mail a person or a program sent. */
      source: 'api' | 'dashboard' | 'agent' | 'system'
      /** Who sent it from the inbox: a member, or an API key. `null` for mail that arrived. */
      author: string | null
      /** `live`, or `test` for one that went only to test addresses and so reached nobody. */
      mode: 'live' | 'test'
      /** Its files. */
      attachments: ThreadsReplyOutputAttachments[]
      /** When it was sent or arrived. */
      createdAt: string
    }
    /** Forward an email of a thread. Sends an email of a thread on to somebody else from the address of its inbox, under what you write, with its files. The forward stays in the thread, and so does an answer to it. It passes on what the email says, so it needs `emails:read` too. */
    forward: OpenSendOutputs['threads']['reply']
    /** Update thread. Moves a thread to another folder, marks it as read or unread, changes its labels or gives it to a member. What you leave out stays as it is. */
    update: {
      object: 'thread'
      /** The id of the thread. */
      id: string
      /** The id of the inbox it is in. */
      inboxId: string
      /** The subject of its first email. */
      subject: string
      /** Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`. */
      folder: 'inbox' | 'archive' | 'sent' | 'spam' | 'trash'
      /** Whether every email in it was read. */
      read: boolean
      /** The labels it has. */
      labels: Array<{
          /** The id of the label. */
          id: string
          /** The name of the label. */
          name: string
          /** Its colour, as a hex colour such as `#2563EB`. */
          color: string
        }>
      /** The member who takes care of it, or `null`. */
      assignee: {
          /** The id of the member. */
          id: string
          /** Their name. */
          name: string
          /** Their address. */
          email: string
        } | null
      /** Who sent its newest email, with their name when they gave one. */
      from: string
      /** Who its newest email was sent to. */
      to: string[]
      /** Who got a copy of its newest email. */
      cc: string[]
      /** Who got a hidden copy of its newest email, if you sent it. */
      bcc: string[]
      /** Everyone who wrote or was written to in it, apart from the inbox itself. */
      people: string[]
      /** How its newest email begins. */
      snippet: string
      /** How many emails it holds. */
      emails: number
      /** How many drafts wait in it. */
      drafts: number
      /** Whether its newest email has files. */
      hasAttachments: boolean
      /** When it is deleted for good, 30 days after it went to the trash. `null` anywhere else. */
      deletesAt: string | null
      /** When its first email was sent or arrived. */
      createdAt: string
      /** When its newest email was sent or arrived. */
      activeAt: string
    }
    /** Delete thread. Deletes a thread at once and for good, with its notes, its drafts and the files that were sent from it. To be able to bring it back for 30 days, move it to the trash with `threads.update` instead. Its emails stay among the sent and the received ones. */
    remove: BroadcastsRemoveOutput
  }
  notes: {
    /** Add note. Writes a note on a thread for your team. The people you write with never see it, and it is never sent. */
    create: {
      object: 'note'
      /** The id of the note. */
      id: string
      /** The id of the thread it is on. */
      threadId: string
      /** What it says. */
      text: string
      /** Who wrote it: a member, or the API key that did. */
      author: string
      /** When it was written. */
      createdAt: string
    }
    /** Delete note. Deletes a note from a thread. */
    remove: BroadcastsRemoveOutput
  }
  drafts: {
    /** Create draft. Writes an email for your team to look at before it is sent: a new one from an inbox, or an answer or a forward of an email in a thread. An email has one unsent reply at a time, so when somebody started it you get theirs back, unchanged. */
    create: {
      object: 'draft'
      /** The id of the draft. */
      id: string
      /** The id of the inbox it is sent from. */
      inboxId: string
      /** The id of the thread it answers or forwards, or `null` when it starts a new one. */
      threadId: string | null
      /** The id of the email it answers or forwards, or `null`. */
      emailId: string | null
      /** `new` for an email of its own, `reply` or `forward` for one in a thread. */
      kind: 'new' | 'reply' | 'forward'
      /** Who it goes to. Empty until you say. */
      to: string[]
      /** Who gets a copy. */
      cc: string[]
      /** Who gets a hidden copy. */
      bcc: string[]
      /** Its subject line. Empty until you write one. */
      subject: string
      /** How it begins. */
      snippet: string
      /** What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`. */
      source: 'api' | 'dashboard' | 'agent' | 'system'
      /** Who wrote it, or `null` for the agent. */
      author: string | null
      /** The id of the email it became, or `null` while it is not sent. */
      sentId: string | null
      /** The files it carries, each with a link when it is kept. */
      attachments: ThreadsGetOutputOpenDraftsAttachments[]
      /** Whether the files of the email it forwards go along. `null` for anything but a forward. */
      withFiles: boolean | null
      /** When it was started. */
      createdAt: string
      /** When it last changed. */
      updatedAt: string
      /** Its text, or `null`. */
      text: string | null
      /** Its HTML, or `null`. */
      html: string | null
    }
    /** List drafts. The drafts that were not sent yet, the one that changed last first. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'draft'
          /** The id of the draft. */
          id: string
          /** The id of the inbox it is sent from. */
          inboxId: string
          /** The id of the thread it answers or forwards, or `null` when it starts a new one. */
          threadId: string | null
          /** The id of the email it answers or forwards, or `null`. */
          emailId: string | null
          /** `new` for an email of its own, `reply` or `forward` for one in a thread. */
          kind: 'new' | 'reply' | 'forward'
          /** Who it goes to. Empty until you say. */
          to: string[]
          /** Who gets a copy. */
          cc: string[]
          /** Who gets a hidden copy. */
          bcc: string[]
          /** Its subject line. Empty until you write one. */
          subject: string
          /** How it begins. */
          snippet: string
          /** What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`. */
          source: 'api' | 'dashboard' | 'agent' | 'system'
          /** Who wrote it, or `null` for the agent. */
          author: string | null
          /** The id of the email it became, or `null` while it is not sent. */
          sentId: string | null
          /** The files it carries. */
          attachments: ThreadsReplyOutputAttachments[]
          /** Whether the files of the email it forwards go along. `null` for anything but a forward. */
          withFiles: boolean | null
          /** When it was started. */
          createdAt: string
          /** When it last changed. */
          updatedAt: string
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve draft. One draft with its text and its files. One that was sent is still there, and `sentId` names the email it became. */
    get: OpenSendOutputs['drafts']['create']
    /** Update draft. Changes a draft that was not sent yet. What you leave out stays as it is. */
    update: OpenSendOutputs['drafts']['create']
    /** Delete draft. Deletes a draft that was not sent yet, with its files. */
    remove: BroadcastsRemoveOutput
    /** Send draft. Sends a draft from the address of its inbox. It needs an address to go to and a text, and a new email needs a subject. A reply or a forward without one gets the subject of its thread. A forward takes the email it is about along, with its files unless `withFiles` is `false`, and needs `emails:read` too. */
    send: OpenSendOutputs['threads']['reply']
    /** Write draft text. Has a model write the text of an email from what you ask for, in the tone of the inbox. For an answer it reads the thread first. Nothing is saved and nothing is sent: put the text into a draft yourself. */
    write: {
      object: 'draft_text'
      /** A subject line for a new email. `null` for an answer, which keeps the one of its thread. */
      subject: string | null
      /** The text of the email, as plain text. */
      text: string
    }
  }
  logs: {
    /** List logs. Every request an API key has made, newest first, by method, outcome and time. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: LogsListOutputData[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Retrieve log. One request: what was asked, what was answered and how long it took. */
    get: LogsListOutputData
  }
  workspace: {
    /** Retrieve workspace. The workspace this credential acts for: its plan, every limit with what is used, and who is asking. */
    get: {
      object: 'workspace'
      /** The id of the workspace. */
      id: string
      /** The name of the workspace. */
      name: string
      /** The name in lowercase letters, digits and dashes. */
      slug: string
      /** The address of the picture of the workspace, or `null` when it has none. */
      image: string | null
      /** `false` while the workspace still has the name it was given when its owner first signed in. The dashboard asks the owner for a name then. An update that sends a name makes it `true`. */
      named: boolean
      /** The plan the workspace is on. */
      plan: WorkspaceGetOutputPlan
      /** Every limit of the plan, with how much of it is used. */
      limits: Array<{
          /** Which limit this is, such as `domains` or `members`. */
          id: string
          /** How much of it is used: emails and requests this month, everything else as it stands now. */
          used: number
          /** How much the plan allows. */
          limit: number
        }>
      /** Everything that is counted, whether the plan limits it or not. */
      usage: Array<{
          /** What is counted, such as `transactional` or `contacts`. */
          id: string
          /** How much of it is used: emails and requests this month, everything else as it stands now. */
          used: number
        }>
      /** What this month has used beyond the plan. Zero on a plan that stops at its limits. */
      extra: WorkspaceGetOutputExtra
      /** Who is asking. */
      viewer: WorkspaceGetOutputViewer
      /** Where the data is kept: `d1` for the database, `memory` when nothing outlives a restart. */
      storage: 'memory' | 'd1'
      /** What the API is connected to, and whether each part works. */
      services: WorkspaceGetOutputServices[]
      /** How the unsubscribe page of the workspace looks. */
      unsubscribePage: WorkspaceGetOutputUnsubscribePage
      /** Where invoices and billing notices are sent. */
      billingEmail: string
      /** The address replies go to when a message names none and its template has none. Empty for none. */
      replyTo: string
      /** Always `true`: a copy is kept of every image and font of your templates and broadcasts, and outgoing mail links only the copy. Copies are made while the `images` service is `ok`. */
      hostImages: boolean
      /** When the workspace was made. */
      createdAt: string
    }
    /** Update workspace. Renames the workspace, sets or removes its picture, sets where invoices go, sets the reply address its messages get by default, or replaces the page a recipient sees after they unsubscribe. */
    update: OpenSendOutputs['workspace']['get']
  }
  members: {
    /** Invite member. Invites a person to the workspace by email, with the role they will hold. The invitation counts toward the `members` limit of the plan at once, and the person can join with it for 7 days. */
    invite: MembersInviteOutput
    /** List members. The people in the workspace and the invitations still waiting for an answer. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: MembersInviteOutput[]
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
    /** Update member. Changes the role of a person, or sends an invitation again. A new role that cannot make API keys signs out the programs the person signed in. */
    update: MembersInviteOutput
    /** Remove member. Removes a person, or withdraws an invitation, from the workspace. When an invitation that is still open is withdrawn, the invited address gets an email that says so. The owner cannot be removed. The programs the person signed in are signed out, and an API key they made by hand keeps working. */
    remove: BroadcastsRemoveOutput
  }
  server: {
    /** Retrieve server settings. The settings of a server a team hosts itself: whether anybody may sign up, and what each workspace on it may use. */
    get: {
      object: 'server'
      /** Whether a team hosts this server itself. `false` where the product is hosted for you, and nothing here can be changed there. */
      selfHosted: boolean
      /** Whether the signed-in person asking owns the server. `false` for an API key. */
      owner: boolean
      /** `open` when anybody who reaches the address may make an account, `closed` when people come in by invitation only. */
      signUps: 'open' | 'closed'
      /** What each workspace on the server may use, one entry for every limit that can be set. Empty where the product is hosted for you: a workspace takes its limits from its plan there. */
      limits: Array<{
          /** Which limit this is: `transactional`, `marketing`, `contacts`, `domains` or `members`. */
          id: string
          /** How much each workspace may use, or `null` where there is no limit. */
          limit: number | null
        }>
    }
    /** Inspect how the server sends. How a server a team hosts itself sends email: with the engine on the server, or through Nextmail, OpenEmail, Cloudflare Email or Amazon SES. It says whether a key is saved and never the key. Only the owner of the server, signed in, is told how many domains it holds, and on our cloud it says the email goes through Nextmail. */
    inspect: {
      object: 'server_sending'
      /** What the owner chose in the dashboard: `platform` for Nextmail, `engine` for the engine on this server, `openemail` for OpenEmail, `cloudflare` for Cloudflare Email or `ses` for Amazon SES. `null` while nothing was chosen there, and the settings the server started with decide. */
      way: 'platform' | 'engine' | 'openemail' | 'cloudflare' | 'ses' | null
      /** How the server sends right now, or `null` while it cannot send. On our cloud it is `platform` while Nextmail is connected. */
      running: 'platform' | 'engine' | 'openemail' | 'cloudflare' | 'ses' | null
      /** Whether an API key of Nextmail is saved. The key is never returned. */
      key: boolean
      /** Whether an account API key of OpenEmail is saved. The key is never returned. */
      openEmailKey: boolean
      /** Whether an API token of Cloudflare is saved. The token is never returned. */
      cloudflareToken: boolean
      /** Whether an access key for Amazon SES is saved. The key is never returned. */
      amazonSesKey: boolean
      /** The AWS Region the server sends from through Amazon SES, or while it sends another way the Region of the access key that is saved. `null` when there is neither. */
      amazonSesRegion: string | null
      /** Whether opens and clicks are counted. OpenEmail and Cloudflare Email count neither, so the server counts them itself, which takes an address anybody can open over https. It is `false` without one, and while the server cannot send. */
      tracking: boolean
      /** Whether the engine is installed on this server, so that it can be chosen. */
      engine: boolean
      /** How many domains the workspaces of this server have. A domain is registered with one way of sending, so the way can change only while this is 0. It counts every workspace, so only the owner of the server is told: anybody else, and every caller on our cloud, gets `null`. */
      domains: number | null
      /** Where the server takes email over SMTP, with an API key as the password, or `null` while SMTP is off. Only a server a team hosts itself has it. */
      smtp: {
          /** The name a program connects to for SMTP: the host of the server's address. */
          host: string
          /** The port that speaks TLS from the first byte, or `null` when it is off. */
          port: number | null
          /** The address the port without TLS listens on, or `null` when it is off. It takes a sign-in only from this machine and from trusted proxies. */
          plainHost: string | null
          /** The port without TLS, or `null` when it is off. */
          plainPort: number | null
        } | null
    }
  }
  account: {
    /** Retrieve account. Who is asking and every workspace they can open. A workspace a person was invited to is not one of them until they join it. */
    get: {
      object: 'account'
      /** How the request was signed: `session` for a signed-in person, `key` for an API key. */
      kind: 'session' | 'key' | 'demo'
      /** The signed-in person, or `null` when an API key is asking. */
      user: {
          /** The id of the person. */
          id: string
          /** The name of the person. */
          name: string
          /** The address of the person. */
          email: string
          /** The address of their picture, or `null`. */
          image: string | null
        } | null
      /** The workspaces this credential can act in. */
      workspaces: Array<{
          /** The id of the workspace. */
          id: string
          /** The name of the workspace. */
          name: string
          /** The address of the picture of the workspace, or `null` when it has none. */
          image: string | null
          /** The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan. */
          plan: string
          /** The role of the person there, or `null` for an API key. */
          role: 'owner' | 'admin' | 'member' | 'viewer' | null
          /** Whether this is the workspace the request acts in. */
          current: boolean
        }>
    }
  }
  methods: {
    /** List methods. Everything this API can do: each method with its route, its tool name, the scope it needs and a sample input. */
    list: {
      object: 'list'
      /** The items on this page. */
      data: Array<{
          object: 'method'
          /** The name of the method, such as `emails.send`. */
          name: string
          /** The group the method belongs to. */
          namespace: 'emails' | 'broadcasts' | 'audiences' | 'templates' | 'automations' | 'metrics' | 'domains' | 'apiKeys' | 'webhooks' | 'logs' | 'workspace' | 'members' | 'methods' | 'account' | 'inbound' | 'contacts' | 'billing' | 'ask' | 'suppressions' | 'runs' | 'events' | 'imports' | 'topics' | 'contactProperties' | 'images' | 'server' | 'inboxes' | 'labels' | 'threads' | 'drafts' | 'notes'
          /** What the method does within its group. */
          call: 'send' | 'create' | 'get' | 'list' | 'update' | 'remove' | 'verify' | 'publish' | 'pause' | 'resume' | 'invite' | 'test' | 'deliveries' | 'redeliver' | 'plans' | 'checkout' | 'portal' | 'close' | 'invoices' | 'batch' | 'cancel' | 'retry' | 'chats' | 'chat' | 'save' | 'forget' | 'duplicate' | 'enroll' | 'versions' | 'version' | 'starters' | 'starter' | 'restore' | 'backfill' | 'inspect' | 'render' | 'edit' | 'join' | 'leave' | 'add' | 'upload' | 'attachments' | 'attachment' | 'connections' | 'connect' | 'disconnect' | 'claim' | 'dns' | 'decline' | 'emails' | 'reply' | 'forward' | 'write'
          /** `query` for a method that only reads and is called with GET, `mutation` for every other method. */
          kind: 'query' | 'mutation'
          /** The method in a few words. */
          title: string
          /** What the method does. */
          description: string
          /** A sentence a person could say to the assistant to have it use this method. The assistant uses only the methods that have a `tool`. */
          ask: string
          /** What it does to your data: `read`, `write`, `send` or `destroy`. */
          effect: 'read' | 'write' | 'send' | 'destroy'
          /** The permission the caller needs. A method that answers a signed-in person only says so in its description, and no key can call it. */
          scope: 'emails:send' | 'emails:read' | 'emails:write' | 'broadcasts:read' | 'broadcasts:write' | 'audiences:read' | 'audiences:write' | 'templates:read' | 'templates:write' | 'automations:read' | 'automations:write' | 'metrics:read' | 'domains:read' | 'domains:write' | 'api_keys:read' | 'api_keys:write' | 'webhooks:read' | 'webhooks:write' | 'logs:read' | 'workspace:read' | 'workspace:write' | 'methods:read' | 'account:read' | 'suppressions:read' | 'suppressions:write' | 'events:read' | 'events:write' | 'imports:read' | 'imports:write' | 'images:read' | 'images:write'
          /** A second permission the caller needs, or `null`. */
          alsoNeeds: 'emails:send' | 'emails:read' | 'emails:write' | 'broadcasts:read' | 'broadcasts:write' | 'audiences:read' | 'audiences:write' | 'templates:read' | 'templates:write' | 'automations:read' | 'automations:write' | 'metrics:read' | 'domains:read' | 'domains:write' | 'api_keys:read' | 'api_keys:write' | 'webhooks:read' | 'webhooks:write' | 'logs:read' | 'workspace:read' | 'workspace:write' | 'methods:read' | 'account:read' | 'suppressions:read' | 'suppressions:write' | 'events:read' | 'events:write' | 'imports:read' | 'imports:write' | 'images:read' | 'images:write' | null
          /** How to call it over HTTP. */
          http: {
              /** The HTTP verb. */
              method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
              /** The path, with each value to fill in written in braces, such as `{id}` or `{automationId}`. */
              path: string
            }
          /** The name of the same method as an MCP tool, or null for the few that are not tools. */
          tool: string | null
          /** An input that works, to start from. */
          sample: {
              [key: string]: unknown
            }
        }>
      /** How many items match in all, on every page together. */
      total: number
      /** Whether more items follow this page. */
      hasMore: boolean
    }
  }
  ask: {
    /** Ask the assistant. Answers a question about the workspace by looking it up with the methods of this API. The question can carry files, such as a list of contacts, an email or a screenshot. A change is never carried out by asking: the answer holds the change it proposes, and sending that back as run carries it out. */
    send: {
      object: 'ask_answer'
      /** The answer, as plain text. */
      text: string
      /** The methods that were run to find the answer. */
      steps: Array<{
          /** The method that was run. */
          call: string
          /** The method in a few words. */
          title: string
          /** Whether it worked. */
          ok: boolean
        }>
      /** A change the assistant wants to make and is waiting for a yes on, or `null`. */
      proposal: {
          /** The method the assistant wants to run. */
          call: string
          /** The method in a few words. */
          title: string
          /** What running it would do. */
          description: string
          /** What it does to your data: `write`, `send` or `destroy`. */
          effect: 'read' | 'write' | 'send' | 'destroy'
          /** The input it would be run with. */
          input: {
              [key: string]: unknown
            }
          /** What the input alone does not say, for a change that sends or deletes by an id: who an email goes to, its subject and its text, or what would be deleted. Show it to the person beside `input` before they confirm. */
          shown?: {
              [key: string]: unknown
            }
          /** Only in the answer to a question that carried files, when the assistant wants the same change for several rows of a file: every input, in order, up to 50. `input` is then the first. Confirm it by sending them back as `run.batch`. */
          batch?: Array<{
              [key: string]: unknown
            }>
        } | null
      /** What a confirmed change returned, or `null`. For a batch, a list with what each input returned or why it was refused, and how many were done. */
      result: {
          [key: string]: unknown
        } | null
    }
  }
}
