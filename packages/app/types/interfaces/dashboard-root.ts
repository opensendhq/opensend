import type { ReactNode } from 'react'

export interface DashboardRootLayoutProps {
  children: ReactNode
  tail?: ReactNode
}

export interface DashboardRootErrorProps {
  error: unknown
}
