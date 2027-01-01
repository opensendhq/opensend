import { DASHBOARD_STARTER_CATEGORIES } from '@repo/api/constants/dashboard-starter-kit'
import type { DashboardStarterCategory } from '@repo/api/types/types/dashboard-starters'
import { m } from '@repo/messages/paraglide/messages'

export const TEMPLATE_CATEGORY_TITLES: Record<DashboardStarterCategory, () => string> = {
  [DASHBOARD_STARTER_CATEGORIES.ACCOUNT]: () => m['templates.categoryTitles.account'](),
  [DASHBOARD_STARTER_CATEGORIES.COMMERCE]: () => m['templates.categoryTitles.commerce'](),
  [DASHBOARD_STARTER_CATEGORIES.NOTIFY]: () => m['templates.categoryTitles.notify'](),
  [DASHBOARD_STARTER_CATEGORIES.MARKETING]: () => m['templates.categoryTitles.marketing'](),
  [DASHBOARD_STARTER_CATEGORIES.EVENTS]: () => m['templates.categoryTitles.events'](),
  [DASHBOARD_STARTER_CATEGORIES.HOSPITALITY]: () => m['templates.categoryTitles.hospitality'](),
  [DASHBOARD_STARTER_CATEGORIES.HEALTH]: () => m['templates.categoryTitles.health'](),
  [DASHBOARD_STARTER_CATEGORIES.EDUCATION]: () => m['templates.categoryTitles.education'](),
  [DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE]: () => m['templates.categoryTitles.realEstate'](),
  [DASHBOARD_STARTER_CATEGORIES.NONPROFIT]: () => m['templates.categoryTitles.nonprofit'](),
  [DASHBOARD_STARTER_CATEGORIES.TRAVEL]: () => m['templates.categoryTitles.travel'](),
  [DASHBOARD_STARTER_CATEGORIES.RECRUITING]: () => m['templates.categoryTitles.recruiting'](),
  [DASHBOARD_STARTER_CATEGORIES.COMMUNITY]: () => m['templates.categoryTitles.community'](),
}
