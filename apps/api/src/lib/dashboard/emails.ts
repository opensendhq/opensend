import {
  DASHBOARD_BATCH_VALIDATIONS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import type {
  DashboardBatchAnswer,
  DashboardBatchDraft,
  DashboardBatchDrafts,
  DashboardBatchItem,
  DashboardContext,
  DashboardEmailDraft,
  DashboardEmailReceipt,
  DashboardEmailRow,
  DashboardEmailTaking,
  DashboardOutgoing,
  DashboardSendOptions,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import {
  DASHBOARD_BATCH_CHARS_MAX,
  DASHBOARD_BATCH_ITEM,
  DASHBOARD_BATCH_TOO_LARGE,
  DASHBOARD_EMAIL_CANCELED_DETAIL,
  DASHBOARD_EMAIL_MOVED_DETAIL,
  DASHBOARD_SENT_UNKEPT,
} from '#api/constants/dashboard-emails'
import {
  dashboardErrorOf,
  forbidden,
  invalidBecause,
  notFound,
  refused,
  refusedAt,
  refusedBecause,
} from '#api/lib/dashboard/errors'
import { charactersOf } from '#api/lib/dashboard/letter-size'
import { emailBatchInput, emailSendInput, emailUpdateInput } from '#api/lib/dashboard/email-input'
import {
  byId,
  dashboardTime,
  emailThreadId,
  listOf,
  pageInput,
  windowInput,
} from '#api/lib/dashboard/schemas'
import {
  DASHBOARD_BODY_FIELDS,
  DASHBOARD_EMAIL_SENT_DETAIL,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_USER_AGENT_HEADER,
} from '#api/constants/dashboard'
import { DASHBOARD_COUNTED_AT_FIELD } from '#api/constants/dashboard-month-counts'
import { DASHBOARD_SMTP_AGENT } from '#api/constants/dashboard-smtp'
import { DASHBOARD_TOOL_EMAILS } from '#api/constants/dashboard-surfaces'
import type { DashboardHandOver } from '#api/types/interfaces/dashboard-images'
import type {
  DashboardBatchDrafted,
  DashboardBatchGroup,
  DashboardDrafted,
  DashboardDraftLookups,
  DashboardSendAhead,
} from '#api/types/interfaces/dashboard-trips'
import type { DashboardMode, DashboardWebhookEvent } from '#api/types/types/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { begun } from '#api/lib/dashboard/ask-once'
import { draftLookups } from '#api/lib/dashboard/draft-lookups'
import { countedOf, emailEventOf, neverLeft, recipientsOf } from '#api/lib/dashboard/email-shape'
import { draftOf, scheduledMoment } from '#api/lib/dashboard/email-draft'
import { isoOf, isoOrNull, pageOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { noteDropped, noteMoved, othersNoted } from '#api/lib/dashboard/automation-cap'
import { emailHeld, heldEmailDropped, heldEmailMoved } from '#api/lib/dashboard/email-holds'
import {
  handOver,
  handOverMany,
  linkAsked,
  withHostedImages,
} from '#api/lib/dashboard/hand-over'
import { idempotent } from '#api/lib/dashboard/idempotency'
import { sentJoined, sentJoinedMany } from '#api/lib/dashboard/inbox-join'
import { joiningBy, threadIdOfEmail } from '#api/lib/dashboard/inbox-rows'
import { retried } from '#api/lib/dashboard/retried'
import { countsWhenItLeaves } from '#api/lib/dashboard/extra-emails'
import { refuseOtherDomain } from '#api/lib/dashboard/sender'
import { isUnreached, isUnsureSend, sendRefusalOf } from '#api/lib/dashboard/send-refusal'
import { sentRowsKept } from '#api/lib/dashboard/sent-rows'
import {
  countedBy,
  limitRefusedNow,
  settleEmails,
  takeEmails,
  uncountEmail,
  whileTaken,
} from '#api/lib/dashboard/plan-usage'
import {
  dropSandboxRun,
  moveSandboxRun,
  refuseWhenSandboxSpent,
  sandboxOutcomeOf,
  sandboxSettling,
} from '#api/lib/dashboard/sandbox'
import { told, tellerFrom, tellerOf } from '#api/lib/dashboard/teller'
import { withTextRoom } from '#api/lib/dashboard/text-room'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { addMetric } from '#api/lib/dashboard/metrics'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'


export const emailEventView = z.object({
  type: z
    .nativeEnum({ ...DASHBOARD_EMAIL_STATUSES })
    .describe('What happened: the status the email moved to.'),
  at: dashboardTime.describe('When it happened.'),
  detail: z.string().describe('More about it, such as the reason for a bounce. Often empty.'),
})

export const emailSummaryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.EMAIL),
  id: z.string().describe('The id of the email.'),
  from: z.string().describe('The sender.'),
  to: z.array(z.string()).describe('Who the email is for.'),
  subject: z.string().describe('The subject line.'),
  status: z
    .nativeEnum({ ...DASHBOARD_EMAIL_STATUSES })
    .describe(
      'Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.',
    ),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .describe(
      '`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.',
    ),
  domain: z.string().describe('The domain it was sent from.'),
  cc: z.array(z.string()).describe('Who got a copy.'),
  bcc: z.array(z.string()).describe('Who got a copy without the others seeing.'),
  replyTo: z.string().nullable().describe('The address replies go to, or `null`.'),
  topicId: z
    .string()
    .nullable()
    .describe(
      'The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does.',
    ),
  scheduledAt: dashboardTime
    .nullable()
    .describe('When it is due to be sent, or `null` for an email sent at once.'),
  createdAt: dashboardTime.describe('When the API accepted the email.'),
})

export const emailAttachmentView = z.object({
  filename: z.string().describe('The name of the file.'),
  contentType: z
    .string()
    .nullable()
    .describe('The media type of the file, or `null` when none was given.'),
  size: z
    .number()
    .int()
    .nullable()
    .describe('The size of the file in bytes, or `null` when it was given by address.'),
  contentId: z
    .string()
    .nullable()
    .describe(
      'The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached.',
    ),
})

export const emailView = emailSummaryView.extend({
  html: z.string().nullable().describe('The message as HTML, or `null`.'),
  text: z.string().nullable().describe('The message as plain text, or `null`.'),
  headers: z.record(z.string(), z.string()).describe('The extra headers you sent, by name.'),
  tags: z.record(z.string(), z.string()).describe('The tags you sent, by name.'),
  attachments: z
    .array(emailAttachmentView)
    .describe('The files that were attached. Their content is not kept.'),
  templateId: z
    .string()
    .nullable()
    .describe('The id of the template it was built from, or `null`.'),
  automation: z
    .object({
      id: z.string().describe('The id of the automation.'),
      runId: z.string().describe('The id of the run.'),
      stepId: z.string().describe('The id of the step that sent it.'),
    })
    .nullable()
    .describe('The automation run that sent it, or `null` for an email you sent yourself.'),
  events: z.array(emailEventView).describe('What has happened to the email, oldest first.'),
})

export const emailDetailView = emailView.extend({
  threadId: emailThreadId,
})

const batchItemView = z.object({
  index: z.number().int().describe('The position of this email in the list you sent, from 0.'),
  id: z
    .string()
    .nullable()
    .describe(
      'The id of the email, or `null` when it was refused. An email that nobody on its topic gets is not refused: it is kept, so it has an id.',
    ),
  status: z
    .nativeEnum({ ...DASHBOARD_EMAIL_STATUSES })
    .nullable()
    .describe(
      'The status of the email, or `null` when it was refused. `failed` for an email that was kept and not sent, because nobody it was for gets its topic.',
    ),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .nullable()
    .describe(
      '`live` for a real email, `test` for an email of the sandbox, or `null` when it was refused.',
    ),
  error: z
    .object({
      code: z
        .string()
        .describe(
          'The code of the refusal, or `topic_opted_out` for an email that was kept as `failed`.',
        ),
      message: z.string().describe('The reason in words.'),
    })
    .nullable()
    .describe(
      'Why it was refused, or why it was kept as `failed` and not sent. `null` for an email that was accepted.',
    ),
})

export const emailBatchView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(batchItemView).describe('One entry for each email you sent, in the same order.'),
  sent: z.number().int().describe('How many were accepted.'),
  failed: z
    .number()
    .int()
    .describe('How many were refused, or kept as `failed` because nobody on their topic gets them.'),
})

export const emailListInput = pageInput.merge(windowInput).extend({
  status: z
    .nativeEnum({ ...DASHBOARD_EMAIL_STATUSES })
    .optional()
    .describe('Only emails in this state.'),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .optional()
    .describe('Only real emails (`live`) or only emails of the sandbox (`test`).'),
})

export const emailSummaryOf = (row: DashboardEmailRow): z.input<typeof emailSummaryView> => ({
  object: DASHBOARD_OBJECTS.EMAIL,
  id: row.id,
  from: row.from,
  to: row.to,
  subject: row.subject,
  status: row.status,
  mode: row.mode,
  domain: row.domain,
  cc: row.cc,
  bcc: row.bcc,
  replyTo: row.replyTo,
  topicId: row.topicId ?? null,
  scheduledAt: isoOrNull(row.scheduledAt),
  createdAt: isoOf(row.createdAt),
})

export const emailViewOf = (row: DashboardEmailRow): z.input<typeof emailView> => ({
  ...emailSummaryOf(row),
  html: row.html,
  text: row.text,
  headers: row.headers,
  tags: row.tags,
  attachments: row.attachments.map((file) => ({ ...file, contentId: file.contentId ?? null })),
  templateId: row.templateId,
  automation: row.automation
    ? { id: row.automation.id, runId: row.automation.runId, stepId: row.automation.stepId }
    : null,
  events: row.events.map((event) => ({ ...event, at: isoOf(event.at) })),
})

export const refuseTestKeyPreview = (context: DashboardContext, to: string | string[]): void => {
  if (context.actor.mode !== DASHBOARD_MODES.TEST) return
  const everyone = Array.isArray(to) ? to : [to]
  if (everyone.some((address) => sandboxOutcomeOf(address) === null)) throw forbidden()
}

const emailRowOf = async (context: DashboardContext, id: string): Promise<DashboardEmailRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.EMAILS, context.actor.workspaceId, id)
  const hidden = context.actor.mode === DASHBOARD_MODES.TEST && row?.mode !== DASHBOARD_MODES.TEST
  if (!row || hidden) throw notFound(DASHBOARD_OBJECTS.EMAIL, id)
  return row
}

const emailWithin = async (context: DashboardContext, id: string): Promise<DashboardEmailRow> => {
  const reading = begun(emailRowOf(context, id))
  await refuseOtherDomain(context, async () => (await reading).domain)
  return reading
}

const emailTold = (
  context: DashboardContext,
  type: DashboardWebhookEvent,
  rows: DashboardEmailRow[],
  detailOf: (row: DashboardEmailRow) => string,
): Promise<void> =>
  told(
    tellerOf(context),
    context.actor.workspaceId,
    rows.map((row) => ({ type, data: emailEventOf(row, detailOf(row)) })),
  )

const linkAhead = ({ ports, actor }: DashboardContext): DashboardSendAhead['link'] =>
  actor.mode === DASHBOARD_MODES.TEST ? undefined : linkAsked(ports, actor.workspaceId)

const acceptedRow = (
  email: DashboardEmailRow,
  handed: DashboardTransportResult | null | undefined,
  now: number,
): DashboardEmailRow => {
  const status =
    email.scheduledAt === null || handed?.status === DASHBOARD_EMAIL_STATUSES.FAILED
      ? (handed?.status ?? DASHBOARD_EMAIL_STATUSES.QUEUED)
      : DASHBOARD_EMAIL_STATUSES.SCHEDULED
  return {
    ...email,
    status,
    providerId: handed?.providerId ?? null,
    events:
      status === email.status
        ? email.events
        : [
            ...email.events,
            { type: status, at: now, detail: handed?.detail || DASHBOARD_EMAIL_SENT_DETAIL },
          ],
  }
}

const listedRow = (email: DashboardEmailRow, detail: string, now: number): DashboardEmailRow => {
  const { FAILED } = DASHBOARD_EMAIL_STATUSES
  return {
    ...email,
    status: FAILED,
    events: [...email.events, { type: FAILED, at: now, detail }],
  }
}

const takenFor = async (
  context: DashboardContext,
  count: number,
): Promise<DashboardEmailTaking | null> => {
  if (count === 0) return null
  const taking = await takeEmails(
    context.store,
    context.ports,
    context.actor.workspaceId,
    DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
    count,
  )
  if (!taking) throw await limitRefusedNow(context, DASHBOARD_REFUSALS.EMAIL_LIMIT)
  return taking
}

const heldOrHandedOver = async (
  context: DashboardContext,
  draft: DashboardEmailDraft,
  ahead: DashboardSendAhead,
): Promise<DashboardHandOver> => {
  const { letter, domain } = draft
  if (draft.held) {
    await emailHeld(context, draft)
    return { letter, handed: undefined }
  }
  const answer = await handOver(
    context.store,
    context.ports,
    letter,
    { opens: domain.openTracking, clicks: domain.clickTracking },
    ahead,
  )
  const { handed } = answer
  if (handed && !handed.accepted && !(handed.listed && draft.keepsListed)) {
    throw sendRefusalOf(handed)
  }
  return answer
}

const emailSettled = async (
  context: DashboardContext,
  { domain, held }: DashboardEmailDraft,
  stored: DashboardEmailRow,
  taking: DashboardEmailTaking | null,
  joins: boolean,
): Promise<void> => {
  const { store, ports, defer } = context
  const { scheduledAt } = stored
  const sent = countedOf(stored)
  await Promise.all([
    joins &&
      scheduledAt === null &&
      afterwards(defer, 'email_joined', () =>
        sentJoined(tellerOf(context), stored, joiningBy(context)),
      ),
    held ||
      afterwards(defer, 'email_noted', () =>
        othersNoted(store, stored.workspaceId, [stored], ports.now()),
      ),
    taking && afterwards(defer, 'email_settled', () => settleEmails(store, ports, taking, sent)),
    scheduledAt === null
      ? stored.mode === DASHBOARD_MODES.TEST ||
        sent === 0 ||
        afterwards(defer, 'email_counted', () => addMetric(context, domain.name, { sent }))
      : neverLeft(stored) ||
        emailTold(context, DASHBOARD_WEBHOOK_EVENTS.EMAIL_SCHEDULED, [stored], () =>
          isoOf(scheduledAt),
        ),
  ])
}

const handedOver = async (
  context: DashboardContext,
  draft: DashboardEmailDraft,
  link: DashboardSendAhead['link'],
  joins: boolean,
  countsLater: boolean,
): Promise<DashboardEmailRow> => {
  const { store, ports } = context
  const { letter } = draft
  const test = letter.email.mode === DASHBOARD_MODES.TEST
  const ahead: DashboardSendAhead = draft.held
    ? {}
    : { link, letters: begun(withHostedImages(store, ports, [letter])) }
  const taking = await takenFor(context, test || countsLater ? 0 : recipientsOf(letter.email))
  const { letter: sent, handed } = await whileTaken(store, ports, taking, () =>
    heldOrHandedOver(context, draft, ahead),
  )
  if (handed?.listed) {
    const unsent = listedRow(sent.email, handed.detail, ports.now())
    await unsentKept(context, [unsent])
    if (taking) await settleEmails(store, ports, taking, 0)
    return unsent
  }
  const accepted = {
    ...acceptedRow(sent.email, handed, ports.now()),
    ...(countsLater ? { countsLater } : {}),
    ...(taking && sent.email.scheduledAt !== null
      ? { counted: countedBy(taking) }
      : {}),
  }
  const stored = await retried(ports, () => store.put(DASHBOARD_COLLECTIONS.EMAILS, accepted))
  await emailSettled(context, draft, stored, taking, joins)
  if (test) await sandboxSettling(context, [stored])
  return stored
}

const unsentKept = async (context: DashboardContext, rows: DashboardEmailRow[]): Promise<void> => {
  if (rows.length === 0) return
  await context.store.putMany(DASHBOARD_COLLECTIONS.EMAILS, rows)
  await emailTold(
    context,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
    rows,
    (row) => row.events.at(-1)?.detail ?? '',
  )
}

const emailDrafted = async (
  context: DashboardContext,
  input: z.output<typeof emailSendInput>,
): Promise<DashboardDrafted> => {
  const lookups = draftLookups(context, [input])
  const workspace = await workspaceRowOf(context)
  const now = context.ports.now()
  return { workspace, draft: await draftOf(context, input, now, workspace.replyTo ?? '', lookups) }
}

const sentUnder = (letter: DashboardOutgoing, id: string | null): DashboardOutgoing =>
  id ? { ...letter, email: { ...letter.email, id }, once: true } : letter

export const emailSent = async (
  context: DashboardContext,
  input: z.output<typeof emailSendInput>,
  { tracking, joins = true, emailId = null, keepsListed = false }: DashboardSendOptions = {},
): Promise<DashboardEmailRow> => {
  const { store, actor } = context
  const link = linkAhead(context)
  const drafting = begun(emailDrafted(context, input))
  const held = emailId
    ? await store.get(DASHBOARD_COLLECTIONS.EMAILS, actor.workspaceId, emailId)
    : null
  if (held) return held
  const guard = await idempotent<DashboardEmailReceipt>(context, DASHBOARD_CALLS.SEND, input)
  if (guard.replayed) return emailWithin(context, guard.replayed.id)
  try {
    const { workspace, draft } = await drafting
    const { email } = draft.letter
    const unsent = draft.unsent !== null
    const test = email.mode === DASHBOARD_MODES.TEST
    if (!unsent && test) refuseWhenSandboxSpent(workspace, recipientsOf(email))
    const countsLater = !test && countsWhenItLeaves(workspace, email.scheduledAt)
    const stored = await withTextRoom(context, charactersOf(email), async () => {
      if (!unsent) {
        const { domain } = draft
        const letter = sentUnder(draft.letter, emailId ?? guard.again)
        const going = {
          ...draft,
          keepsListed,
          domain: tracking
            ? { ...domain, openTracking: tracking.opens, clickTracking: tracking.clicks }
            : domain,
          letter: { ...letter, ...(guard.dedupe ? { dedupe: guard.dedupe } : {}) },
        }
        return handedOver(context, going, link, joins, countsLater)
      }
      await unsentKept(context, [email])
      return email
    })
    await guard.keep({ id: stored.id })
    return stored
  } catch (cause) {
    const { again } = guard
    const unsure = isUnsureSend(cause) || (again !== null && isUnreached(cause))
    if (again || unsure) {
      await guard.doubt(emailId ?? again ?? (await drafting).draft.letter.email.id)
    } else await guard.drop()
    throw unsure ? refused(DASHBOARD_REFUSALS.SEND_UNSURE) : cause
  }
}

export const sendEmail = async (
  context: DashboardContext,
  input: z.output<typeof emailSendInput>,
  options?: DashboardSendOptions,
) => emailViewOf(await emailSent(context, input, options))

const asRelayed = (
  { ports, request }: DashboardContext,
  input: z.output<typeof emailSendInput>,
): z.output<typeof emailSendInput> => {
  const agent = request?.headers.get(DASHBOARD_USER_AGENT_HEADER) ?? ''
  if (!input.headers || !ports.headersTaken || !agent.startsWith(DASHBOARD_SMTP_AGENT)) return input
  return { ...input, headers: ports.headersTaken(input.headers, input.from ?? '') }
}

const draftsOf = async (
  context: DashboardContext,
  input: z.output<typeof emailBatchInput>,
  now: number,
  replyTo: string,
  lookups: DashboardDraftLookups,
): Promise<DashboardBatchDrafts> => {
  const drafts: DashboardBatchDraft[] = []
  const refusals: DashboardBatchItem[] = []
  let room = DASHBOARD_BATCH_CHARS_MAX
  for (const [index, letter] of input.emails.entries()) {
    try {
      const draft = await draftOf(context, letter, now, replyTo, lookups)
      const size = charactersOf(draft.letter.email)
      if (size > room) throw invalidBecause(DASHBOARD_BATCH_TOO_LARGE)
      room -= size
      drafts.push({ index, draft })
    } catch (cause) {
      const error = dashboardErrorOf(cause)
      if (error.kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR) throw cause
      if (input.validation !== DASHBOARD_BATCH_VALIDATIONS.PERMISSIVE) {
        throw refusedAt(error, DASHBOARD_BATCH_ITEM, index)
      }
      refusals.push({
        index,
        id: null,
        status: null,
        mode: null,
        error: { code: error.code, message: error.message },
      })
    }
  }
  return { drafts, refusals }
}

const refusedItem = (index: number, result: DashboardTransportResult): DashboardBatchItem => {
  const { code, message } = sendRefusalOf(result)
  return {
    index,
    id: null,
    status: null,
    mode: null,
    error: { code, message: result.doubtful ? message : result.detail || message },
  }
}

const listedItem = (
  index: number,
  { id, status, mode }: DashboardEmailRow,
  message: string,
): DashboardBatchItem => ({
  index,
  id,
  status,
  mode,
  error: { code: DASHBOARD_REFUSALS.SEND_REFUSED, message },
})

const unsentItem = ({ index, draft }: DashboardBatchDraft): DashboardBatchItem => ({
  index,
  id: draft.letter.email.id,
  status: draft.letter.email.status,
  mode: draft.letter.email.mode,
  error: { code: DASHBOARD_REFUSALS.TOPIC_OPTED_OUT, message: draft.unsent ?? '' },
})

const batchGroupsOf = (
  { store, ports }: DashboardContext,
  drafts: DashboardBatchDraft[],
  dedupe: string | null,
): DashboardBatchGroup[] =>
  [...Map.groupBy(drafts, ({ draft }) => draft.domain.name).values()].flatMap((members) => {
    const [first] = members
    if (!first) return []
    const letters = members.map(({ index, draft }) => ({
      ...draft.letter,
      ...(dedupe ? { dedupe: `${dedupe}${index}` } : {}),
    }))
    return [
      {
        domain: first.draft.domain,
        members,
        letters,
        hosted: begun(withHostedImages(store, ports, letters)),
      },
    ]
  })

const groupSent = async (
  context: DashboardContext,
  { domain, members, letters, hosted }: DashboardBatchGroup,
  link: DashboardSendAhead['link'],
  counted: (count: number) => void,
): Promise<DashboardBatchItem[]> => {
  const { store, ports, defer, actor } = context
  const { batch, results } = await handOverMany(
    store,
    ports,
    letters,
    { opens: domain.openTracking, clicks: domain.clickTracking },
    { link, letters: hosted },
  )
  const now = ports.now()
  const items: DashboardBatchItem[] = []
  const accepted: DashboardEmailRow[] = []
  const listed: DashboardEmailRow[] = []
  members.forEach(({ index, draft }, position) => {
    const result = results?.[position]
    if (result?.listed) {
      const email = batch[position]?.email ?? draft.letter.email
      const unsent = listedRow(email, result.detail, now)
      listed.push(unsent)
      items.push(listedItem(index, unsent, result.detail))
      return
    }
    if (result && !result.accepted) {
      items.push(refusedItem(index, result))
      return
    }
    const row = acceptedRow(batch[position]?.email ?? draft.letter.email, result, now)
    accepted.push(row)
    items.push({ index, id: row.id, status: row.status, mode: row.mode, error: null })
  })
  const real = accepted.filter((row) => row.mode !== DASHBOARD_MODES.TEST)
  const count = real.reduce((sum, row) => sum + countedOf(row), 0)
  counted(count)
  const { added, lost } = await sentRowsKept(store, accepted)
  if (lost.length > 0 && added.length === 0) throw new Error(DASHBOARD_SENT_UNKEPT)
  await unsentKept(context, listed)
  await Promise.all([
    afterwards(defer, 'batch_noted', () => othersNoted(store, actor.workspaceId, accepted, now)),
    afterwards(defer, 'batch_joined', () =>
      sentJoinedMany(tellerFrom(store, ports), actor.workspaceId, accepted, joiningBy(context)),
    ),
    count > 0 &&
      afterwards(defer, 'batch_counted', () => addMetric(context, domain.name, { sent: count })),
    real.length < accepted.length && sandboxSettling(context, accepted),
  ])
  return items
}

const isFruitless = ({ data }: DashboardBatchAnswer): boolean =>
  data.every(({ id, error }) => id === null && error?.code !== DASHBOARD_REFUSALS.SEND_UNSURE)

const batchSent = async (
  context: DashboardContext,
  drafts: DashboardBatchDraft[],
  dedupe: string | null,
  live: number,
  link: DashboardSendAhead['link'],
): Promise<DashboardBatchItem[]> => {
  const { store, ports, defer } = context
  const groups = batchGroupsOf(context, drafts, dedupe)
  const taking = await takenFor(context, live)
  const items: DashboardBatchItem[] = []
  let sent = 0
  try {
    for (const group of groups) {
      const done = await groupSent(context, group, link, (count) => {
        sent += count
      })
      items.push(...done)
    }
    return items
  } finally {
    if (taking) {
      await afterwards(sent < taking.count ? undefined : defer, 'batch_settled', () =>
        settleEmails(store, ports, taking, sent),
      )
    }
  }
}

const batchDrafted = async (
  context: DashboardContext,
  input: z.output<typeof emailBatchInput>,
): Promise<DashboardBatchDrafted> => {
  const lookups = draftLookups(context, input.emails)
  const workspace = await workspaceRowOf(context)
  const now = context.ports.now()
  return {
    workspace,
    ...(await draftsOf(context, input, now, workspace.replyTo ?? '', lookups)),
  }
}

export const sendBatch = async (
  context: DashboardContext,
  input: z.output<typeof emailBatchInput>,
): Promise<DashboardBatchAnswer> => {
  const link = linkAhead(context)
  const drafting = begun(batchDrafted(context, input))
  const guard = await idempotent<DashboardBatchAnswer>(context, DASHBOARD_CALLS.BATCH, input)
  if (guard.replayed) return guard.replayed
  try {
    const { workspace, drafts, refusals } = await drafting
    const going = drafts.filter((entry) => entry.draft.unsent === null)
    const unsent = drafts.filter((entry) => entry.draft.unsent !== null)
    const asked = (mode: DashboardMode): number =>
      going
        .filter((entry) => entry.draft.letter.email.mode === mode)
        .reduce((sum, entry) => sum + recipientsOf(entry.draft.letter.email), 0)
    refuseWhenSandboxSpent(workspace, asked(DASHBOARD_MODES.TEST))
    const characters = drafts.reduce((sum, { draft }) => sum + charactersOf(draft.letter.email), 0)
    const accepted = await withTextRoom(context, characters, async () => {
      const live = asked(DASHBOARD_MODES.LIVE)
      const sent = await batchSent(context, going, guard.dedupe, live, link)
      await unsentKept(
        context,
        unsent.map((entry) => entry.draft.letter.email),
      )
      return sent
    })
    const data = [...refusals, ...unsent.map(unsentItem), ...accepted].toSorted(
      (left, right) => left.index - right.index,
    )
    const sent = data.filter((item) => item.error === null).length
    const answer: DashboardBatchAnswer = {
      object: DASHBOARD_OBJECTS.LIST,
      data,
      sent,
      failed: data.length - sent,
    }
    await (isFruitless(answer) ? guard.drop() : guard.keep(answer))
    return answer
  } catch (cause) {
    await guard.drop()
    throw cause
  }
}

const scheduledRowOf = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardEmailRow> => {
  const row = await emailWithin(context, id)
  if (row.status !== DASHBOARD_EMAIL_STATUSES.SCHEDULED) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_NOT_SCHEDULED)
  }
  return row
}

const agreed = (asked: DashboardTransportResult | undefined): void => {
  if (!asked || asked.accepted) return
  throw asked.unreachable
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(DASHBOARD_REFUSALS.EMAIL_CHANGE_REFUSED, asked.detail)
}

export const cancelEmail = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const { store, ports } = context
  const row = await scheduledRowOf(context, input.id)
  agreed(await ports.scheduling?.cancel(row))
  const now = ports.now()
  const stored = await store.amend(DASHBOARD_COLLECTIONS.EMAILS, row.workspaceId, row.id, {
    at: now,
    when: { status: DASHBOARD_EMAIL_STATUSES.SCHEDULED },
    set: {
      status: DASHBOARD_EMAIL_STATUSES.CANCELED,
      events: [
        ...row.events,
        {
          type: DASHBOARD_EMAIL_STATUSES.CANCELED,
          at: now,
          detail: DASHBOARD_EMAIL_CANCELED_DETAIL,
        },
      ],
    },
  })
  if (!stored) throw refused(DASHBOARD_REFUSALS.EMAIL_NOT_SCHEDULED)
  await Promise.all([
    afterwards(undefined, 'canceled_held', () => heldEmailDropped(store, ports, row)),
    afterwards(undefined, 'canceled_noted', () => noteDropped(store, stored, now)),
    afterwards(undefined, 'canceled_sandbox', () => dropSandboxRun(store, row)),
    afterwards(undefined, 'canceled_counted', () =>
      uncountEmail(store, ports, stored, recipientsOf(stored)),
    ),
  ])
  await emailTold(
    context,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_CANCELED,
    [stored],
    () => DASHBOARD_EMAIL_CANCELED_DETAIL,
  )
  return emailViewOf(stored)
}

const playedLater = async (
  { store, ports }: DashboardContext,
  email: DashboardEmailRow,
): Promise<void> => {
  if (await heldEmailMoved(store, ports, email)) return
  await moveSandboxRun(store, ports, email)
}

const takenToMove = async (
  context: DashboardContext,
  row: DashboardEmailRow,
  at: number,
): Promise<DashboardEmailTaking | null> => {
  if (!row.countsLater || countsWhenItLeaves(await workspaceRowOf(context), at)) return null
  return takenFor(context, recipientsOf(row))
}

const movedTo = async (
  { store, ports }: DashboardContext,
  row: DashboardEmailRow,
  at: number,
  taking: DashboardEmailTaking | null,
): Promise<DashboardEmailRow> => {
  const now = ports.now()
  const { SCHEDULED } = DASHBOARD_EMAIL_STATUSES
  agreed(await ports.scheduling?.move(row, at))
  const stored = await store.amend(DASHBOARD_COLLECTIONS.EMAILS, row.workspaceId, row.id, {
    at: now,
    when: { status: SCHEDULED, ...(taking ? { [DASHBOARD_COUNTED_AT_FIELD]: null } : {}) },
    set: {
      scheduledAt: at,
      ...(taking ? { countsLater: false, counted: countedBy(taking) } : {}),
      events: [...row.events, { type: SCHEDULED, at: now, detail: DASHBOARD_EMAIL_MOVED_DETAIL }],
    },
  })
  if (!stored) throw refused(DASHBOARD_REFUSALS.EMAIL_NOT_SCHEDULED)
  return stored
}

export const moveEmail = async (
  context: DashboardContext,
  input: z.output<typeof emailUpdateInput>,
) => {
  const { store, ports } = context
  const row = await scheduledRowOf(context, input.id)
  const now = ports.now()
  const at = scheduledMoment(input.scheduledAt, now)
  const taking = await takenToMove(context, row, at)
  const stored = await whileTaken(store, ports, taking, () => movedTo(context, row, at, taking))
  if (taking) {
    await afterwards(undefined, 'moved_settled', () =>
      settleEmails(store, ports, taking, taking.count),
    )
  }
  await Promise.all([playedLater(context, stored), noteMoved(store, stored, now)])
  await emailTold(context, DASHBOARD_WEBHOOK_EVENTS.EMAIL_SCHEDULED, [stored], () => isoOf(at))
  return emailViewOf(stored)
}

export const getEmail = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const [row, threadId] = await Promise.all([
    emailRowOf(context, input.id),
    threadIdOfEmail(context, input.id),
  ])
  return { ...emailViewOf(row), threadId }
}

export const listEmails = (context: DashboardContext, input: z.output<typeof emailListInput>) =>
  pageOf(
    context,
    DASHBOARD_COLLECTIONS.EMAILS,
    input,
    {
      status: input.status,
      mode: context.actor.mode === DASHBOARD_MODES.TEST ? DASHBOARD_MODES.TEST : input.mode,
    },
    emailSummaryOf,
    DASHBOARD_BODY_FIELDS,
  )

export const emailsSend = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.SEND,
  title: 'Send email',
  description:
    'Sends one email to up to fifty addresses, from an address on a verified domain of the workspace. Each address counts as one email of the month. Past the limit a paid plan charges for each, and any other refuses with `email_limit`. It takes cc, bcc, a reply address, headers, tags, attachments, a published template with its variables and a time to send at. With a topic it goes only to the addresses that get that topic, and is kept as `failed` when none does. With a time to send at as well, the topic is checked again then, and the email goes out up to a minute later. With an idempotency key (the field, or the Idempotency-Key header) a repeat within a day answers with the first email. Sent with a test key, or to test addresses only, the email belongs to the sandbox: its `mode` is `test`, it reaches nobody and what happens to it is simulated. With a live key, test addresses and real ones in one email are refused with `sandbox_mixed`.',
  ask: 'Email ada@example.com her receipt for November.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_EMAILS },
  input: emailSendInput,
  output: emailView,
  sample: {
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  },
  run: (context, input) => sendEmail(context, asRelayed(context, input), { keepsListed: true }),
})

export const emailsBatch = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.BATCH,
  title: 'Send emails in a batch',
  description:
    'Sends up to a hundred emails in one request. Every email is checked first and one that is refused refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the refused one is listed with its reason. Either way, a malformed field in any email refuses the whole batch, and so does a plan that stops at its limit and has no room for all of it, with `email_limit`. After that each email is accepted or refused by itself, and the answer says which. An email on a topic that none of its addresses gets refuses nothing: it is kept as `failed`, with the code `topic_opted_out` in its entry.',
  ask: 'Send these three receipts in one go.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_EMAIL_BATCH },
  asTool: { brief: { emails: DASHBOARD_TOOL_EMAILS } },
  input: emailBatchInput,
  output: emailBatchView,
  sample: {
    emails: [
      {
        from: 'Acme <hello@mail.example.com>',
        to: 'ada@example.com',
        subject: 'Your receipt for November',
        html: '<p>Thanks for your order.</p>',
      },
    ],
  },
  run: sendBatch,
})

export const emailsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Reschedule email',
  description: 'Moves an email that is still scheduled to another time, at most 30 days ahead.',
  ask: 'Move em_09 to tomorrow at nine.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_EMAIL },
  input: emailUpdateInput,
  output: emailView,
  sample: { id: 'em_09', scheduledAt: '2026-12-05T09:00:00Z' },
  run: moveEmail,
})

export const emailsCancel = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.CANCEL,
  title: 'Cancel email',
  description: 'Cancels an email that is still scheduled, so it is never sent.',
  ask: 'Cancel the email scheduled for tomorrow.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_EMAIL_CANCEL },
  input: byId,
  output: emailView,
  sample: { id: 'em_09' },
  run: cancelEmail,
})

export const emailsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve email',
  description: 'One email with its body and every event that has happened to it.',
  ask: 'What happened to em_02?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_EMAIL },
  input: byId,
  output: emailDetailView,
  sample: { id: 'em_02' },
  run: getEmail,
})

export const emailsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EMAILS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List emails',
  description: 'The emails the workspace has sent, newest first, by status, time and search.',
  ask: 'Which emails bounced this week?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_EMAILS },
  input: emailListInput,
  output: listOf(emailSummaryView),
  sample: { status: DASHBOARD_EMAIL_STATUSES.BOUNCED, limit: 20 },
  run: listEmails,
})
