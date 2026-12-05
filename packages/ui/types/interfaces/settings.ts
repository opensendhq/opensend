import type { DocsPointer } from '#ui/types/interfaces/ui'
import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'

export interface SettingsSectionProps {
  title?: string
  description?: string
  docs?: DocsPointer
  children: ReactNode
  className?: string
  action?: ReactNode
  footer?: ReactNode
}

export interface SettingsRowProps {
  label: ReactNode
  icon?: Icon
  value?: ReactNode
  docs?: DocsPointer
  required?: boolean
  hint?: ReactNode
  badge?: ReactNode
  action?: ReactNode
  children?: ReactNode
  className?: string
  childrenClassName?: string
  rowMenu?: boolean
}

export interface DocsLinkProps extends DocsPointer {
  className?: string
  to?: string
}
