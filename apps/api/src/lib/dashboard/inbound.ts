import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_INBOUND_DISPOSITIONS,
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_NOUN,
  DASHBOARD_INBOUND_FILE_STATES,
  DASHBOARD_INBOUND_SAMPLE_FILE_ID,
  DASHBOARD_INBOUND_SAMPLE_ID,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_BODY_FIELDS } from '#api/constants/dashboard'
import { DASHBOARD_INBOUND_FILES_MAX } from '#api/constants/dashboard-platform'
import {
  byId,
  dashboardId,
  dashboardTime,
  emailThreadId,
  listOf,
  pageInput,
  removedView,
  senderCheckField,
  windowInput,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardInboundRow,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundFile } from '#api/types/interfaces/dashboard-inbound'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { inboundBodyReasonOf } from '#api/lib/dashboard/inbound-body'
import {
  inboundDownloadLink,
  inboundEmailRemoved,
  inboundFileReasonOf,
  inboundFileStateOf,
  inboundFilesOf,
  inboundFilesRemoved,
} from '#api/lib/dashboard/inbound-files'
import { emailUnjoined } from '#api/lib/dashboard/inbox-remove'
import { threadIdOfEmail } from '#api/lib/dashboard/inbox-rows'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import { forbidden, notFound } from '#api/lib/dashboard/errors'
import { letterOpened } from '#api/lib/dashboard/secret-letters'
import { API_PATHS } from '#api/constants/api-paths'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { z } from 'zod'

export const inboundFileView = z.object({
  id: z.string().describe('The id of the file.'),
  filename: z.string().describe('The name of the file.'),
  mimeType: z.string().describe('The media type of the file, as the message named it.'),
  size: z.number().int().nonnegative().describe('The size of the file in bytes.'),
  state: z
    .nativeEnum({ ...DASHBOARD_INBOUND_FILE_STATES })
    .describe(
      'Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.',
    ),
  reason: z
    .string()
    .nullable()
    .describe(
      'Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`.',
    ),
  contentId: z
    .string()
    .nullable()
    .describe(
      'The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise.',
    ),
  disposition: z
    .nativeEnum({ ...DASHBOARD_INBOUND_DISPOSITIONS })
    .nullable()
    .describe(
      'How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.',
    ),
})

export const inboundAttachmentView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ATTACHMENT),
  ...inboundFileView.shape,
  downloadUrl: z
    .string()
    .nullable()
    .describe(
      'A link that answers the file itself, as a download. It needs no key, so it can be handed on. `null` unless the file is `stored`.',
    ),
  inlineUrl: z
    .string()
    .nullable()
    .describe(
      'A link that answers the file as an image to show in place, where the HTML names it by `cid:`. Only for a stored PNG, JPEG, GIF or WebP file, and `null` otherwise.',
    ),
  expiresAt: dashboardTime
    .nullable()
    .describe('When `downloadUrl` and `inlineUrl` stop working. `null` when there is no link.'),
})

export const inboundSummary = z.object({
  object: z.literal(DASHBOARD_OBJECTS.INBOUND_EMAIL),
  id: z.string().describe('The id of the received email.'),
  from: z.string().describe('The address it came from.'),
  fromName: z
    .string()
    .nullable()
    .describe('The name of the sender, or `null` when the message gave none.'),
  to: z.string().describe('The address it was sent to, on one of your domains.'),
  subject: z.string().describe('The subject line.'),
  domain: z.string().describe('The domain of yours that received it.'),
  spam: z.boolean().describe('Whether it was judged to be spam.'),
  senderCheck: senderCheckField,
  size: z.number().int().nonnegative().describe('The size of the whole message in bytes.'),
  attachments: z.number().int().nonnegative().describe('How many files were attached.'),
  files: z
    .array(inboundFileView)
    .describe('The attached files. `inbound.attachments` answers a link to download each one.'),
  createdAt: dashboardTime.describe('When it arrived.'),
})

export const inboundView = inboundSummary.extend({
  text: z.string().nullable().describe('The message as plain text, or `null`.'),
  html: z.string().nullable().describe('The message as HTML, or `null`.'),
  truncated: z.boolean().describe('Whether the message was too long to keep whole.'),
  bodyReason: z
    .string()
    .nullable()
    .describe(
      `Why \`text\` and \`html\` are both \`null\`, in words. Either the storage of the plan was full when it arrived, and the sender, the recipient, the subject and the files are kept as always. Or it is an email from ${PRODUCT_NAME} with a secret in it, such as a sign-in code: its subject is masked, and only the person it was sent to can read it, signed in to the dashboard. \`null\` when the message was kept.`,
    ),
  messageId: z.string().describe('The `Message-ID` header of the message.'),
})

export const inboundDetailView = inboundView.extend({
  threadId: emailThreadId,
})

export const inboundAttachmentInput = byId.extend({
  attachment: dashboardId.describe('The id of one file of the email, such as `att_01_0`.'),
})

export const inboundUpdateInput = byId.extend({
  removeAttachments: z
    .array(dashboardId)
    .min(1)
    .max(DASHBOARD_INBOUND_FILES_MAX)
    .describe(
      'The ids of files to delete. Each stays in `files` with the state `removed`, so the email still lists what arrived.',
    ),
})

export const inboundListInput = pageInput.merge(windowInput).extend({
  domain: z.string().trim().toLowerCase().optional().describe('Only mail received on this domain.'),
})

const inboundFileViewOf = (
  file: DashboardInboundFile,
  now: number,
): z.input<typeof inboundFileView> => ({
  id: file.id,
  filename: file.filename,
  mimeType: file.mimeType,
  size: file.size,
  state: inboundFileStateOf(file, now),
  reason: inboundFileReasonOf(file, now),
  contentId: file.contentId,
  disposition: file.disposition,
})

const inboundSummaryOf = (
  row: DashboardInboundRow,
  now: number,
): z.input<typeof inboundSummary> => ({
  object: DASHBOARD_OBJECTS.INBOUND_EMAIL,
  id: row.id,
  from: row.from,
  fromName: row.fromName,
  to: row.to,
  subject: row.subject,
  domain: row.domain,
  spam: row.spam,
  senderCheck: row.senderCheck ?? null,
  size: row.size,
  attachments: row.attachments.length,
  files: inboundFilesOf(row).map((file) => inboundFileViewOf(file, now)),
  createdAt: isoOf(row.createdAt),
})

const inboundViewOf = (row: DashboardInboundRow, now: number): z.input<typeof inboundView> => ({
  ...inboundSummaryOf(row, now),
  text: row.text,
  html: row.html,
  truncated: row.truncated,
  bodyReason: inboundBodyReasonOf(row),
  messageId: row.messageId,
})

const inboundAttachmentViewOf = async (
  ports: DashboardPorts,
  row: DashboardInboundRow,
  file: DashboardInboundFile,
  now: number,
): Promise<z.input<typeof inboundAttachmentView>> => {
  const link = await inboundDownloadLink(ports, row, file, now)
  return {
    object: DASHBOARD_OBJECTS.ATTACHMENT,
    ...inboundFileViewOf(file, now),
    downloadUrl: link?.url ?? null,
    inlineUrl: link?.inlineUrl ?? null,
    expiresAt: link ? isoOf(link.expiresAt) : null,
  }
}

export const refuseSandbox = (context: DashboardContext): void => {
  if (context.actor.mode === DASHBOARD_MODES.TEST) throw forbidden()
}

export const listInbound = async (
  context: DashboardContext,
  input: z.output<typeof inboundListInput>,
) => {
  refuseSandbox(context)
  const now = context.ports.now()
  return pageOf(
    context,
    DASHBOARD_COLLECTIONS.INBOUND,
    input,
    { domain: input.domain },
    (row) => inboundSummaryOf(row, now),
    DASHBOARD_BODY_FIELDS,
  )
}

const inboundRowOf = async (context: DashboardContext, id: string): Promise<DashboardInboundRow> => {
  refuseSandbox(context)
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.INBOUND,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.INBOUND_EMAIL, id)
  return row
}

const fileOf = (row: DashboardInboundRow, id: string): DashboardInboundFile => {
  const file = inboundFilesOf(row).find((entry) => entry.id === id)
  if (!file) throw notFound(DASHBOARD_INBOUND_FILE_NOUN, id)
  return file
}

export const getInbound = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const [row, threadId] = await Promise.all([
    inboundRowOf(context, input.id),
    threadIdOfEmail(context, input.id),
  ])
  return { ...inboundViewOf(await letterOpened(context, row), context.ports.now()), threadId }
}

export const listAttachments = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await inboundRowOf(context, input.id)
  const now = context.ports.now()
  const data = await Promise.all(
    inboundFilesOf(row).map((file) => inboundAttachmentViewOf(context.ports, row, file, now)),
  )
  return { object: DASHBOARD_OBJECTS.LIST, data, total: data.length, hasMore: false }
}

export const getAttachment = async (
  context: DashboardContext,
  input: z.output<typeof inboundAttachmentInput>,
) => {
  const row = await inboundRowOf(context, input.id)
  return inboundAttachmentViewOf(
    context.ports,
    row,
    fileOf(row, input.attachment),
    context.ports.now(),
  )
}

export const updateInbound = async (
  context: DashboardContext,
  input: z.output<typeof inboundUpdateInput>,
) => {
  const row = await inboundRowOf(context, input.id)
  for (const id of input.removeAttachments) fileOf(row, id)
  const kept = await inboundFilesRemoved(context.store, context.ports, row, input.removeAttachments)
  return inboundViewOf(kept, context.ports.now())
}

export const removeInbound = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const { store, ports } = context
  const row = await inboundRowOf(context, input.id)
  await emailUnjoined(store, ports, row.workspaceId, row.id)
  await inboundEmailRemoved(store, ports, row)
  return removedOf(DASHBOARD_OBJECTS.INBOUND_EMAIL, row.id)
}

export const inboundList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.LIST,
  title: 'List received emails',
  description:
    'The mail that arrived at the domains of the workspace, newest first. A test key may not read it.',
  ask: 'Show what arrived at mail.example.com today.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND },
  input: inboundListInput,
  output: listOf(inboundSummary),
  sample: { domain: 'mail.example.com' },
  run: listInbound,
})

export const inboundGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve received email',
  description:
    'One received email with its text, its HTML and its attached files. A test key may not read it.',
  ask: 'Show me in_01.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND_EMAIL },
  input: byId,
  output: inboundDetailView,
  sample: { id: DASHBOARD_INBOUND_SAMPLE_ID },
  run: getInbound,
})

export const inboundAttachments = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.ATTACHMENTS,
  title: 'List attachments',
  description: `The files attached to one received email: the name, the type, the size and the state of each, and the links to each one that is stored. A link needs no key and works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes, so it can be handed on. A test key may not read them.`,
  ask: 'Give me a link to each file attached to in_01.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND_ATTACHMENTS },
  input: byId,
  output: listOf(inboundAttachmentView),
  sample: { id: DASHBOARD_INBOUND_SAMPLE_ID },
  run: listAttachments,
})

export const inboundAttachment = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.ATTACHMENT,
  title: 'Retrieve attachment',
  description: `One file of a received email, with a link that downloads it while it is stored. The link needs no key and works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes. A test key may not read it.`,
  ask: 'Give me a link to download att_01_0 of in_01.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND_ATTACHMENT },
  input: inboundAttachmentInput,
  output: inboundAttachmentView,
  sample: { id: DASHBOARD_INBOUND_SAMPLE_ID, attachment: DASHBOARD_INBOUND_SAMPLE_FILE_ID },
  run: getAttachment,
})

export const inboundUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Delete attachments',
  description:
    'Deletes files of one received email and frees the storage they took. The email stays, and each file stays in its list with the state `removed`. A file named twice, or deleted before, changes nothing. A test key may not.',
  ask: 'Delete the file att_01_0 of in_01, and keep the email.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_INBOUND_EMAIL },
  input: inboundUpdateInput,
  output: inboundView,
  sample: {
    id: DASHBOARD_INBOUND_SAMPLE_ID,
    removeAttachments: [DASHBOARD_INBOUND_SAMPLE_FILE_ID],
  },
  run: updateInbound,
})

export const inboundRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete received email',
  description:
    'Deletes one received email with every file of it that is stored, and frees the storage they took. Nothing deletes received mail by itself. It still counts toward the received emails of its month. A test key may not.',
  ask: 'Delete the received email in_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_INBOUND_EMAIL },
  input: byId,
  output: removedView,
  sample: { id: DASHBOARD_INBOUND_SAMPLE_ID },
  run: removeInbound,
})
