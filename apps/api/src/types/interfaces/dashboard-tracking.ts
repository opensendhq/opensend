import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardDefer } from '#api/types/types/dashboard'

export interface DashboardTrackedKinds {
  OPEN: 'open'
  LINK: 'link'
}

export interface DashboardHtmlTag {
  start: number
  end: number
  name: string
  closing: boolean
  body: string
}

export interface DashboardHtmlAttribute {
  value: string
  from: number
  to: number
}

export interface DashboardTrackedAnchor {
  from: number
  to: number
  url: string
}

export interface DashboardTrackedMark {
  workspaceId: string
  emailId: string
  url: string | null
}

export interface DashboardTrackedDeps {
  store: DashboardStore
  ports: DashboardPorts
  defer: DashboardDefer | undefined
}
