import type { ReactNode } from 'react'

export interface PlanUsageItem {
  id: string
  label: string
  used: number
  limit: number
  goesOn?: boolean
  format?: (value: number) => string
}

export interface PlanUsageProps {
  plan: string
  href?: string
  items: PlanUsageItem[]
  visible?: number
  moreLabel?: string
  lessLabel?: string
  caption?: ReactNode
  className?: string
}
