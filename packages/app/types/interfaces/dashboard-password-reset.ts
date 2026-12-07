import type { DashboardPasswordResetStage } from '@/types/types/dashboard-password-reset'

export interface DashboardPasswordResetStages {
  ASK: 'ask'
  ASKED: 'asked'
  CHOOSE: 'choose'
  DONE: 'done'
  GONE: 'gone'
}

export interface DashboardPasswordResetState {
  stage: DashboardPasswordResetStage
  loading: boolean
  email: string
  password: string
  problem: string
  busy: boolean
  setEmail: (email: string) => void
  setPassword: (password: string) => void
  ask: () => void
  choose: () => void
}
