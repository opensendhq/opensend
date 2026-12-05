import type { Icon } from '@phosphor-icons/react'

export interface DesignSystemRowMenusKey {
  id: string
  name: string
  token: string
  created: string
  paused: boolean
}

export interface DesignSystemRowMenusKeyActionsProps {
  apiKey: DesignSystemRowMenusKey
  always: boolean
  onToggle: (id: string) => void
  onRevoke: (id: string) => void
}

export interface DesignSystemRowMenusTemplate {
  id: string
  name: string
  detail: string
  icon: Icon
}

export interface DesignSystemRowMenusTemplateTileProps {
  template: DesignSystemRowMenusTemplate
}

export interface DesignSystemRowMenusChoice {
  value: string
  label: string
}
