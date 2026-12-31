import type { DashboardWorkspaceStep } from '@/types/types/dashboard-workspace'
import type { DashboardApiWorkspace } from '@/types/types/dashboard-api'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '@repo/api/types/types/dashboard-sets'

export interface DashboardWorkspaceSteps {
  NAME: 'name'
  PICTURE: 'picture'
  PLAN: 'plan'
}

export interface DashboardWorkspaceStepCopy {
  title: () => string
  description: () => string
}

export interface DashboardWorkspaceDraft {
  name: string
  image?: string
  planId?: DashboardPlanId
  interval?: DashboardBillingInterval
}

export interface UseDashboardWorkspaceStepsOptions {
  initialName?: string
  steps?: DashboardWorkspaceStep[]
  onDone: (draft: DashboardWorkspaceDraft) => Promise<void>
}

export interface DashboardWorkspaceStepsState {
  step: DashboardWorkspaceStep
  at: number
  of: number
  last: boolean
  name: string
  picture: string | null
  planId: DashboardPlanId | null
  interval: DashboardBillingInterval
  busy: boolean
  ready: boolean
  setName: (name: string) => void
  setPicture: (file: File | null) => void
  setPlan: (planId: DashboardPlanId) => void
  setInterval: (interval: DashboardBillingInterval) => void
  back: () => void
  submit: () => void
  reset: () => void
}

export interface DashboardWorkspaceStepsProps {
  state: DashboardWorkspaceStepsState
  seed: string
  autoFocus?: boolean
}

export interface DashboardWorkspaceCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardWelcomeProps {
  workspace: DashboardApiWorkspace
}

export interface DashboardWelcomeStepsProps {
  workspace: DashboardApiWorkspace
}

export interface DashboardPlanBadgeProps {
  plan: DashboardApiWorkspace['plan']
}

export interface DashboardPlanGateProps {
  workspace: DashboardApiWorkspace
}

export interface DashboardPlanGateWords {
  title: string
  description: string
}

export interface DashboardPlanGateHoldProps {
  workspace: DashboardApiWorkspace
}

export interface DashboardArrivingWorkspace {
  waiting: boolean
  dismiss: () => void
}

export interface DashboardLeftWorkspace {
  id: string
  until: number
}

export interface DashboardWorkspaceArrivingProps {
  current: string
  onLeave: () => void
}

export interface DashboardWorkspacePlanProps {
  planId: DashboardPlanId | null
  interval: DashboardBillingInterval
  disabled?: boolean
  onPlan: (planId: DashboardPlanId) => void
  onInterval: (interval: DashboardBillingInterval) => void
}

export interface DashboardPictureRowProps {
  label: string
  hint: string
  seed: string
  name: string
  src: string | null
  square?: boolean
  busy: boolean
  disabled?: boolean
  onPicked: (file: File) => void
  onRemove: () => void
}
