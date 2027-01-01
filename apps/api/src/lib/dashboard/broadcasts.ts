import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { emailRoomOf, limitRefused } from '#api/lib/dashboard/plan-usage'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import {
  DASHBOARD_BROADCAST_PAUSE_REASONS,
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  byId,
  dashboardId,
  dashboardName,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import { shownText } from '#api/lib/dashboard/tool-preview'
import type {
  DashboardAudienceRow,
  DashboardBroadcastRow,
  DashboardContext,
} from '#api/types/interfaces/dashboard'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardDesignedBody } from '#api/types/interfaces/dashboard-design'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_DEFAULT_SUBJECT,
  DASHBOARD_NAME_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import { everyRow, isoOf, isoOrNull, pageOf, removedOf } from '#api/lib/dashboard/page'
import {
  bodyWithLink,
  startBroadcast,
  unsubscribeLinkOf,
} from '#api/lib/dashboard/broadcast-send'
import { begun } from '#api/lib/dashboard/ask-once'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { contactIn } from '#api/lib/dashboard/contact-rows'
import { propertiesOf } from '#api/lib/dashboard/properties'
import {
  broadcastFromStarter,
  broadcastStarterFields,
  starterAloneWhenMade,
} from '#api/lib/dashboard/starters'
import { topicsKnown } from '#api/lib/dashboard/topics'
import {
  DASHBOARD_BROADCAST_FILLED_KEYS,
  DASHBOARD_BROADCAST_LEASE_MS,
  DASHBOARD_BROADCAST_NOT_STARTED,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
  dashboardUnsubscribeFooterHtml,
  dashboardUnsubscribeFooterText,
} from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_COPY_SUFFIX, DASHBOARD_TEST_SUBJECT } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPICS_FIELD,
} from '#api/constants/dashboard-people'
import {
  DASHBOARD_BROADCAST_DESIGN_HOLDER,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_OPERATION_KINDS,
  DASHBOARD_DESIGN_OPERATIONS_NOTE,
  DASHBOARD_DESIGNED_BLANK,
} from '#api/constants/dashboard-design'
import {
  designAloneWhenChanged,
  designAloneWhenMade,
  designedBodyOf,
  designEdited,
} from '#api/lib/dashboard/design-body'
import { designOperations } from '#api/lib/dashboard/design-operations'
import { designInput, designView } from '#api/lib/dashboard/design-schemas'
import { emailAddress, emailAddresses } from '#api/lib/dashboard/email-input'
import {
  emailView,
  refuseTestKeyPreview,
  sendEmail,
} from '#api/lib/dashboard/emails'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { sendingDomainOf } from '#api/lib/dashboard/sender'
import { filledSlots, filledSubject } from '#api/lib/dashboard/slots'
import { storedWithRoom } from '#api/lib/dashboard/text-room'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const broadcastView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.BROADCAST),
  id: z.string().describe('The id of the broadcast.'),
  name: z.string().describe('The name of the broadcast. Recipients never see it.'),
  subject: z.string().describe('The subject line.'),
  audienceId: z.string().describe('The id of the audience it goes to.'),
  audienceName: z.string().describe('The name of that audience.'),
  topicId: z
    .string()
    .nullable()
    .describe(
      'The id of the topic it is sent on, or `null`. On a topic it only reaches the contacts who get that topic.',
    ),
  status: z
    .nativeEnum({ ...DASHBOARD_BROADCAST_STATUSES })
    .describe(
      '`draft` until it is sent or scheduled, `scheduled` until its time, `sending` while it goes out, `sent` after that.',
    ),
  pausedReason: z
    .nativeEnum({ ...DASHBOARD_BROADCAST_PAUSE_REASONS })
    .nullable()
    .describe(
      'Why it is not going on right now, or `null`. `limit` means the plan has no marketing emails left this month. It goes on by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `service` means the service that sends takes none of it for now, such as at its limit for a day, and `pausedDetail` says more. It goes on by itself once that service does. `sender` means the domain of its sender is not verified. It goes on once it is, and after a day whoever is left counts in `failed`.',
    ),
  pausedDetail: z
    .string()
    .describe(
      'What the service that sends said about it while `pausedReason` is `service`. Empty when there is nothing to add.',
    ),
  scheduledAt: dashboardTime
    .nullable()
    .describe('When it starts sending, or `null` when no time is set.'),
  sentAt: dashboardTime.nullable().describe('When the last message was handed over, or `null`.'),
  recipients: z
    .number()
    .int()
    .nonnegative()
    .describe('Before it sends, how many people are subscribed to its audience. Once it starts sending, how many messages it has handed over.'),
  delivered: z.number().int().nonnegative().describe('How many messages were delivered.'),
  failed: z.number().int().nonnegative().describe('How many could not be sent.'),
  failedDetail: z
    .string()
    .describe('Why the last of those could not be sent. Empty while there is none.'),
  from: z.string().describe('The sender, such as `Acme <news@mail.example.com>`.'),
  replyTo: z
    .string()
    .describe(
      'The address replies go to. Empty when it is the default of the workspace, or the sender when there is none.',
    ),
  openTracking: z
    .boolean()
    .describe('Whether the opens of its messages are counted. On unless it was switched off.'),
  clickTracking: z
    .boolean()
    .describe('Whether the clicks in its messages are counted. On unless it was switched off.'),
  html: z.string().nullable().describe('The HTML of the message, or `null`.'),
  text: z.string().nullable().describe('The plain text of the message, or `null`.'),
  design: designView
    .nullable()
    .describe(
      'The blocks the broadcast is built from, or `null` for a broadcast written as HTML. When it is set, `html` and `text` are made from it.',
    ),
  createdAt: dashboardTime.describe('When the broadcast was made.'),
})

export const broadcastListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_BROADCAST_STATUSES })
    .optional()
    .describe('Only broadcasts in this state: `draft`, `scheduled`, `sending` or `sent`.'),
  audienceId: dashboardId.optional().describe('Only broadcasts for this audience.'),
})

const broadcastReplyTo = z.union([z.literal(''), emailAddress])

const broadcastCreateFields = z.object({
  name: dashboardName.describe('A name to recognise the broadcast by. Recipients never see it.'),
  audienceId: dashboardId.describe('The id of the audience to send to.'),
  topicId: dashboardId
    .nullable()
    .optional()
    .describe(
      'The id of a topic. The broadcast then only reaches the contacts who get that topic, and its unsubscribe link takes a reader out of the topic and not out of everything.',
    ),
  subject: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .default(DASHBOARD_DEFAULT_SUBJECT)
    .describe(
      'The subject line. `{{first_name}}`, `{{last_name}}`, `{{email}}` and the keys of your contact properties are filled in for each contact.',
    ),
  from: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .default('')
    .describe('The sender, on a verified domain, such as `Acme <news@mail.example.com>`.'),
  replyTo: broadcastReplyTo
    .optional()
    .describe(
      'The address replies go to, when it is not the sender. Empty to leave it to the default of the workspace.',
    ),
  openTracking: z
    .boolean()
    .default(true)
    .describe(
      'Whether to count the opens of its messages. Without it, yes. A broadcast follows its own switches, not those of its domain.',
    ),
  clickTracking: z
    .boolean()
    .default(true)
    .describe(
      'Whether to count the clicks in its messages, which rewrites its links. Without it, yes.',
    ),
  html: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe(
      'The HTML of the message. The same variables as the subject, and `{{unsubscribe_url}}` for the unsubscribe link, which is added at the end when the HTML has none. Leave it out with `design`.',
    ),
  text: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe(
      'The plain text of the message, with the same variables. An unsubscribe link is added at its end when it has no `{{unsubscribe_url}}`. Leave it out with `design`.',
    ),
  design: designInput
    .nullable()
    .optional()
    .describe(
      'The message as blocks, in place of `html` and `text`, which are then made from it. The same variables stand in the text of a block, and `{{unsubscribe_url}}` as the whole `href` of a link. `null` or nothing for a broadcast written as HTML.',
    ),
  ...broadcastStarterFields,
})

export const broadcastCreateInput = broadcastCreateFields
  .superRefine(designAloneWhenMade(DASHBOARD_BROADCAST_DESIGN_HOLDER))
  .superRefine(starterAloneWhenMade(DASHBOARD_BROADCAST_DESIGN_HOLDER))

const broadcastUpdateFields = byId.extend({
  name: dashboardName.optional().describe('A new name.'),
  audienceId: dashboardId.optional().describe('The id of another audience to send to.'),
  topicId: dashboardId
    .nullable()
    .optional()
    .describe('The id of another topic, or `null` to send on no topic.'),
  subject: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_TEXT_MAX)
    .optional()
    .describe('A new subject line.'),
  from: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .optional()
    .describe('A new sender, on a verified domain.'),
  replyTo: broadcastReplyTo
    .optional()
    .describe(
      'A new address for replies. Empty to leave it to the default of the workspace, or to the sender when there is none.',
    ),
  openTracking: z.boolean().optional().describe('Whether to count the opens of its messages.'),
  clickTracking: z.boolean().optional().describe('Whether to count the clicks in its messages.'),
  html: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .nullable()
    .optional()
    .describe(
      'New HTML, or `null` to remove it. A broadcast built from blocks takes `design` in its place.',
    ),
  text: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .nullable()
    .optional()
    .describe(
      'New plain text, or `null` to remove it. A broadcast built from blocks takes `design` in its place.',
    ),
  design: designInput
    .nullable()
    .optional()
    .describe(
      'New blocks, as the whole design. The HTML and the plain text are made from them again. `null` turns the broadcast into one written as HTML, which keeps the HTML and the plain text it has unless they come with it.',
    ),
})

export const broadcastUpdateInput = broadcastUpdateFields.superRefine(
  designAloneWhenChanged(DASHBOARD_BROADCAST_DESIGN_HOLDER),
)

export const broadcastEditInput = byId.extend({
  operations: designOperations.describe(DASHBOARD_DESIGN_OPERATIONS_NOTE),
})

export const broadcastDuplicateInput = byId.extend({
  name: dashboardName
    .optional()
    .describe('A name for the copy. Without it the name gets "(copy)" added.'),
})

export const broadcastTestInput = byId.extend({
  to: emailAddresses.describe('Who gets the test: one address, or up to 50.'),
})

export const broadcastSendInput = byId.extend({
  scheduledAt: z
    .string()
    .datetime()
    .optional()
    .describe(
      'When to start sending, as an ISO 8601 time in UTC that ends in `Z`, such as `2026-12-01T09:00:00Z`. Without it the broadcast starts now.',
    ),
})

const audienceNames = async (context: DashboardContext): Promise<Map<string, string>> =>
  new Map(
    (await everyRow(context, DASHBOARD_COLLECTIONS.AUDIENCES)).map((audience) => [
      audience.id,
      audience.name,
    ]),
  )

export const broadcastViewOf = (
  row: DashboardBroadcastRow,
  audiences: Map<string, string>,
): z.input<typeof broadcastView> => ({
  object: DASHBOARD_OBJECTS.BROADCAST,
  id: row.id,
  name: row.name,
  subject: row.subject,
  audienceId: row.audienceId,
  audienceName: audiences.get(row.audienceId) ?? '',
  topicId: row.topicId ?? null,
  status: row.status,
  pausedReason: row.pausedReason ?? null,
  pausedDetail: row.pausedDetail ?? '',
  scheduledAt: isoOrNull(row.scheduledAt),
  sentAt: isoOrNull(row.sentAt),
  recipients: row.recipients,
  delivered: row.delivered,
  openTracking: row.openTracking,
  clickTracking: row.clickTracking,
  failed: row.failed,
  failedDetail: row.failedDetail ?? '',
  from: row.from,
  replyTo: row.replyTo ?? '',
  html: row.html,
  text: row.text,
  design: row.design ?? null,
  createdAt: isoOf(row.createdAt),
})

const audienceOf = async (context: DashboardContext, id: string): Promise<DashboardAudienceRow> => {
  const audience = await context.store.get(
    DASHBOARD_COLLECTIONS.AUDIENCES,
    context.actor.workspaceId,
    id,
  )
  if (!audience) throw refused(DASHBOARD_REFUSALS.AUDIENCE_MISSING)
  return audience
}

const broadcastOf = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardBroadcastRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.BROADCASTS,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.BROADCAST, id)
  return row
}

export const listBroadcasts = async (
  context: DashboardContext,
  input: z.output<typeof broadcastListInput>,
) => {
  const audiences = await audienceNames(context)
  return pageOf(
    context,
    DASHBOARD_COLLECTIONS.BROADCASTS,
    input,
    { status: input.status, audienceId: input.audienceId },
    (row) => broadcastViewOf(row, audiences),
  )
}

export const getBroadcast = async (context: DashboardContext, input: z.output<typeof byId>) =>
  broadcastViewOf(await broadcastOf(context, input.id), await audienceNames(context))

const topicIdOf = async (
  context: DashboardContext,
  id: string | null | undefined,
): Promise<string | null> => {
  if (!id) return null
  await topicsKnown(context.store, context.actor.workspaceId, [id])
  return id
}

const filledNames = async (context: DashboardContext): Promise<string[]> => [
  ...DASHBOARD_BROADCAST_FILLED_KEYS,
  ...(await propertiesOf(context.store, context.actor.workspaceId)).map(
    (property) => property.key,
  ),
]

export const createBroadcast = async (
  context: DashboardContext,
  given: z.output<typeof broadcastCreateInput>,
) => {
  const input = await broadcastFromStarter(given, () => filledNames(context), context.ports.appUrl)
  const audience = await audienceOf(context, input.audienceId)
  const body = await designedBodyOf(
    DASHBOARD_BROADCAST_DESIGN_HOLDER,
    DASHBOARD_DESIGNED_BLANK,
    input,
  )
  const now = context.ports.now()
  const row = await context.store.put(DASHBOARD_COLLECTIONS.BROADCASTS, {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.BROADCAST),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    name: input.name,
    subject: input.subject,
    audienceId: audience.id,
    topicId: await topicIdOf(context, input.topicId),
    status: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    scheduledAt: null,
    sentAt: null,
    recipients: audience.subscribed,
    delivered: 0,
    from: input.from,
    replyTo: input.replyTo ?? '',
    ...body,
    ...DASHBOARD_BROADCAST_NOT_STARTED,
    openTracking: input.openTracking,
    clickTracking: input.clickTracking,
  })
  return broadcastViewOf(row, new Map([[audience.id, audience.name]]))
}

const bodyOf = (row: DashboardBroadcastRow): DashboardDesignedBody => ({
  design: row.design ?? null,
  html: row.html,
  text: row.text,
})

const editable = (row: DashboardBroadcastRow): boolean =>
  row.status === DASHBOARD_BROADCAST_STATUSES.DRAFT ||
  row.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED

const editableBroadcastOf = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardBroadcastRow> => {
  const row = await broadcastOf(context, id)
  if (!editable(row)) throw refused(DASHBOARD_REFUSALS.BROADCAST_SENT)
  return row
}

const broadcastChanged = async (
  context: DashboardContext,
  id: string,
  change: (row: DashboardBroadcastRow) => Promise<DashboardBroadcastRow>,
): Promise<DashboardBroadcastRow> => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.BROADCASTS, {
    read: () => editableBroadcastOf(context, id),
    change,
    held: ({ status, dueAt }) => ({ status, dueAt: dueAt ?? null }),
  })
  if (!changed) throw refused(DASHBOARD_REFUSALS.BROADCAST_SENT)
  return changed.after
}

export const updateBroadcast = async (
  context: DashboardContext,
  input: z.output<typeof broadcastUpdateInput>,
) => {
  const saved = await broadcastChanged(context, input.id, async (row) => {
    const audience = await audienceOf(context, input.audienceId ?? row.audienceId)
    const body = await designedBodyOf(DASHBOARD_BROADCAST_DESIGN_HOLDER, bodyOf(row), input)
    return {
      ...row,
      updatedAt: context.ports.now(),
      name: input.name ?? row.name,
      subject: input.subject ?? row.subject,
      audienceId: audience.id,
      topicId:
        input.topicId === undefined
          ? (row.topicId ?? null)
          : await topicIdOf(context, input.topicId),
      recipients: audience.subscribed,
      from: input.from ?? row.from,
      replyTo: input.replyTo ?? row.replyTo ?? '',
      openTracking: input.openTracking ?? row.openTracking,
      clickTracking: input.clickTracking ?? row.clickTracking,
      ...body,
    }
  })
  return broadcastViewOf(saved, await audienceNames(context))
}

export const editBroadcast = async (
  context: DashboardContext,
  input: z.output<typeof broadcastEditInput>,
) => {
  const saved = await broadcastChanged(context, input.id, async (row) => {
    const held = bodyOf(row)
    const body = await designedBodyOf(DASHBOARD_BROADCAST_DESIGN_HOLDER, held, {
      design: designEdited(DASHBOARD_BROADCAST_DESIGN_HOLDER, held.design, input.operations),
    })
    return { ...row, updatedAt: context.ports.now(), ...body }
  })
  return broadcastViewOf(saved, await audienceNames(context))
}

const contactsWith = async (
  context: DashboardContext,
  filters: Record<string, string>,
): Promise<number> => {
  const page = await context.store.list(DASHBOARD_COLLECTIONS.CONTACTS, {
    workspaceId: context.actor.workspaceId,
    filters,
    limit: 1,
    offset: 0,
  })
  return page.total
}

const fewestReaders = async (
  context: DashboardContext,
  audience: DashboardAudienceRow,
  topicId: string | null,
): Promise<number> => {
  const topic = topicId
    ? await context.store.get(DASHBOARD_COLLECTIONS.TOPICS, context.actor.workspaceId, topicId)
    : null
  if (!topic) return audience.subscribed
  const field = `${DASHBOARD_TOPICS_FIELD}.${topic.id}`
  if (topic.defaultSubscription === DASHBOARD_TOPIC_CHOICES.OPT_IN) {
    const left = await contactsWith(context, { [field]: DASHBOARD_TOPIC_CHOICES.OPT_OUT })
    return Math.max(0, audience.subscribed - left)
  }
  const [everyone, joined] = await Promise.all([
    contactsWith(context, {}),
    contactsWith(context, { [field]: DASHBOARD_TOPIC_CHOICES.OPT_IN }),
  ])
  return Math.max(0, audience.subscribed - (everyone - joined))
}

const refuseWhenTooLarge = async (
  context: DashboardContext,
  audience: DashboardAudienceRow,
  topicId: string | null,
  at: number,
): Promise<void> => {
  const workspace = await workspaceRowOf(context)
  const counted = at < workspace.plan.renewsAt ? workspace : { ...workspace, usage: {} }
  const room = emailRoomOf(counted, DASHBOARD_LIMIT_IDS.MARKETING)
  if (room < 1 || (await fewestReaders(context, audience, topicId)) > room) {
    throw limitRefused(workspace, DASHBOARD_REFUSALS.EMAIL_LIMIT)
  }
}

export const sendBroadcastPreview = async (
  context: DashboardContext,
  input: z.output<typeof broadcastSendInput>,
): Promise<DashboardToolPreview> => {
  const row = await editableBroadcastOf(context, input.id)
  const { name, subscribed } = await audienceOf(context, row.audienceId)
  return {
    pinned: {},
    shown: {
      broadcast: row.name,
      from: row.from,
      audience: name,
      subscribed,
      subject: shownText(row.subject),
    },
  }
}

export const sendBroadcast = async (
  context: DashboardContext,
  input: z.output<typeof broadcastSendInput>,
) => {
  const row = await editableBroadcastOf(context, input.id)
  const { bulkRefusal } = context.ports
  if (bulkRefusal) throw refusedBecause(DASHBOARD_REFUSALS.BROADCASTS_OFF, bulkRefusal)
  const now = context.ports.now()
  const at = input.scheduledAt ? Date.parse(input.scheduledAt) : now
  if (at < now) throw refused(DASHBOARD_REFUSALS.BROADCAST_PAST)
  const sending = Boolean(context.ports.deliverMany)
  const sender = sending ? begun(sendingDomainOf(context, row.from)) : null
  const audience = await audienceOf(context, row.audienceId)
  const names = new Map([[audience.id, audience.name]])
  if (!row.subject.trim()) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT)
  if (row.design ? row.design.body.length === 0 : !row.html && !row.text) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_NO_BODY)
  }
  if (sending) {
    await sender
    if (audience.subscribed === 0) throw refused(DASHBOARD_REFUSALS.BROADCAST_EMPTY)
    await refuseWhenTooLarge(context, audience, row.topicId, at)
  }
  const atOnce = sending && at === now
  const scheduled = await context.store.amend(
    DASHBOARD_COLLECTIONS.BROADCASTS,
    row.workspaceId,
    row.id,
    {
      at: now,
      when: { status: row.status },
      set: {
        ...DASHBOARD_BROADCAST_NOT_STARTED,
        status: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
        scheduledAt: at,
        recipients: audience.subscribed,
        dueAt: atOnce ? now + DASHBOARD_BROADCAST_LEASE_MS : at,
      },
    },
  )
  if (!scheduled) throw refused(DASHBOARD_REFUSALS.BROADCAST_SENT)
  if (!atOnce) return broadcastViewOf(scheduled, names)
  const started = await startBroadcast(context.store, context.ports, scheduled)
  return broadcastViewOf(started ?? scheduled, names)
}

export const duplicateBroadcast = async (
  context: DashboardContext,
  input: z.output<typeof broadcastDuplicateInput>,
) => {
  const row = await broadcastOf(context, input.id)
  const audience = await audienceOf(context, row.audienceId)
  const now = context.ports.now()
  const copy = await storedWithRoom(context, DASHBOARD_COLLECTIONS.BROADCASTS, {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.BROADCAST),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    name: input.name ?? `${row.name}${DASHBOARD_COPY_SUFFIX}`.slice(0, DASHBOARD_NAME_MAX),
    subject: row.subject,
    audienceId: audience.id,
    topicId: row.topicId ?? null,
    status: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    scheduledAt: null,
    sentAt: null,
    recipients: audience.subscribed,
    delivered: 0,
    from: row.from,
    replyTo: row.replyTo ?? '',
    ...bodyOf(row),
    ...DASHBOARD_BROADCAST_NOT_STARTED,
    openTracking: row.openTracking,
    clickTracking: row.clickTracking,
  })
  return broadcastViewOf(copy, new Map([[audience.id, audience.name]]))
}

export const testBroadcast = async (
  context: DashboardContext,
  input: z.output<typeof broadcastTestInput>,
) => {
  refuseTestKeyPreview(context, input.to)
  const row = await broadcastOf(context, input.id)
  if (!row.from) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SENDER)
  if (!row.subject.trim()) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT)
  const [first] = Array.isArray(input.to) ? input.to : [input.to]
  const readsContacts = context.actor.scopes.includes(DASHBOARD_SCOPES.AUDIENCES_READ)
  const known =
    first && readsContacts
      ? await contactIn(context.store, context.actor.workspaceId, row.audienceId, first)
      : null
  const link = known
    ? await unsubscribeLinkOf(context.ports, known.workspaceId, known.id, row.topicId)
    : ''
  const values: Record<string, string> = {
    [DASHBOARD_FIRST_NAME_KEY]: known?.firstName ?? '',
    [DASHBOARD_LAST_NAME_KEY]: known?.lastName ?? '',
    [DASHBOARD_EMAIL_KEY]: known?.email ?? first ?? '',
    [DASHBOARD_UNSUBSCRIBE_KEY]: link,
  }
  const html = bodyWithLink(row.html, link, dashboardUnsubscribeFooterHtml)
  const text = bodyWithLink(row.text, link, dashboardUnsubscribeFooterText)
  const subject = filledSubject(row.subject, values)
  return sendEmail(
    context,
    {
      from: row.from,
      to: input.to,
      ...(row.replyTo ? { replyTo: row.replyTo } : {}),
      subject: `${DASHBOARD_TEST_SUBJECT}${subject}`,
      ...(html ? { html: filledSlots(html, values, true) } : {}),
      ...(text ? { text: filledSlots(text, values, false) } : {}),
    },
    { tracking: { opens: row.openTracking, clicks: row.clickTracking }, joins: false },
  )
}

export const removeBroadcast = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await broadcastOf(context, input.id)
  await context.store.remove(DASHBOARD_COLLECTIONS.BROADCASTS, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.BROADCAST, row.id)
}

export const broadcastsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create broadcast',
  description:
    'Creates a draft broadcast for one audience, written as `html`, built from blocks with `design`, or begun from a ready-made template with `starter`. Nothing is sent until you send it.',
  ask: 'Draft a broadcast called December product update for the Newsletter audience.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BROADCASTS },
  input: broadcastCreateInput,
  output: broadcastView,
  sample: { name: 'December product update', audienceId: 'aud_01', subject: 'What is new' },
  run: createBroadcast,
})

export const broadcastsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update broadcast',
  description:
    'Changes the name, audience, topic, subject, sender, reply address or message of a broadcast that has not started sending. A scheduled one keeps its time.',
  ask: 'Change the subject of bc_05 to What is new in December.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_BROADCAST },
  asTool: {
    brief: {
      design: 'It is shaped like the `design` of `broadcasts_create`.',
    },
  },
  input: broadcastUpdateInput,
  output: broadcastView,
  sample: { id: 'bc_05', subject: 'What is new in December' },
  run: updateBroadcast,
})

export const broadcastsEdit = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Edit broadcast design',
  description:
    'Changes single blocks of a broadcast built from blocks, in place of sending its whole design, while it is a draft or scheduled: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. It takes the operations `templates.edit` takes. They run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again, and the audience, the recipients and the schedule stay as they are.',
  ask: 'Change the headline of the holiday support hours broadcast to Our hours over the holidays.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BROADCAST_EDIT },
  asTool: {
    brief: {
      operations: 'Each is shaped like an operation of `templates_edit`.',
    },
  },
  input: broadcastEditInput,
  output: broadcastView,
  sample: {
    id: 'bc_05',
    operations: [
      {
        op: DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE,
        id: 'headline',
        set: { text: 'Our hours over the holidays' },
      },
      {
        op: DASHBOARD_DESIGN_OPERATION_KINDS.INSERT,
        block: {
          kind: DASHBOARD_DESIGN_KINDS.BUTTON,
          text: 'Visit the help center',
          href: 'https://example.com/help',
        },
      },
    ],
  },
  run: editBroadcast,
})

export const broadcastsSend = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.SEND,
  title: 'Send broadcast',
  description:
    'Sends a broadcast now, or at `scheduledAt`, to everyone subscribed to its audience. It is refused without a subject or a message, with a sender not on a verified domain, when nobody is subscribed, or when the plan stops at its limit and has too few emails left this month. A paid plan charges for the ones past it. Sending a scheduled one again replaces its time, and deleting a broadcast is the only way to stop it.',
  ask: 'Send bc_05 tomorrow at nine.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BROADCAST_SEND },
  input: broadcastSendInput,
  output: broadcastView,
  sample: { id: 'bc_05' },
  asToolPreview: sendBroadcastPreview,
  run: sendBroadcast,
})

export const broadcastsDuplicate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.DUPLICATE,
  title: 'Duplicate broadcast',
  description:
    'Copies a broadcast into a new draft: its audience, topic, sender, reply address, subject and message. It works on one that was already sent, and the copy is not scheduled.',
  ask: 'Make a copy of the October update broadcast.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BROADCAST_DUPLICATE },
  input: broadcastDuplicateInput,
  output: broadcastView,
  sample: { id: 'bc_04' },
  run: duplicateBroadcast,
})

export const broadcastsTest = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.TEST,
  title: 'Send test of broadcast',
  description:
    'Sends the broadcast as it is saved now to the addresses you give, with "[Test]" before the subject, and leaves the broadcast as it is. It needs a sender, a subject and a message, and it is a real email that counts as one. Only `{{first_name}}`, `{{last_name}}`, `{{email}}` and `{{unsubscribe_url}}` are filled in, and the names and the link are empty unless the first address is a contact of the audience and the key may read contacts, which one with sending access may not. A test key may send it to test addresses only, and the email is then simulated.',
  ask: 'Send me a test of the winter sale broadcast.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BROADCAST_TEST },
  input: broadcastTestInput,
  output: emailView,
  sample: { id: 'bc_05', to: 'you@example.com' },
  run: testBroadcast,
})

export const broadcastsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve broadcast',
  description: 'One broadcast with its audience, its schedule and how many it reached.',
  ask: 'How many people did bc_04 reach?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.BROADCASTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BROADCAST },
  input: byId,
  output: broadcastView,
  sample: { id: 'bc_04' },
  run: getBroadcast,
})

export const broadcastsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List broadcasts',
  description: 'The broadcasts of the workspace, newest first, by status and audience.',
  ask: 'Which broadcasts are scheduled?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.BROADCASTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BROADCASTS },
  input: broadcastListInput,
  output: listOf(broadcastView),
  sample: { status: DASHBOARD_BROADCAST_STATUSES.SCHEDULED },
  run: listBroadcasts,
})

export const broadcastsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BROADCASTS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete broadcast',
  description: 'Deletes a broadcast. A scheduled one is never sent, and one that is sending stops. The emails it already sent are kept.',
  ask: 'Delete the draft bc_05.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.BROADCASTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_BROADCAST },
  input: byId,
  output: removedView,
  sample: { id: 'bc_05' },
  run: removeBroadcast,
})
