import type {
  DashboardEditorContentModes,
  DashboardEditorFieldKinds,
  DashboardEditorPaletteGroups,
  DashboardEditorSlots,
  DashboardEditorSources,
  DashboardEditorTabs,
} from '@/types/interfaces/dashboard-automation-editor'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DashboardApiAutomation } from '@/types/types/dashboard-api'

export type DashboardEditorTab = DashboardEditorTabs[keyof DashboardEditorTabs]

export type DashboardEditorFieldKind = DashboardEditorFieldKinds[keyof DashboardEditorFieldKinds]

export type DashboardEditorSource = DashboardEditorSources[keyof DashboardEditorSources]

export type DashboardEditorBranchSlot = `branch:${number}`

export type DashboardEditorSlot =
  | DashboardEditorSlots[keyof DashboardEditorSlots]
  | DashboardEditorBranchSlot

export type DashboardEditorPaletteGroup =
  DashboardEditorPaletteGroups[keyof DashboardEditorPaletteGroups]

export type DashboardEditorContentMode =
  DashboardEditorContentModes[keyof DashboardEditorContentModes]

export type DashboardEditorValues = Record<string, unknown>

export type DashboardEditorPath = [slot: DashboardEditorSlot, to: string | null]

export type DashboardEditorOptions = Record<DashboardEditorSource, DesignSystemOption[]>

export type DashboardEditorLineValue = string | number | boolean | null

export type DashboardEditorStore = (automation: DashboardApiAutomation) => void
