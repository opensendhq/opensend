import { DASHBOARD_STARTER_ACCOUNT_SPECS } from '#api/constants/dashboard-starter-specs-account'
import { DASHBOARD_STARTER_COMMERCE_SPECS } from '#api/constants/dashboard-starter-specs-commerce'
import { DASHBOARD_STARTER_COMMUNITY_SPECS } from '#api/constants/dashboard-starter-specs-community'
import { DASHBOARD_STARTER_EDUCATION_SPECS } from '#api/constants/dashboard-starter-specs-education'
import { DASHBOARD_STARTER_EVENTS_SPECS } from '#api/constants/dashboard-starter-specs-events'
import { DASHBOARD_STARTER_HEALTH_SPECS } from '#api/constants/dashboard-starter-specs-health'
import { DASHBOARD_STARTER_HOSPITALITY_SPECS } from '#api/constants/dashboard-starter-specs-hospitality'
import { DASHBOARD_STARTER_MARKETING_SPECS } from '#api/constants/dashboard-starter-specs-marketing'
import { DASHBOARD_STARTER_NONPROFIT_SPECS } from '#api/constants/dashboard-starter-specs-nonprofit'
import { DASHBOARD_STARTER_NOTIFY_SPECS } from '#api/constants/dashboard-starter-specs-notify'
import { DASHBOARD_STARTER_REAL_ESTATE_SPECS } from '#api/constants/dashboard-starter-specs-real-estate'
import { DASHBOARD_STARTER_RECRUITING_SPECS } from '#api/constants/dashboard-starter-specs-recruiting'
import { DASHBOARD_STARTER_TRAVEL_SPECS } from '#api/constants/dashboard-starter-specs-travel'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'

export const DASHBOARD_STARTER_SPECS: DashboardStarterSpec[] = [
  ...DASHBOARD_STARTER_ACCOUNT_SPECS,
  ...DASHBOARD_STARTER_COMMERCE_SPECS,
  ...DASHBOARD_STARTER_NOTIFY_SPECS,
  ...DASHBOARD_STARTER_MARKETING_SPECS,
  ...DASHBOARD_STARTER_EVENTS_SPECS,
  ...DASHBOARD_STARTER_HOSPITALITY_SPECS,
  ...DASHBOARD_STARTER_HEALTH_SPECS,
  ...DASHBOARD_STARTER_EDUCATION_SPECS,
  ...DASHBOARD_STARTER_REAL_ESTATE_SPECS,
  ...DASHBOARD_STARTER_NONPROFIT_SPECS,
  ...DASHBOARD_STARTER_TRAVEL_SPECS,
  ...DASHBOARD_STARTER_RECRUITING_SPECS,
  ...DASHBOARD_STARTER_COMMUNITY_SPECS,
]
