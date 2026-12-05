import type { Icon } from '@phosphor-icons/react'

export interface DesignSystemListsTile {
  id: string
  name: string
  detail: string
}

export interface DesignSystemListsNavItem {
  id: string
  icon: Icon
  title: string
  blurb: string
  badge?: string
}

export interface DesignSystemListsEvent {
  id: string
  kind: string
  recipient: string
}
