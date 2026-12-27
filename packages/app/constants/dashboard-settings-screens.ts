import type { ChunkLoad, LateLoad, LatePart } from '@repo/ui/types/types/lib'
import type { DashboardSettingsTab } from '@/types/types/dashboard'
import { DASHBOARD_SETTINGS_TAB_IDS } from '@/constants/dashboard'
import { lazyChunk } from '@repo/ui/lib/lazy-chunk'

const loads: Record<DashboardSettingsTab, LateLoad> = {
  [DASHBOARD_SETTINGS_TAB_IDS.USAGE]: () =>
    import('@/components/dashboard/dashboard-settings-usage').then((module) => ({
      default: module.DashboardSettingsUsage,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.BILLING]: () =>
    import('@/components/dashboard/dashboard-settings-billing').then((module) => ({
      default: module.DashboardSettingsBilling,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.TEAM]: () =>
    import('@/components/dashboard/dashboard-settings-team').then((module) => ({
      default: module.DashboardSettingsTeam,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.SECURITY]: () =>
    import('@/components/dashboard/dashboard-settings-security').then((module) => ({
      default: module.DashboardSettingsSecurity,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS]: () =>
    import('@/components/dashboard/dashboard-settings-integrations').then((module) => ({
      default: module.DashboardSettingsIntegrations,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE]: () =>
    import('@/components/dashboard/dashboard-settings-unsubscribe').then((module) => ({
      default: module.DashboardSettingsUnsubscribe,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.IMPORT]: () =>
    import('@/components/dashboard/dashboard-settings-import').then((module) => ({
      default: module.DashboardSettingsImport,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS]: () =>
    import('@/components/dashboard/dashboard-settings-documents').then((module) => ({
      default: module.DashboardSettingsDocuments,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.GENERAL]: () =>
    import('@/components/dashboard/dashboard-settings-general').then((module) => ({
      default: module.DashboardSettingsGeneral,
    })),
  [DASHBOARD_SETTINGS_TAB_IDS.SERVER]: () =>
    import('@/components/dashboard/dashboard-settings-server').then((module) => ({
      default: module.DashboardSettingsServer,
    })),
}

export const DASHBOARD_SETTINGS_SCREENS: Record<DashboardSettingsTab, LatePart> = {
  [DASHBOARD_SETTINGS_TAB_IDS.USAGE]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.USAGE]),
  [DASHBOARD_SETTINGS_TAB_IDS.BILLING]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.BILLING]),
  [DASHBOARD_SETTINGS_TAB_IDS.TEAM]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.TEAM]),
  [DASHBOARD_SETTINGS_TAB_IDS.SECURITY]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.SECURITY]),
  [DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS]: lazyChunk(
    loads[DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS],
  ),
  [DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE]: lazyChunk(
    loads[DASHBOARD_SETTINGS_TAB_IDS.UNSUBSCRIBE_PAGE],
  ),
  [DASHBOARD_SETTINGS_TAB_IDS.IMPORT]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.IMPORT]),
  [DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.DOCUMENTS]),
  [DASHBOARD_SETTINGS_TAB_IDS.GENERAL]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.GENERAL]),
  [DASHBOARD_SETTINGS_TAB_IDS.SERVER]: lazyChunk(loads[DASHBOARD_SETTINGS_TAB_IDS.SERVER]),
}

export const DASHBOARD_SETTINGS_WARM_LOADS: ChunkLoad[] = Object.values(loads)
