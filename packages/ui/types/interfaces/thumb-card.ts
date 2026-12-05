import type { ReactNode } from 'react'

export interface ThumbCardProps {
  title: ReactNode
  caption?: ReactNode
  detail?: ReactNode
  meta?: ReactNode
  selected?: boolean
  href?: string
  onClick?: () => void
  className?: string
  children: ReactNode
}
