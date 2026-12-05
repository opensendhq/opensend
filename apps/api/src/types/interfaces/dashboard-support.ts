import type { DashboardSupportTopic } from '#api/types/types/dashboard-support'

export interface DashboardSupportTopics {
  QUESTION: 'question'
  BUG: 'bug'
  BILLING: 'billing'
  SALES: 'sales'
  SECURITY: 'security'
  OTHER: 'other'
}

export interface DashboardSupportInput {
  name: string
  email: string
  topic: DashboardSupportTopic
  message: string
  leaveBlank?: string
}

export interface DashboardSupportOptions {
  open: boolean
  email: string | null
  botCheck: string | null
}

export interface DashboardSupportSent {
  sent: boolean
}

export interface DashboardSupportThrottle {
  kind: string
  subject: string
  most: number
}
