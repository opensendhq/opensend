import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_BATCH_MAX,
  DASHBOARD_IDEMPOTENCY_HEADER,
  DASHBOARD_IDEMPOTENCY_KEY,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_RESEND_ATTACHMENTS_MESSAGE,
  DASHBOARD_RESEND_BATCH_ARRAY_MESSAGE,
  DASHBOARD_RESEND_BATCH_FIELD_MESSAGE,
  DASHBOARD_RESEND_BATCH_HEADER,
  DASHBOARD_RESEND_BATCH_ITEM,
  DASHBOARD_RESEND_BATCH_MANY_MESSAGE,
  DASHBOARD_RESEND_BATCH_MODES,
  DASHBOARD_RESEND_BUFFER_TYPE,
  DASHBOARD_RESEND_BYTES_CHUNK,
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_KEY_LONG_MESSAGE,
  DASHBOARD_RESEND_KEY_MAX,
  DASHBOARD_RESEND_LAST_EVENTS,
  DASHBOARD_RESEND_OBJECT_MESSAGE,
  DASHBOARD_RESEND_PAGE_SIZE,
  DASHBOARD_RESEND_RELATIVE_TIME,
  DASHBOARD_RESEND_REPLY_MESSAGE,
  DASHBOARD_RESEND_SCHEDULE_MESSAGE,
  DASHBOARD_RESEND_SCHEDULE_MISSING_MESSAGE,
  DASHBOARD_RESEND_SPACE,
  DASHBOARD_RESEND_TAGS_MESSAGE,
  DASHBOARD_RESEND_TIME_UNITS,
} from '#api/constants/dashboard-resend'
import {
  DASHBOARD_BATCH_VALIDATIONS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import { givenContentIdOf, lenientContentIds } from '#api/lib/dashboard/content-ids'
import { emailLetterInput } from '#api/lib/dashboard/email-input'
import {
  emailsBatch,
  emailsCancel,
  emailsGet,
  emailsList,
  emailsSend,
  emailsUpdate,
  type emailBatchView,
  type emailSummaryView,
  type emailView,
} from '#api/lib/dashboard/emails'
import { dashboardHash } from '#api/lib/dashboard/ports'
import {
  DashboardResendError,
  resendFault,
  resendRoute,
  resendWords,
} from '#api/lib/dashboard/resend-faults'
import { resendFilled, resendGiven, resendRecord } from '#api/lib/dashboard/resend-shared'
import { inputProblemText } from '#api/lib/input-problems'
import type {
  DashboardResendAttachment,
  DashboardResendFiles,
  DashboardResendBatch,
  DashboardResendBatchEntry,
  DashboardResendBatchError,
  DashboardResendBuffer,
  DashboardResendEmail,
  DashboardResendEmailItem,
  DashboardResendEmailRef,
  DashboardResendEmailView,
  DashboardResendList,
  DashboardResendRequest,
  DashboardResendRoute,
  DashboardResendSent,
  DashboardResendTag,
  DashboardResendTemplate,
} from '#api/types/interfaces/dashboard-resend'
import type { z } from 'zod'

const bytesText = (bytes: readonly number[]): string => {
  let text = ''
  for (let start = 0; start < bytes.length; start += DASHBOARD_RESEND_BYTES_CHUNK) {
    text += String.fromCharCode(...bytes.slice(start, start + DASHBOARD_RESEND_BYTES_CHUNK))
  }
  return text
}

const base64Of = (content: unknown): unknown => {
  if (typeof content === 'string') return content.replace(DASHBOARD_RESEND_SPACE, '')
  if (Array.isArray(content)) return btoa(bytesText(content as number[]))
  const buffer: DashboardResendBuffer | null = resendRecord(content)
  if (buffer?.type === DASHBOARD_RESEND_BUFFER_TYPE && Array.isArray(buffer.data)) {
    return btoa(bytesText(buffer.data as number[]))
  }
  return content ?? undefined
}

const filesOf = (raw: unknown, html: unknown): DashboardResendFiles => {
  const given = resendGiven(raw)
  if (given === undefined) return { html }
  if (!Array.isArray(given)) {
    throw resendFault(
      DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
      DASHBOARD_RESEND_ATTACHMENTS_MESSAGE,
    )
  }
  const files = given.map((entry: unknown) => {
    const file: DashboardResendAttachment | null = resendRecord(entry)
    if (!file) {
      throw resendFault(
        DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
        DASHBOARD_RESEND_ATTACHMENTS_MESSAGE,
      )
    }
    return file
  })
  const named = lenientContentIds(
    typeof html === 'string' ? html : undefined,
    files.map((file) => givenContentIdOf(file.content_id ?? file.contentId)),
  )
  return {
    html: named.html ?? html,
    attachments: files.map((file, index) =>
      resendFilled({
        filename: file.filename,
        content: base64Of(file.content),
        path: file.path ?? undefined,
        contentType: file.content_type ?? file.contentType ?? undefined,
        contentId: named.ids[index],
      }),
    ),
  }
}

const tagsOf = (raw: unknown): Record<string, string> | undefined => {
  const given = resendGiven(raw)
  if (given === undefined) return undefined
  if (!Array.isArray(given)) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_TAGS_MESSAGE)
  }
  return Object.fromEntries(
    given.map((entry: unknown): [string, string] => {
      const tag: DashboardResendTag | null = resendRecord(entry)
      if (!tag || typeof tag.name !== 'string') {
        throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_TAGS_MESSAGE)
      }
      return [tag.name, String(tag.value ?? '')]
    }),
  )
}

export const resendMoment = (raw: unknown, now: number): string | undefined => {
  const given = resendGiven(raw)
  if (given === undefined) return undefined
  if (typeof given !== 'string') {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_SCHEDULE_MESSAGE)
  }
  const text = given.trim()
  const relative = DASHBOARD_RESEND_RELATIVE_TIME.exec(text)
  const unit = relative
    ? DASHBOARD_RESEND_TIME_UNITS[(relative[2] ?? '').toLowerCase()]
    : undefined
  if (relative && unit !== undefined) {
    return new Date(now + Number(relative[1]) * unit).toISOString()
  }
  const at = Date.parse(text)
  if (Number.isNaN(at)) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_SCHEDULE_MESSAGE)
  }
  return new Date(at).toISOString()
}

export const resendIdempotency = async (headers: Headers): Promise<string | undefined> => {
  const key = headers.get(DASHBOARD_IDEMPOTENCY_HEADER)?.trim()
  if (!key) return undefined
  if (key.length > DASHBOARD_RESEND_KEY_MAX) {
    throw resendFault(
      DASHBOARD_RESEND_ERRORS.INVALID_IDEMPOTENCY_KEY,
      DASHBOARD_RESEND_KEY_LONG_MESSAGE,
    )
  }
  return DASHBOARD_IDEMPOTENCY_KEY.test(key) ? key : dashboardHash(key)
}

const wireOf = (raw: unknown): DashboardResendEmail => {
  const wire: DashboardResendEmail | null = resendRecord(raw)
  if (!wire) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_OBJECT_MESSAGE)
  }
  return wire
}

const topicOf = async (
  request: DashboardResendRequest,
  wire: DashboardResendEmail,
): Promise<unknown> => {
  const given = resendGiven(wire.topic_id ?? wire.topicId)
  return typeof given === 'string'
    ? request.local(DASHBOARD_IMPORT_RESOURCES.TOPICS, given)
    : given
}

const letterOf = (wire: DashboardResendEmail, topicId: unknown): Record<string, unknown> => {
  const reply = resendGiven(wire.reply_to ?? wire.replyTo)
  const replies: unknown[] = Array.isArray(reply) ? reply : reply === undefined ? [] : [reply]
  if (replies.length > 1) {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_REPLY_MESSAGE)
  }
  const template: DashboardResendTemplate | null = resendRecord(wire.template)
  return resendFilled({
    from: resendGiven(wire.from),
    to: wire.to,
    cc: resendGiven(wire.cc),
    bcc: resendGiven(wire.bcc),
    replyTo: replies[0],
    subject: resendGiven(wire.subject),
    html: wire.html ?? undefined,
    text: wire.text ?? undefined,
    headers: wire.headers ?? undefined,
    tags: tagsOf(wire.tags),
    template: template
      ? resendFilled({ id: template.id, variables: template.variables ?? undefined })
      : undefined,
    topicId,
  })
}

const sendInputOf = async (request: DashboardResendRequest): Promise<Record<string, unknown>> => {
  const wire = wireOf(request.body)
  const letter = letterOf(wire, await topicOf(request, wire))
  return resendFilled({
    ...letter,
    ...filesOf(wire.attachments, letter.html),
    scheduledAt: resendMoment(wire.scheduled_at ?? wire.scheduledAt, request.now),
    idempotencyKey: await resendIdempotency(request.headers),
  })
}

const batchEntryOf = async (
  request: DashboardResendRequest,
  raw: unknown,
  index: number,
): Promise<DashboardResendBatchEntry> => {
  try {
    const wire = wireOf(raw)
    if (
      resendGiven(wire.attachments) !== undefined ||
      resendGiven(wire.scheduled_at ?? wire.scheduledAt) !== undefined
    ) {
      throw resendFault(
        DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
        DASHBOARD_RESEND_BATCH_FIELD_MESSAGE,
      )
    }
    const letter = letterOf(wire, await topicOf(request, wire))
    const checked = emailLetterInput.safeParse(letter)
    const [problem] = checked.success ? [] : checked.error.issues
    return problem
      ? { index, letter: null, message: resendWords(inputProblemText(problem)) }
      : { index, letter, message: '' }
  } catch (cause) {
    if (!(cause instanceof DashboardResendError)) throw cause
    return { index, letter: null, message: cause.message }
  }
}

const batchAnswer = async (
  request: DashboardResendRequest,
  call: (input: unknown) => Promise<z.output<typeof emailBatchView>>,
): Promise<DashboardResendBatch> => {
  const { body } = request
  if (!Array.isArray(body) || body.length === 0) {
    throw resendFault(
      DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
      DASHBOARD_RESEND_BATCH_ARRAY_MESSAGE,
    )
  }
  if (body.length > DASHBOARD_BATCH_MAX) {
    throw resendFault(
      DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
      DASHBOARD_RESEND_BATCH_MANY_MESSAGE,
    )
  }
  const permissive =
    request.headers.get(DASHBOARD_RESEND_BATCH_HEADER)?.trim().toLowerCase() ===
    DASHBOARD_RESEND_BATCH_MODES.PERMISSIVE
  const idempotencyKey = await resendIdempotency(request.headers)
  const entries = await Promise.all(
    body.map((raw: unknown, index: number) => batchEntryOf(request, raw, index)),
  )
  const wrong = entries.filter((entry) => entry.letter === null)
  const [first] = wrong
  if (first && !permissive) {
    throw resendFault(
      DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR,
      `${DASHBOARD_RESEND_BATCH_ITEM}[${first.index}]: ${first.message}`,
    )
  }
  const good = entries.filter((entry) => entry.letter !== null)
  const errors: DashboardResendBatchError[] = wrong.map(({ index, message }) => ({
    index,
    message,
  }))
  if (good.length === 0) return { data: [], errors }
  const sent = await call(
    resendFilled({
      emails: good.map((entry) => entry.letter),
      validation: permissive
        ? DASHBOARD_BATCH_VALIDATIONS.PERMISSIVE
        : DASHBOARD_BATCH_VALIDATIONS.STRICT,
      idempotencyKey,
    }),
  )
  const inErrors = (item: z.output<typeof emailBatchView>['data'][number]): boolean =>
    item.error !== null && (item.id === null || permissive)
  for (const item of sent.data) {
    if (item.error && inErrors(item)) {
      errors.push({
        index: good[item.index]?.index ?? item.index,
        message: resendWords(item.error.message),
      })
    }
  }
  const data: DashboardResendSent[] = sent.data.flatMap((item) =>
    item.id === null || inErrors(item) ? [] : [{ id: item.id }],
  )
  return permissive || errors.length > 0
    ? { data, errors: errors.toSorted((left, right) => left.index - right.index) }
    : { data }
}

const refOf = (id: string): DashboardResendEmailRef => ({ object: DASHBOARD_OBJECTS.EMAIL, id })

const itemOf = (email: z.output<typeof emailSummaryView>): DashboardResendEmailItem => ({
  ...refOf(email.id),
  to: email.to,
  from: email.from,
  created_at: email.createdAt,
  subject: email.subject,
  bcc: email.bcc.length > 0 ? email.bcc : null,
  cc: email.cc.length > 0 ? email.cc : null,
  reply_to: email.replyTo ? [email.replyTo] : null,
  last_event: DASHBOARD_RESEND_LAST_EVENTS[email.status],
  topic_id: email.topicId,
  scheduled_at: email.scheduledAt,
})

const viewOf = (email: z.output<typeof emailView>): DashboardResendEmailView => ({
  ...itemOf(email),
  html: email.html,
  text: email.text,
  tags: Object.entries(email.tags).map(([name, value]) => ({ name, value })),
})

export const resendEmailRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH,
    emailsBatch,
    batchAnswer,
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_EMAILS,
    emailsSend,
    async (request, call): Promise<DashboardResendSent> => {
      const sent = await call(await sendInputOf(request))
      return { id: sent.id }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_EMAILS,
    emailsList,
    async (request, call): Promise<DashboardResendList<DashboardResendEmailItem>> => {
      const page = await call(
        resendFilled({
          limit: request.query.limit ?? DASHBOARD_RESEND_PAGE_SIZE,
          after: request.query.after,
          before: request.query.before,
        }),
      )
      return { object: DASHBOARD_OBJECTS.LIST, has_more: page.hasMore, data: page.data.map(itemOf) }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_EMAIL,
    emailsGet,
    async (request, call) => viewOf(await call({ id: request.params.id })),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_EMAIL,
    emailsUpdate,
    async (request, call) => {
      const wire = wireOf(request.body)
      const scheduledAt = resendMoment(wire.scheduled_at ?? wire.scheduledAt, request.now)
      if (!scheduledAt) {
        throw resendFault(
          DASHBOARD_RESEND_ERRORS.MISSING_REQUIRED_FIELD,
          DASHBOARD_RESEND_SCHEDULE_MISSING_MESSAGE,
        )
      }
      return refOf((await call({ id: request.params.id, scheduledAt })).id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_EMAIL_CANCEL,
    emailsCancel,
    async (request, call) => refOf((await call({ id: request.params.id })).id),
  ),
]
