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
import { byId, dashboardTime, listOf, pageInput, windowInput } from '#api/lib/dashboard/schemas'
import type { DashboardContext, DashboardInboundRow } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, pageOf } from '#api/lib/dashboard/page'
import { forbidden, notFound } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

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
  createdAt: dashboardTime.describe('When it arrived.'),
})

export const inboundView = inboundSummary.extend({
  text: z.string().nullable().describe('The message as plain text, or `null`.'),
  html: z.string().nullable().describe('The message as HTML, or `null`.'),
  truncated: z.boolean().describe('Whether the message was too long to keep whole.'),
  messageId: z.string().describe('The `Message-ID` header of the message.'),
  files: z
    .array(
      z.object({
        filename: z.string().describe('The name of the file.'),
        mimeType: z.string().describe('The media type of the file.'),
        size: z.number().int().nonnegative().describe('The size of the file in bytes.'),
      }),
    )
    .describe('The attached files. Their content is not kept.'),
})

export const inboundListInput = pageInput.merge(windowInput).extend({
  domain: z.string().trim().toLowerCase().optional().describe('Only mail received on this domain.'),
})

const inboundSummaryOf = (row: DashboardInboundRow): z.input<typeof inboundSummary> => ({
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
  createdAt: isoOf(row.createdAt),
})

const inboundViewOf = (row: DashboardInboundRow): z.input<typeof inboundView> => ({
  ...inboundSummaryOf(row),
  text: row.text,
  html: row.html,
  truncated: row.truncated,
  messageId: row.messageId,
  files: row.attachments,
})

const refuseSandbox = (context: DashboardContext): void => {
  if (context.actor.mode === DASHBOARD_MODES.TEST) throw forbidden()
}

export const listInbound = async (
  context: DashboardContext,
  input: z.output<typeof inboundListInput>,
) => {
  refuseSandbox(context)
  return pageOf(
    context,
    DASHBOARD_COLLECTIONS.INBOUND,
    input,
    { domain: input.domain },
    inboundSummaryOf,
  )
}

export const getInbound = async (context: DashboardContext, input: z.output<typeof byId>) => {
  refuseSandbox(context)
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.INBOUND,
    context.actor.workspaceId,
    input.id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.INBOUND_EMAIL, input.id)
  return inboundViewOf(row)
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
    'One received email with its text, its HTML and the names of its attachments. A test key may not read it.',
  ask: 'Show me in_01.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOUND_EMAIL },
  input: byId,
  output: inboundView,
  sample: { id: 'in_01' },
  run: getInbound,
})
