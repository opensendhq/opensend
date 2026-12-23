import {
  DASHBOARD_EMAIL_QUEUED_DETAIL,
  DASHBOARD_RECIPIENTS_MAX,
} from '#api/constants/dashboard'
import { DASHBOARD_UNSUBSCRIBE_KEY } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_ATTACHMENTS_MAX_BYTES,
  DASHBOARD_BASE64_BYTES,
  DASHBOARD_BASE64_GROUP,
  DASHBOARD_BASE64_PAD,
  DASHBOARD_EMAIL_SCHEDULED_DETAIL,
  DASHBOARD_SCHEDULE_MAX_MS,
  DASHBOARD_SLOT_OPENING,
  DASHBOARD_SLOT_OPENING_TEXT,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
  DASHBOARD_TEMPLATE_STATUSES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_EMAIL_HELD_DETAIL } from '#api/constants/dashboard-email-holds'
import { holdsFiles } from '#api/lib/dashboard/email-holds'
import type { emailSendInput } from '#api/lib/dashboard/email-input'
import { topicalEmail } from '#api/lib/dashboard/email-topic'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { importedIdOf } from '#api/lib/dashboard/import-refs'
import { emailThatFits, letterThatFits } from '#api/lib/dashboard/letter-size'
import { sandboxDomainOf, sandboxModeOf } from '#api/lib/dashboard/sandbox'
import { senderVerified } from '#api/lib/dashboard/sender'
import {
  filledSlots,
  filledSubject,
  slotsIn,
  slotsWithoutValue,
} from '#api/lib/dashboard/slots'
import { templateBodyOf } from '#api/lib/dashboard/template-body'
import type {
  DashboardContext,
  DashboardDomainRow,
  DashboardEmailContent,
  DashboardEmailDraft,
  DashboardEmailRow,
  DashboardStore,
  DashboardTemplateRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardTopicLookups } from '#api/types/types/dashboard-email-topics'
import type { z } from 'zod'

const many = (value: string | string[] | undefined): string[] => {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

const decodedSize = (content: string): number => {
  const padding = content.endsWith(`${DASHBOARD_BASE64_PAD}${DASHBOARD_BASE64_PAD}`)
    ? 2
    : content.endsWith(DASHBOARD_BASE64_PAD)
      ? 1
      : 0
  return Math.max(
    0,
    Math.floor((content.length / DASHBOARD_BASE64_GROUP) * DASHBOARD_BASE64_BYTES) - padding,
  )
}

export const sendingDomainOf = async (
  context: DashboardContext,
  from: string,
): Promise<DashboardDomainRow> => {
  const row = await senderVerified(context.store, context.actor.workspaceId, from)
  if (!row) throw refused(DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING)
  if (context.actor.domainId && context.actor.domainId !== row.id) {
    throw refused(DASHBOARD_REFUSALS.KEY_DOMAIN)
  }
  return row
}

export const publishedTemplateOf = async (
  store: DashboardStore,
  workspaceId: string,
  id: string,
): Promise<DashboardTemplateRow | null> => {
  const direct = await store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, id)
  const [aliased] = direct
    ? []
    : (
        await store.list(DASHBOARD_COLLECTIONS.TEMPLATES, {
          workspaceId,
          filters: { alias: id },
          limit: 1,
          offset: 0,
        })
      ).rows
  const imported =
    direct || aliased
      ? null
      : await importedIdOf(store, workspaceId, DASHBOARD_IMPORT_RESOURCES.TEMPLATES, id)
  const row =
    direct ??
    aliased ??
    (imported ? await store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, imported) : null)
  return row?.status === DASHBOARD_TEMPLATE_STATUSES.PUBLISHED ? row : null
}

const templateOf = async (context: DashboardContext, id: string): Promise<DashboardTemplateRow> => {
  const row = await publishedTemplateOf(context.store, context.actor.workspaceId, id)
  if (!row) throw refused(DASHBOARD_REFUSALS.TEMPLATE_MISSING)
  return row
}

const withoutLinkSlot = (value: string): string =>
  slotsIn(value).includes(DASHBOARD_UNSUBSCRIBE_KEY)
    ? value.replace(DASHBOARD_SLOT_OPENING, DASHBOARD_SLOT_OPENING_TEXT)
    : value

const contentOf = async (
  context: DashboardContext,
  input: z.output<typeof emailSendInput>,
  replyTo: string,
): Promise<DashboardEmailContent> => {
  if (!input.template) {
    if (!input.from) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SENDER)
    if (!input.html && !input.text) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_BODY)
    if (!input.subject) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT)
    return {
      subject: input.subject,
      html: input.html ?? null,
      text: input.text ?? null,
      templateId: null,
      from: input.from,
      replyTo: input.replyTo ?? (replyTo || null),
    }
  }
  const template = await templateOf(context, input.template.id)
  const live = templateBodyOf(template.published ?? template)
  const from = input.from ?? live.from
  if (!from) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SENDER)
  const values = {
    ...live.defaults,
    ...Object.fromEntries(
      Object.entries(input.template.variables ?? {}).map(([name, value]) => [
        name,
        input.topicId ? withoutLinkSlot(String(value)) : String(value),
      ]),
    ),
  }
  const plain = input.text ?? live.text
  const needed = [
    ...new Set([
      ...(input.subject ? [] : slotsIn(live.subject)),
      ...slotsIn(live.html),
      ...(input.text === undefined && live.text ? slotsIn(live.text) : []),
    ]),
  ]
  const filledLater = input.topicId ? DASHBOARD_UNSUBSCRIBE_KEY : null
  const missing = slotsWithoutValue(needed, values).filter((name) => name !== filledLater)
  if (missing.length > 0) {
    throw refusedBecause(DASHBOARD_REFUSALS.TEMPLATE_VARIABLE_MISSING, missing.join(', '))
  }
  const subject = input.subject ?? filledSubject(live.subject, values)
  if (!subject) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT)
  if (!live.html && !plain) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_BODY)
  return {
    subject,
    html: live.html ? filledSlots(live.html, values, true) : null,
    text: input.text ?? (live.text ? filledSlots(live.text, values, false) : null),
    templateId: template.id,
    from,
    replyTo: input.replyTo ?? (live.replyTo || replyTo || null),
  }
}

const scheduleOf = (at: string | undefined, now: number): number | null => {
  if (at === undefined) return null
  const moment = Date.parse(at)
  if (!(moment > now)) throw refused(DASHBOARD_REFUSALS.EMAIL_SCHEDULE_PAST)
  if (moment - now > DASHBOARD_SCHEDULE_MAX_MS) throw refused(DASHBOARD_REFUSALS.EMAIL_SCHEDULE_FAR)
  return moment
}

export const scheduledMoment = (at: string, now: number): number => scheduleOf(at, now) ?? now

export const draftOf = async (
  context: DashboardContext,
  input: z.output<typeof emailSendInput>,
  now: number,
  replyTo: string,
  topics: DashboardTopicLookups,
): Promise<DashboardEmailDraft> => {
  const content = await contentOf(context, input, replyTo)
  const domain =
    context.actor.mode === DASHBOARD_MODES.TEST
      ? await sandboxDomainOf(context, content.from)
      : await sendingDomainOf(context, content.from)
  const to = many(input.to)
  const cc = many(input.cc)
  const bcc = many(input.bcc)
  if (to.length + cc.length + bcc.length > DASHBOARD_RECIPIENTS_MAX) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_RECIPIENTS_MANY)
  }
  const mode = sandboxModeOf(context, [...to, ...cc, ...bcc])
  const files = input.attachments ?? []
  const sizes = files.map((file) => (file.content ? decodedSize(file.content) : null))
  const weight = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0)
  if (weight > DASHBOARD_ATTACHMENTS_MAX_BYTES) {
    throw refused(DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE)
  }
  const scheduledAt = scheduleOf(input.scheduledAt, now)
  const topical = await topicalEmail(context, topics, {
    topicId: input.topicId,
    to,
    cc,
    bcc,
    html: content.html,
    text: content.text,
    headers: input.headers ?? {},
  })
  const waiting =
    scheduledAt === null ? DASHBOARD_EMAIL_STATUSES.QUEUED : DASHBOARD_EMAIL_STATUSES.SCHEDULED
  const status = topical.unsent === null ? waiting : DASHBOARD_EMAIL_STATUSES.FAILED
  const onTopic = topical.topicId !== null
  const held =
    (onTopic || context.ports.heldSchedule) &&
    scheduledAt !== null &&
    topical.unsent === null &&
    holdsFiles(context.ports, files)
  const later = held && onTopic ? DASHBOARD_EMAIL_HELD_DETAIL : DASHBOARD_EMAIL_SCHEDULED_DETAIL
  const accepted = scheduledAt === null ? DASHBOARD_EMAIL_QUEUED_DETAIL : later
  const email: DashboardEmailRow = {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.EMAIL),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    from: content.from,
    to: topical.to,
    cc: topical.cc,
    bcc: topical.bcc,
    replyTo: content.replyTo,
    subject: content.subject,
    ...letterThatFits({ html: topical.html, text: topical.text }),
    headers: input.headers ?? {},
    tags: input.tags ?? {},
    attachments: files.map((file, index) => ({
      filename: file.filename,
      contentType: file.contentType ?? null,
      size: sizes[index] ?? null,
      ...(file.contentId ? { contentId: file.contentId } : {}),
    })),
    scheduledAt,
    templateId: content.templateId,
    topicId: topical.topicId,
    automation: null,
    status,
    mode,
    domain: domain.name,
    broadcastId: null,
    providerId: null,
    events: [
      {
        type: status,
        at: now,
        detail: topical.unsent ?? [accepted, topical.note].filter(Boolean).join(' '),
      },
    ],
  }
  return {
    letter: { email: emailThatFits(email), headers: topical.headers, files },
    domain,
    unsent: topical.unsent,
    written: { html: content.html, text: content.text },
    held,
  }
}
