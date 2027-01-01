import type { TemplateNotesLoader } from '@/types/types/templates'
import { DASHBOARD_STARTER_CATEGORIES } from '@repo/api/constants/dashboard-starter-kit'

export const TEMPLATE_NOTE_LOADERS: Record<string, TemplateNotesLoader> = {
  [DASHBOARD_STARTER_CATEGORIES.ACCOUNT]: () =>
    import('@/constants/template-notes-account').then((file) => file.TEMPLATE_NOTES_ACCOUNT),
  [DASHBOARD_STARTER_CATEGORIES.COMMERCE]: () =>
    import('@/constants/template-notes-commerce').then((file) => file.TEMPLATE_NOTES_COMMERCE),
  [DASHBOARD_STARTER_CATEGORIES.NOTIFY]: () =>
    import('@/constants/template-notes-notify').then((file) => file.TEMPLATE_NOTES_NOTIFY),
  [DASHBOARD_STARTER_CATEGORIES.MARKETING]: () =>
    import('@/constants/template-notes-marketing').then((file) => file.TEMPLATE_NOTES_MARKETING),
  [DASHBOARD_STARTER_CATEGORIES.EVENTS]: () =>
    import('@/constants/template-notes-events').then((file) => file.TEMPLATE_NOTES_EVENTS),
  [DASHBOARD_STARTER_CATEGORIES.HOSPITALITY]: () =>
    import('@/constants/template-notes-hospitality').then(
      (file) => file.TEMPLATE_NOTES_HOSPITALITY,
    ),
  [DASHBOARD_STARTER_CATEGORIES.HEALTH]: () =>
    import('@/constants/template-notes-health').then((file) => file.TEMPLATE_NOTES_HEALTH),
  [DASHBOARD_STARTER_CATEGORIES.EDUCATION]: () =>
    import('@/constants/template-notes-education').then((file) => file.TEMPLATE_NOTES_EDUCATION),
  [DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE]: () =>
    import('@/constants/template-notes-real-estate').then(
      (file) => file.TEMPLATE_NOTES_REAL_ESTATE,
    ),
  [DASHBOARD_STARTER_CATEGORIES.NONPROFIT]: () =>
    import('@/constants/template-notes-nonprofit').then((file) => file.TEMPLATE_NOTES_NONPROFIT),
  [DASHBOARD_STARTER_CATEGORIES.TRAVEL]: () =>
    import('@/constants/template-notes-travel').then((file) => file.TEMPLATE_NOTES_TRAVEL),
  [DASHBOARD_STARTER_CATEGORIES.RECRUITING]: () =>
    import('@/constants/template-notes-recruiting').then((file) => file.TEMPLATE_NOTES_RECRUITING),
  [DASHBOARD_STARTER_CATEGORIES.COMMUNITY]: () =>
    import('@/constants/template-notes-community').then((file) => file.TEMPLATE_NOTES_COMMUNITY),
}
