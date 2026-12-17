import type { DashboardExportPage } from '@/types/interfaces/dashboard-export'
import { DASHBOARD_DESIGN_NO_BLOCKS } from '@/constants/dashboard-design-studio'
import {
  DASHBOARD_BROADCAST_AUDIENCE_PROBLEM,
  DASHBOARD_BROADCAST_NAME_PROBLEM,
  DASHBOARD_BROADCAST_SUBJECT_PROBLEM,
  DASHBOARD_BROADCAST_VARIABLES,
  DASHBOARD_STUDIO_ADDRESS,
  DASHBOARD_STUDIO_EXPORT_HIDDEN,
  DASHBOARD_STUDIO_NO_BODY,
  DASHBOARD_STUDIO_REPLY_PROBLEM,
  DASHBOARD_STUDIO_TEST_FROM_FIELD,
  DASHBOARD_STUDIO_TEST_TO_FIELD,
  DASHBOARD_TEMPLATE_ALIAS_PROBLEM,
  DASHBOARD_TEMPLATE_MARKUP_START,
  DASHBOARD_TEMPLATE_NAME_PROBLEM,
  DASHBOARD_TEMPLATE_STRAY_MAX,
  DASHBOARD_TEMPLATE_SUBJECT_PROBLEM,
} from '@/constants/dashboard-studio'
import { designVariables } from '@/lib/dashboard-design'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type {
  DashboardBroadcastDraft,
  DashboardStudioBody,
  DashboardTemplateDraft,
} from '@/types/interfaces/dashboard-studio'
import type { DashboardApiBroadcast, DashboardApiTemplateDetail } from '@/types/types/dashboard-api'
import {
  DASHBOARD_HTML_ESCAPES,
  DASHBOARD_HTML_UNSAFE,
} from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_SLOT } from '@repo/api/constants/dashboard-emails'

export const messageVariables = (...bodies: string[]): string[] => [
  ...new Set(
    bodies.flatMap((body) =>
      [...body.matchAll(DASHBOARD_SLOT)].flatMap((match) => (match[1] ? [match[1]] : [])),
    ),
  ),
]

export const messageFilled = (
  body: string,
  values: Record<string, string>,
  markup: boolean,
): string =>
  body.replace(DASHBOARD_SLOT, (whole: string, name: string) => {
    const value = values[name]
    if (!value) return whole
    return markup
      ? value.replace(DASHBOARD_HTML_UNSAFE, (mark) => DASHBOARD_HTML_ESCAPES[mark] ?? mark)
      : value
  })

export const studioReplyInvalid = (replyTo: string): boolean =>
  Boolean(replyTo.trim()) && !DASHBOARD_STUDIO_ADDRESS.test(replyTo.trim())

export const studioTestFields = (to: string, asksSender: boolean): DashboardCreateField[] => [
  { ...DASHBOARD_STUDIO_TEST_TO_FIELD(), initial: to },
  ...(asksSender ? [DASHBOARD_STUDIO_TEST_FROM_FIELD()] : []),
]

export const studioBodyProblem = (draft: DashboardStudioBody): string | null => {
  if (draft.design) return draft.design.body.length === 0 ? DASHBOARD_DESIGN_NO_BLOCKS() : null
  return !draft.html.trim() && !draft.text.trim() ? DASHBOARD_STUDIO_NO_BODY() : null
}

export const templateDraftOf = (template: DashboardApiTemplateDetail): DashboardTemplateDraft => ({
  name: template.name,
  alias: template.alias,
  subject: template.subject,
  html: template.html,
  text: template.text ?? '',
  from: template.from,
  replyTo: template.replyTo,
  defaults: template.defaults,
  design: template.design,
})

export const templateUnwritten = (draft: DashboardTemplateDraft): boolean => {
  if (draft.design || draft.text.trim() !== '') return false
  const html = draft.html.trim()
  return html.length < DASHBOARD_TEMPLATE_STRAY_MAX && !html.includes(DASHBOARD_TEMPLATE_MARKUP_START)
}

export const templateVariables = (draft: DashboardTemplateDraft): string[] =>
  draft.design
    ? [...new Set([...messageVariables(draft.subject), ...designVariables(draft.design)])]
    : messageVariables(draft.subject, draft.html, draft.text)

export const templateDraftProblem = (draft: DashboardTemplateDraft): string | null => {
  if (!draft.name.trim()) return DASHBOARD_TEMPLATE_NAME_PROBLEM()
  if (!draft.alias.trim()) return DASHBOARD_TEMPLATE_ALIAS_PROBLEM()
  if (!draft.subject.trim()) return DASHBOARD_TEMPLATE_SUBJECT_PROBLEM()
  if (studioReplyInvalid(draft.replyTo)) return DASHBOARD_STUDIO_REPLY_PROBLEM()
  return null
}

export const templateInputOf = (id: string, draft: DashboardTemplateDraft) => {
  const names = templateVariables(draft)
  return {
    id,
    ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
    ...(draft.alias.trim() ? { alias: draft.alias.trim() } : {}),
    ...(draft.subject.trim() ? { subject: draft.subject.trim() } : {}),
    ...(draft.design
      ? { design: draft.design }
      : { html: draft.html, text: draft.text.trim() ? draft.text : null }),
    from: draft.from.trim(),
    ...(studioReplyInvalid(draft.replyTo) ? {} : { replyTo: draft.replyTo.trim() }),
    defaults: Object.fromEntries(
      names.flatMap((name) => {
        const value = draft.defaults[name]
        return value ? [[name, value]] : []
      }),
    ),
  }
}

export const broadcastDraftOf = (broadcast: DashboardApiBroadcast): DashboardBroadcastDraft => ({
  name: broadcast.name,
  audienceId: broadcast.audienceId,
  topicId: broadcast.topicId ?? '',
  from: broadcast.from,
  replyTo: broadcast.replyTo,
  openTracking: broadcast.openTracking,
  clickTracking: broadcast.clickTracking,
  subject: broadcast.subject,
  html: broadcast.html ?? '',
  text: broadcast.text ?? '',
  design: broadcast.design,
})

export const broadcastVariables = (
  draft: DashboardBroadcastDraft,
  properties: readonly string[],
): string[] => [
  ...new Set([
    ...DASHBOARD_BROADCAST_VARIABLES(),
    ...properties,
    ...messageVariables(draft.subject),
    ...(draft.design ? designVariables(draft.design) : []),
  ]),
]

export const broadcastDraftProblem = (draft: DashboardBroadcastDraft): string | null => {
  if (!draft.name.trim()) return DASHBOARD_BROADCAST_NAME_PROBLEM()
  if (!draft.audienceId) return DASHBOARD_BROADCAST_AUDIENCE_PROBLEM()
  if (!draft.subject.trim()) return DASHBOARD_BROADCAST_SUBJECT_PROBLEM()
  if (studioReplyInvalid(draft.replyTo)) return DASHBOARD_STUDIO_REPLY_PROBLEM()
  return null
}

export const broadcastInputOf = (id: string, draft: DashboardBroadcastDraft) => ({
  id,
  ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
  ...(draft.audienceId ? { audienceId: draft.audienceId } : {}),
  topicId: draft.topicId || null,
  from: draft.from.trim(),
  ...(studioReplyInvalid(draft.replyTo) ? {} : { replyTo: draft.replyTo.trim() }),
  openTracking: draft.openTracking,
  clickTracking: draft.clickTracking,
  ...(draft.subject.trim() ? { subject: draft.subject.trim() } : {}),
  ...(draft.design
    ? { design: draft.design }
    : {
        html: draft.html.trim() ? draft.html : null,
        text: draft.text.trim() ? draft.text : null,
      }),
})

export const studioExportPage = (page: DashboardExportPage): DashboardExportPage => ({
  ...page,
  data: page.data.map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(([field]) => !DASHBOARD_STUDIO_EXPORT_HIDDEN.includes(field)),
    ),
  ),
})
