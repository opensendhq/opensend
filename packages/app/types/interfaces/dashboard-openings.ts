import type { DashboardOpeningAsks } from '@/types/types/dashboard-openings'

export interface DashboardOpeningAt {
  path?: string
}

export interface DashboardOpeningPlace<Page> {
  page: Page
  id: string
}

export interface DashboardOpeningTabs<Asks> {
  asks: Asks
  tabs?: Partial<Record<string, Asks>>
}

export interface DashboardOpening extends DashboardOpeningTabs<DashboardOpeningAsks> {
  path: string
}

export interface DashboardOpeningPage extends Partial<DashboardOpeningTabs<string[]>> {
  path: string
  files: number[]
}

export interface DashboardOpeningPlan {
  api: string
  frame: string
  asks: string[]
  folder: string
  files: string
  pages: DashboardOpeningPage[]
}

export interface DashboardRouteFiles extends DashboardOpeningAt {
  id?: string
  parentId?: string
  module: string
  imports?: string[]
}

export interface DashboardRouteManifest {
  routes: Partial<Record<string, DashboardRouteFiles>>
}

export interface DashboardRoutedWindow extends Window {
  __reactRouterManifest?: DashboardRouteManifest
}
