import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

export interface DesignSystemFiltersChoice {
  value: string
  label: string
  icon?: Icon
}

export interface DesignSystemFiltersRowProps {
  tag: string
  title: string
  description: ReactNode
  children: ReactNode
}
