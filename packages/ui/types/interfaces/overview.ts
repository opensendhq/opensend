import type { ReactNode } from 'react'

export interface PanelProps {
  title: string
  hint: string
  wide?: boolean
  action?: ReactNode
  children: ReactNode
}
