import type {
  DashboardSetupField,
  DashboardSetupProblems,
  DashboardSetupStep,
  DashboardSetupValues,
} from '@/types/types/dashboard-setup'

export interface DashboardSetupSteps {
  ACCOUNT: 'account'
  SENDING: 'sending'
}

export interface DashboardSetupFields {
  CODE: 'code'
  COMPANY: 'company'
  NAME: 'name'
  EMAIL: 'email'
  PASSWORD: 'password'
}

export interface DashboardSetupInputsProps {
  values: DashboardSetupValues
  problems: DashboardSetupProblems
  autoFocus: boolean
  onChange: (field: DashboardSetupField, value: string) => void
}

export interface DashboardSetupFormState {
  step: DashboardSetupStep
  finish: () => void
  loading: boolean
  unreachable: boolean
  needed: boolean
  values: DashboardSetupValues
  problems: DashboardSetupProblems
  fault: string
  busy: boolean
  change: (field: DashboardSetupField, value: string) => void
  submit: () => void
}
