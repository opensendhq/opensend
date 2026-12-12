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
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_NOUN,
  DASHBOARD_INBOUND_FILE_STATES,
  DASHBOARD_INBOUND_SAMPLE_ID,
} from '#api/constants/dashboard-inbound'
import {
  byId,
  dashboardId,
  dashboardTime,
  listOf,
  pageInput,
  windowInput,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardInboundRow,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundFile } from '#api/types/interfaces/dashboard-inbound'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import {
  inboundDownloadLink,
  inboundFileStateOf,
  inboundFilesOf,
} from '#api/lib/dashboard/inbound-files'
import { isoOf, pageOf } from '#api/lib/dashboard/page'
import { forbidden, notFound } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const inboundFileView = z.object({
  id: z.string().describe('The id of the file.'),
  filename: z.string().describe('The name of the file.'),
  mimeType: z.string().describe('The media type of the file, as the message named it.'),
  size: z.number().int().nonnegative().describe('The size of the file in bytes.'),
  state: z
    .nativeEnum({ ...DASHBOARD_INBOUND_FILE_STATES })
    .describe(
      'Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it could not be copied in time or arrived before files were kept.',
    ),
})

export const inboundAttachmentView = inboundFileView.extend({
  downloadUrl: z
    .string()
    .nullable()
    .describe(
      'A link that answers the file itself. It needs no key, so it can be handed on. `null` unless the file is `stored`.',
    ),
  expiresAt: dashboardTime
    .nullable()
    .describe('When `downloadUrl` stops working. `null` when there is no link.'),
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
  size: z.number().int().nonnegative().describe('The size of the whole message in bytes.'),
  attachments: z.number().int().nonnegative().describe('How many files were attached.'),
  files: z
    .array(inboundFileView)
    .describe('The attached files. `inbound.inspect` answers a link to download one.'),
  createdAt: dashboardTime.describe('When it arrived.'),
})

export const inboundView = inboundSummary.extend({
  text: z.string().nullable().describe('The message as plain text, or `null`.'),
  html: z.string().nullable().describe('The message as HTML, or `null`.'),
  truncated: z.boolean().describe('Whether the message was too long to keep whole.'),
  messageId: z.string().describe('The `Message-ID` header of the message.'),
})

export const inboundInspectInput = z.object({
  id: dashboardId.describe('The id of the received email.'),
  attachment: dashboardId
    .optional()
    .describe('The id of one attached file. Without it every file of the email is answered.'),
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
    ...inboundFileViewOf(file, now),
    downloadUrl: link?.url ?? null,
    expiresAt: link ? isoOf(link.expiresAt) : null,
  }
}

const refuseSandbox = (context: DashboardContext): void => {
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

export const getInbound = async (context: DashboardContext, input: z.output<typeof byId>) =>
  inboundViewOf(await inboundRowOf(context, input.id), context.ports.now())

export const inspectInbound = async (
  context: DashboardContext,
  input: z.output<typeof inboundInspectInput>,
) => {
  const row = await inboundRowOf(context, input.id)
  const files = inboundFilesOf(row)
  const asked = input.attachment
    ? files.filter((file) => file.id === input.attachment)
    : files
  if (input.attachment && asked.length === 0) {
    throw notFound(DASHBOARD_INBOUND_FILE_NOUN, input.attachment)
  }
  const now = context.ports.now()
  const data = await Promise.all(
    asked.map((file) => inboundAttachmentViewOf(context.ports, row, file, now)),
  )
  return { object: DASHBOARD_OBJECTS.LIST, data, total: data.length, hasMore: false }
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
  output: inboundView,
  sample: { id: 'in_01' },
  run: getInbound,
})

export const inboundInspect = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOUND,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'List attachments',
  description: `The files attached to one received email: the name, the type, the size and the state of each, and a link to download each one that is stored. A link needs no key and works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes, so it can be handed on. A test key may not read it.`,
  ask: 'Give me a link to the file attached to in_01.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND_ATTACHMENTS },
  input: inboundInspectInput,
  output: listOf(inboundAttachmentView),
  sample: { id: DASHBOARD_INBOUND_SAMPLE_ID },
  run: inspectInbound,
})
