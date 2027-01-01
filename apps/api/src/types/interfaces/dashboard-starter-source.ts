import type { DashboardStarterSourceChild } from '#api/types/types/dashboard-starter-source'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'

export interface DashboardStarterSource {
  html: string
  react: string
  text: string
}

export interface DashboardStarterSourceElement {
  tag: string
  attributes: string[]
  children: DashboardStarterSourceChild[]
}

export interface DashboardStarterSourceStyle {
  name: string
  base: string
  ids: string[]
  style: DashboardDesignStyle
}
