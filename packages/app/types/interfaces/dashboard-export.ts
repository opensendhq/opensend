import type { ReactNode } from 'react'

export interface DashboardExportWindow {
  limit: number
  offset: number
  cursor?: string
}

export interface DashboardExportPage {
  data: object[]
  total?: number
  hasMore?: boolean
  next?: string | null
}

export interface DashboardExport {
  run: () => void
  busy: boolean
}

export interface DashboardExportMenuProps {
  exporter: DashboardExport
  danger?: ReactNode
  children?: ReactNode
}
