import type { HomepageIcon } from '@/types/types/homepage'
import type { DashboardLimitId } from '@repo/api/types/types/dashboard'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import type { ReactNode } from 'react'

export interface HomepagePricingCardProps {
  name: string
  price: string
  caption: string
  other?: string
  lines: string[]
  tag?: string
  estimate?: string
  estimates?: string[]
  fit?: boolean
  wide?: boolean
  children: ReactNode
}

export interface HomepagePricingHeadProps {
  interval: DashboardBillingInterval
  onIntervalChange: (interval: DashboardBillingInterval) => void
}

export interface HomepagePricingVolumeProps {
  step: number
  summary: string
  summaries: string[]
  onStepChange: (step: number) => void
}

export interface HomepagePricingPlansProps {
  interval: DashboardBillingInterval
  emails: number
}

export interface HomepagePricingLimit {
  id: DashboardLimitId
  label: () => string
}

export interface HomepagePricingIncluded {
  id: string
  feature: string
  icon: HomepageIcon
  term: () => string
  line: () => string
}
