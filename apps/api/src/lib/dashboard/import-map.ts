import {
  DASHBOARD_IMPORT_MANY_REPLIES,
  RESEND_CONNECTION_TYPES,
  RESEND_CONTACT_SLOTS,
  RESEND_DRAFT,
  RESEND_PUBLISHED,
  RESEND_VARIABLE,
  RESEND_VARIABLE_NAME,
  dashboardImportFallbackNote,
  dashboardImportVariableNote,
} from '#api/constants/dashboard-imports'
import { DASHBOARD_SLOT } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_INSTRUCTIONS_MAX,
  DASHBOARD_INBOX_TONES,
  DASHBOARD_LABEL_COLOR,
  DASHBOARD_LABEL_COLORS,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_RESEND_SLOT_NAMES } from '#api/constants/dashboard-resend'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardSourceAutomation,
  DashboardSourceBroadcast,
  DashboardSourceEvent,
  DashboardSourceInbox,
  DashboardSourceInboxSettings,
  DashboardSourceTemplate,
  ResendAutomationWire,
  ResendBroadcastWire,
  ResendEventWire,
  ResendInboxAgentWire,
  ResendInboxLabelWire,
  ResendInboxWire,
  ResendStepConfigWire,
  ResendTemplateWire,
} from '#api/types/interfaces/dashboard-imports'

export const resendTripled = (source: string): string =>
  source.replace(DASHBOARD_SLOT, (_whole: string, name: string) => `{{{${name}}}}`)

export const resendContactSlots = (source: string): string =>
  source.replace(DASHBOARD_SLOT, (whole: string, name: string) => {
    const slot = DASHBOARD_RESEND_SLOT_NAMES[name]
    return slot ? `{{{${slot}}}}` : whole
  })

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '')

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

const fieldOf = (value: unknown, field: string): unknown => (isRecord(value) ? value[field] : undefined)

export const resendAutomationOf = (wire: ResendAutomationWire): DashboardSourceAutomation => {
  const id = textOf(wire.id)
  return {
    id,
    name: textOf(wire.name).trim() || id,
    status: textOf(wire.status),
    steps: listOf(wire.steps).map((step) => {
      const config = fieldOf(step, 'config')
      return {
        key: textOf(fieldOf(step, 'key')).trim(),
        type: textOf(fieldOf(step, 'type')).trim(),
        config: isRecord(config) ? (config as ResendStepConfigWire) : {},
      }
    }),
    connections: listOf(wire.connections).map((connection) => ({
      from: textOf(fieldOf(connection, 'from')).trim(),
      to: textOf(fieldOf(connection, 'to')).trim(),
      type: textOf(fieldOf(connection, 'type')).trim() || RESEND_CONNECTION_TYPES.DEFAULT,
    })),
  }
}

export const resendEventOf = (wire: ResendEventWire): DashboardSourceEvent => ({
  id: textOf(wire.id),
  name: textOf(wire.name).trim(),
  schema: Object.fromEntries(
    Object.entries(isRecord(wire.schema) ? wire.schema : {}).map(([field, type]) => [
      field,
      textOf(type),
    ]),
  ),
})

const firstReply = (raw: unknown, warnings: string[]): string => {
  const replies: unknown[] = Array.isArray(raw) ? raw : raw ? [raw] : []
  if (replies.length > 1) warnings.push(DASHBOARD_IMPORT_MANY_REPLIES)
  return textOf(replies[0]).trim()
}

export const resendTemplateOf = (wire: ResendTemplateWire): DashboardSourceTemplate => {
  const warnings: string[] = []
  const defaults: Record<string, string> = {}
  for (const variable of Array.isArray(wire.variables) ? wire.variables : []) {
    const key = textOf(variable?.key)
    const fallback = variable?.fallback_value
    if (key && fallback !== null && fallback !== undefined) defaults[key] = String(fallback)
  }
  const rewritten = (source: string): string =>
    source.replace(RESEND_VARIABLE, (whole: string, name: string, fallback?: string) => {
      if (!RESEND_VARIABLE_NAME.test(name)) {
        warnings.push(dashboardImportVariableNote(name))
        return whole
      }
      if (fallback !== undefined && defaults[name] === undefined) defaults[name] = fallback.trim()
      return `{{${name}}}`
    })
  const id = textOf(wire.id)
  return {
    id,
    name: textOf(wire.name).trim() || id,
    alias: textOf(wire.alias).trim(),
    subject: rewritten(textOf(wire.subject)),
    html: rewritten(textOf(wire.html)),
    text: typeof wire.text === 'string' ? rewritten(wire.text) : null,
    from: textOf(wire.from).trim(),
    replyTo: firstReply(wire.reply_to, warnings),
    defaults,
    published: wire.status === RESEND_PUBLISHED,
    warnings: [...new Set(warnings)],
  }
}

export const resendSourceInboxOf = (wire: ResendInboxWire): DashboardSourceInbox => ({
  id: textOf(wire.id),
  address: textOf(wire.email_address).trim().toLowerCase(),
  name: textOf(wire.name).trim(),
  fromName: textOf(wire.from_name).trim(),
})

export const resendInboxSettingsOf = (
  labels: ResendInboxLabelWire[] | null | undefined,
  agent: ResendInboxAgentWire | null,
  inbox: ResendInboxWire | null,
): DashboardSourceInboxSettings => ({
  forwarding: Boolean(textOf(inbox?.receiving_address)),
  labels: listOf(labels).flatMap((label, index) => {
    const id = textOf(fieldOf(label, 'id'))
    const name = textOf(fieldOf(label, 'name')).trim()
    const color = textOf(fieldOf(label, 'color'))
    const picked = DASHBOARD_LABEL_COLORS[index % DASHBOARD_LABEL_COLORS.length] ?? ''
    return id && name
      ? [{ id, name, color: DASHBOARD_LABEL_COLOR.test(color) ? color.toUpperCase() : picked }]
      : []
  }),
  agent: {
    instructions:
      textOf(agent?.instructions).trim().slice(0, DASHBOARD_INBOX_INSTRUCTIONS_MAX) || null,
    tone: valuesOf(DASHBOARD_INBOX_TONES).find((tone) => tone === agent?.tone) ?? null,
    actions: valuesOf(DASHBOARD_INBOX_ACTIONS).filter((action) =>
      listOf(agent?.actions).includes(action),
    ),
  },
})

export const resendBroadcastOf = (wire: ResendBroadcastWire): DashboardSourceBroadcast => {
  const warnings: string[] = []
  const rewritten = (source: string): string =>
    source.replace(RESEND_VARIABLE, (whole: string, name: string, fallback?: string) => {
      const slot = RESEND_CONTACT_SLOTS[name]
      if (!slot) {
        warnings.push(dashboardImportVariableNote(name))
        return whole
      }
      if (fallback?.trim()) warnings.push(dashboardImportFallbackNote(name))
      return `{{${slot}}}`
    })
  const id = textOf(wire.id)
  return {
    id,
    name: textOf(wire.name).trim() || id,
    segmentId: textOf(wire.segment_id) || textOf(wire.audience_id) || null,
    topicId: textOf(wire.topic_id) || null,
    subject: rewritten(textOf(wire.subject)),
    from: textOf(wire.from).trim(),
    replyTo: firstReply(wire.reply_to, warnings),
    html: typeof wire.html === 'string' ? rewritten(wire.html) : null,
    text: typeof wire.text === 'string' ? rewritten(wire.text) : null,
    draft: wire.status === RESEND_DRAFT,
    warnings: [...new Set(warnings)],
  }
}
