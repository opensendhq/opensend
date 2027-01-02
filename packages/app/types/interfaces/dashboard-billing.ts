import type {
  DashboardApiInvoice,
  DashboardApiPlan,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '@repo/api/types/types/dashboard-sets'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export interface DashboardPlanChoice {
  planId: DashboardPlanId
  interval: DashboardBillingInterval
}

export interface DashboardPlanCard {
  id: DashboardPlanId
  name: string
  price: string
  caption: string
  other: string | undefined
  lines: string[]
  badge: string | null
  action: string
  primary: boolean
  choice: DashboardPlanChoice | null
}

export interface DashboardPlanChoiceState {
  choice: DashboardPlanChoice | null
  interval: DashboardBillingInterval
  onInterval: (interval: DashboardBillingInterval) => void
  onChoose: (choice: DashboardPlanChoice) => void
  onClose: () => void
  onDone: () => void
}

export interface DashboardPlanSwitchDone {
  title: string
  description: string
}

export interface DashboardPlanSwitchView {
  lines: string[]
  amounts: PropertyListItem[]
  action: string
  dismiss: string
  done: DashboardPlanSwitchDone
}

export interface DashboardPlanSwitchProps {
  workspace: DashboardApiWorkspace
  choice: DashboardPlanChoice | null
  onClose: () => void
  onDone: () => void
}

export interface DashboardBillingPlans {
  connected: boolean
  data: DashboardApiPlan[]
}

export interface DashboardBillingInvoices {
  data: DashboardApiInvoice[]
}

export interface DashboardBillingFacts {
  workspace: DashboardApiWorkspace | undefined
  plans: DashboardBillingPlans | undefined
  invoices: DashboardBillingInvoices | undefined
  failed: boolean
  bought: boolean
}

export interface DashboardBillingView {
  connected: boolean | null
  pays: boolean
  arriving: boolean
  changes: boolean
  managed: boolean
  offers: boolean
  lists: boolean
  retry: boolean
  line: string
  card: string | undefined
}

export interface DashboardBillingState {
  workspace: DashboardApiWorkspace | undefined
  plans: DashboardApiPlan[]
  retryPlans: () => void
  invoices: DashboardApiInvoice[] | undefined
  invoicesPending: boolean
  invoicesFailed: boolean
  retryInvoices: () => void
  view: DashboardBillingView
  settle: () => void
}

export interface DashboardSettingsBillingPartProps {
  billing: DashboardBillingState
}

export interface DashboardBillingPlanProps {
  workspace: DashboardApiWorkspace | undefined
  view: DashboardBillingView
  onChoose: (choice: DashboardPlanChoice) => void
  onRetry: () => void
}

export interface DashboardPlanPriceProps {
  plan: DashboardApiPlan
  interval: DashboardBillingInterval
}

export interface DashboardBillingOffersProps {
  workspace: DashboardApiWorkspace
  plans: DashboardApiPlan[]
  interval: DashboardBillingInterval
  busy: boolean
  onInterval: (interval: DashboardBillingInterval) => void
  onChoose: (choice: DashboardPlanChoice) => void
}
