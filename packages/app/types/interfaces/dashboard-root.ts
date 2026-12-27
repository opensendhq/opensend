import type { ReactNode } from 'react'

export interface DashboardRootLayoutProps {
  children: ReactNode
}

export interface DashboardRootDocumentProps extends DashboardRootLayoutProps {
  opening?: ReactNode
}

export interface DashboardRootErrorProps {
  error: unknown
}
