import type { Icon } from '@phosphor-icons/react'
import type { NavigationMenuContentProps } from '@repo/ui/types/types/ui'

export interface DesignSystemLinksNavItem {
  id: string
  title: string
  blurb: string
  icon: Icon
  badge?: string
  disabled?: boolean
}

export interface DesignSystemLinksNavSection {
  id: string
  label: string
  nudge: NavigationMenuContentProps['nudge']
  items: DesignSystemLinksNavItem[]
}

export interface DesignSystemLinksNavLink {
  id: string
  label: string
}
