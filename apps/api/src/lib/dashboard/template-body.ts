import { dashboardTemplateVersionId } from '#api/constants/dashboard'
import type {
  DashboardTemplateBody,
  DashboardTemplateRow,
  DashboardTemplateVersionRow,
} from '#api/types/interfaces/dashboard'

export const templateBodyOf = (body: DashboardTemplateBody): DashboardTemplateBody => ({
  subject: body.subject,
  html: body.html,
  text: body.text ?? null,
  from: body.from ?? '',
  replyTo: body.replyTo ?? '',
  defaults: body.defaults ?? {},
  design: body.design ?? null,
})

export const templateVersionOf = (row: DashboardTemplateRow): number =>
  row.version ?? (row.published ? 1 : 0)

export const templateVersionRowOf = (
  row: DashboardTemplateRow,
  version: number,
  body: DashboardTemplateBody,
  at: number,
): DashboardTemplateVersionRow => ({
  id: dashboardTemplateVersionId(row.id, version),
  workspaceId: row.workspaceId,
  createdAt: at,
  updatedAt: at,
  templateId: row.id,
  version,
  publishedAt: at,
  ...templateBodyOf(body),
})

export const templateLiveVersionOf = (
  row: DashboardTemplateRow,
): DashboardTemplateVersionRow | null =>
  row.published
    ? templateVersionRowOf(row, templateVersionOf(row), row.published, row.published.at)
    : null
