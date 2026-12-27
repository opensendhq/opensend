import { dashboardAutomationStarter } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_AUTOMATION_STARTER_IDS } from '@/constants/dashboard-automation-starter-ids'
import { DASHBOARD_AUTOMATIONS_COLUMNS } from '@/constants/dashboard-automations'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import type { DashboardTemplate } from '@/types/interfaces/dashboard-lists'
import type { HomepageAutomationSample } from '@/types/interfaces/homepage'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL_THUMB_LAYOUTS } from '@repo/ui/constants/email-thumb'
import { DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const HOMEPAGE_TEMPLATE_ROWS = (): DashboardTemplate[] => [
  {
    id: 'tpl_08',
    name: 'Welcome email',
    alias: 'welcome-email',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: m['homepage.console.sentMinutes']({ count: 14 }),
  },
  {
    id: 'tpl_07',
    name: 'Trial ending',
    alias: 'trial-ending',
    status: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: m['homepage.console.sentHour'](),
  },
  {
    id: 'tpl_06',
    name: 'Order shipped',
    alias: 'order-shipped',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: m['homepage.console.sentHours']({ count: 5 }),
  },
  {
    id: 'tpl_05',
    name: 'Password reset',
    alias: 'password-reset',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.CENTER,
    html: '',
    updated: m['homepage.console.sentYesterday'](),
  },
  {
    id: 'tpl_04',
    name: 'Monthly receipt',
    alias: 'monthly-receipt',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: '27 Nov 2026',
  },
  {
    id: 'tpl_03',
    name: 'Team invitation',
    alias: 'team-invitation',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.CENTER,
    html: '',
    updated: '21 Nov 2026',
  },
  {
    id: 'tpl_02',
    name: 'Payment failed',
    alias: 'payment-failed',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: '9 Nov 2026',
  },
  {
    id: 'tpl_01',
    name: 'Product news',
    alias: 'product-news',
    status: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: '2 Nov 2026',
  },
]

export const HOMEPAGE_AUTOMATION_SAMPLES: HomepageAutomationSample[] = [
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    trigger: () => m['dashboard.automationText.event']({ name: 'user.signed_up' }),
    active: 214,
    entered: 4812,
    sent: 9037,
    lastRun: () => m['homepage.console.sentMinutes']({ count: 2 }),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.ABANDONED_CHECKOUT,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    trigger: () => m['dashboard.automationText.event']({ name: 'checkout.started' }),
    active: 38,
    entered: 1906,
    sent: 1204,
    lastRun: () => m['homepage.console.sentMinutes']({ count: 14 }),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.RECEIPT,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    trigger: () => m['dashboard.automationText.event']({ name: 'order.paid' }),
    active: 0,
    entered: 12640,
    sent: 12640,
    lastRun: () => m['homepage.console.sentMinutes']({ count: 14 }),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    trigger: () => m['dashboard.automationText.event']({ name: 'payment.failed' }),
    active: 9,
    entered: 187,
    sent: 342,
    lastRun: () => m['homepage.console.sentHour'](),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK,
    status: DASHBOARD_AUTOMATION_STATUSES.PAUSED,
    trigger: () => m['dashboard.automationText.event']({ name: 'customer.quiet' }),
    active: 126,
    entered: 2318,
    sent: 3471,
    lastRun: () => m['homepage.console.sentHours']({ count: 5 }),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.BOUNCE_CLEANUP,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    trigger: () => m['dashboard.automationText.systemEventLabels.emailBounced'](),
    active: 0,
    entered: 61,
    sent: 0,
    lastRun: () => m['homepage.console.sentYesterday'](),
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.CANCELLATION,
    status: DASHBOARD_AUTOMATION_STATUSES.DRAFT,
    trigger: () => m['dashboard.automationText.event']({ name: 'subscription.canceled' }),
    active: 0,
    entered: 0,
    sent: 0,
    lastRun: () => '',
  },
]

export const HOMEPAGE_AUTOMATION_COLUMN_LOOKS: Record<
  string,
  Partial<DataColumn<DashboardAutomationItem>>
> = {
  name: { width: 'w-[46%]' },
  trigger: { hideBelow: DATA_HIDE_BELOWS.XL },
  status: {},
  entered: { hideBelow: DATA_HIDE_BELOWS.XL2 },
}

export const HOMEPAGE_AUTOMATION_COLUMNS = (): DataColumn<DashboardAutomationItem>[] =>
  DASHBOARD_AUTOMATIONS_COLUMNS().flatMap((column) => {
    const look = HOMEPAGE_AUTOMATION_COLUMN_LOOKS[column.id]
    return look ? [{ ...column, ...look }] : []
  })

export const homepageAutomationRows = (): DashboardAutomationItem[] =>
  HOMEPAGE_AUTOMATION_SAMPLES.map((sample) => {
    const starter = dashboardAutomationStarter(sample.id)
    return {
      id: sample.id,
      name: starter.name,
      description: starter.description,
      trigger: sample.trigger(),
      status: sample.status,
      stopped: '',
      active: sample.active,
      entered: sample.entered,
      sent: sample.sent,
      lastRun: sample.lastRun(),
    }
  })
