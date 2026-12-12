import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import type {
  DashboardStarterPlan,
  DashboardUnsubscribePageRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardUnsubscribeLook } from '#api/types/interfaces/dashboard-people'

export const DASHBOARD_UNSUBSCRIBE_PAGE: DashboardUnsubscribePageRow = {
  title: 'You are unsubscribed',
  message:
    'You will not get any more emails from this list. It can take a day to reach every sender.',
  button: 'Subscribe again',
  accent: '#0a0a0b',
  askReason: true,
  showLogo: true,
}

export const DASHBOARD_UNSUBSCRIBE_PLAIN_LOOK: DashboardUnsubscribeLook = {
  accent: DASHBOARD_UNSUBSCRIBE_PAGE.accent,
  name: '',
  picture: null,
  showLogo: false,
}

export const DASHBOARD_HEX_COLOR: RegExp = /^#[0-9a-f]{6}$/i

export const DASHBOARD_MESSAGE_MAX: number = 500

export const DASHBOARD_BUTTON_MAX: number = 60

export const DASHBOARD_BYTES_PER_GIGABYTE: number = 1_073_741_824

export const DASHBOARD_STARTER_PLAN: DashboardStarterPlan = {
  id: 'free',
  name: 'Free',
  limits: {
    [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 100,
    [DASHBOARD_LIMIT_IDS.MARKETING]: 100,
    [DASHBOARD_LIMIT_IDS.RECEIVED]: 100,
    [DASHBOARD_LIMIT_IDS.CONTACTS]: 500,
    [DASHBOARD_LIMIT_IDS.DOMAINS]: 2,
    [DASHBOARD_LIMIT_IDS.MEMBERS]: 1,
    [DASHBOARD_LIMIT_IDS.REQUESTS]: 100_000,
    [DASHBOARD_LIMIT_IDS.STORAGE]: DASHBOARD_BYTES_PER_GIGABYTE,
  },
}

export const DASHBOARD_UNPAID_PLAN: DashboardStarterPlan = {
  id: 'none',
  name: 'No plan',
  limits: {
    [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 0,
    [DASHBOARD_LIMIT_IDS.MARKETING]: 0,
    [DASHBOARD_LIMIT_IDS.RECEIVED]: 0,
    [DASHBOARD_LIMIT_IDS.CONTACTS]: 0,
    [DASHBOARD_LIMIT_IDS.DOMAINS]: 0,
    [DASHBOARD_LIMIT_IDS.MEMBERS]: 0,
    [DASHBOARD_LIMIT_IDS.REQUESTS]: 0,
    [DASHBOARD_LIMIT_IDS.STORAGE]: 0,
  },
}
