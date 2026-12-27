import type {
  DashboardAutomationDraft,
  DashboardAutomationStarterId,
} from '@/types/types/dashboard-automations'
import type { DashboardAutomationStatus } from '@repo/api/types/types/dashboard-automations'
import type { DashboardScreen } from '@/types/types/dashboard'

export interface DashboardAutomationItem {
  id: string
  name: string
  description: string
  trigger: string
  status: DashboardAutomationStatus
  waiting?: boolean
  stopped: string
  active: number
  entered: number
  sent: number
  lastRun: string
}

export interface DashboardAutomationsRunningProps {
  automation: DashboardAutomationItem
  wanted: boolean | null
  onChange: (id: string, running: boolean) => unknown
}

export interface DashboardAutomationStarterIds {
  BLANK: 'blank'
  WELCOME: 'welcome'
  RECEIPT: 'receipt'
  WIN_BACK: 'win_back'
  WEEKLY_DIGEST: 'weekly_digest'
  DATE_REMINDER: 'date_reminder'
  BOUNCE_CLEANUP: 'bounce_cleanup'
  FAILED_PAYMENT: 'failed_payment'
  ABANDONED_CHECKOUT: 'abandoned_checkout'
  RENEWAL_REMINDER: 'renewal_reminder'
  CANCELLATION: 'cancellation'
}

export interface DashboardAutomationStarter {
  id: DashboardAutomationStarterId
  label: string
  description: string
  name: string
  draft: DashboardAutomationDraft
}

export interface DashboardAutomationsTabsProps {
  value: DashboardScreen
}
