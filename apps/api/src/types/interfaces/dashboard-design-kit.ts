import type { DashboardDesignBlockDraft } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignCodeTheme,
  DashboardDesignDevice,
  DashboardDesignKind,
  DashboardDesignStyle,
  DashboardDesignTrail,
} from '#api/types/types/dashboard-design'
import type { DashboardDesignTextOptions } from '#api/types/types/dashboard-design'
import type { ComponentType, createElement, CSSProperties, ReactElement } from 'react'

export interface DashboardDesignCodeThemeLook {
  base: CSSProperties
}

export interface DashboardDesignFrame {
  Html: ComponentType<Record<string, unknown>>
  Head: ComponentType<Record<string, unknown>>
  Body: ComponentType<Record<string, unknown>>
  Preview: ComponentType<Record<string, unknown>>
  Section: ComponentType<Record<string, unknown>>
}

export interface DashboardDesignKit {
  createElement: typeof createElement
  render: (element: ReactElement) => Promise<string>
  text: (html: string, options?: DashboardDesignTextOptions) => string
  frame: DashboardDesignFrame
  components: Record<DashboardDesignKind, ComponentType<Record<string, unknown>> | null>
  themes: Record<DashboardDesignCodeTheme, DashboardDesignCodeThemeLook> | null
}

export interface DashboardDesignTextSelector {
  selector: string
  format?: string
  options?: Record<string, unknown>
}

export interface DashboardDesignUsed {
  code: boolean
  markdown: boolean
}

export interface DashboardDesignWalk {
  nodes: number
  ids: Set<string>
}

export interface DashboardDesignScope {
  kit: DashboardDesignKit
  marks: boolean
  plain?: boolean
}

export interface DashboardDesignPlace {
  siblings: DashboardDesignBlockDraft[]
  index: number
  block: DashboardDesignBlockDraft
  trail: DashboardDesignTrail
}

export interface DashboardDesignRoom {
  blocks: DashboardDesignBlockDraft[]
  trail: DashboardDesignTrail
}

export interface DashboardDesignShift {
  from: DashboardDesignTrail
  to: DashboardDesignTrail
  deep: boolean
}

export interface DashboardDesignRuled {
  only?: DashboardDesignDevice
  stack?: boolean
  phone?: DashboardDesignStyle
  dark?: DashboardDesignStyle
}

export interface DashboardDesignRules {
  base: string[]
  phone: string[]
  dark: string[]
}
