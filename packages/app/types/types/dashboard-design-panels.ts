import type {
  DashboardDesignBorderStyles,
  DashboardDesignBoxProperties,
  DashboardDesignDropPositions,
  DashboardDesignFieldControls,
  DashboardDesignInspectorSections,
  DashboardDesignRailTabs,
  DashboardDesignTextAligns,
  DashboardDesignTextDecorations,
  DashboardDesignTextTransforms,
  DashboardDesignVisibilities,
} from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'

export type DashboardDesignRailTab = DashboardDesignRailTabs[keyof DashboardDesignRailTabs]

export type DashboardDesignDropPosition =
  DashboardDesignDropPositions[keyof DashboardDesignDropPositions]

export type DashboardDesignInspectorSection =
  DashboardDesignInspectorSections[keyof DashboardDesignInspectorSections]

export type DashboardDesignBoxProperty =
  DashboardDesignBoxProperties[keyof DashboardDesignBoxProperties]

export type DashboardDesignBorderStyle =
  DashboardDesignBorderStyles[keyof DashboardDesignBorderStyles]

export type DashboardDesignTextAlign = DashboardDesignTextAligns[keyof DashboardDesignTextAligns]

export type DashboardDesignTextDecoration =
  DashboardDesignTextDecorations[keyof DashboardDesignTextDecorations]

export type DashboardDesignTextTransform =
  DashboardDesignTextTransforms[keyof DashboardDesignTextTransforms]

export type DashboardDesignFieldControl =
  DashboardDesignFieldControls[keyof DashboardDesignFieldControls]

export type DashboardDesignFieldName = keyof Omit<
  DashboardDesignBlock,
  'kind' | 'id' | 'style' | 'children' | 'text'
>

export type DashboardDesignFieldValue = string | number | boolean | undefined

export type DashboardDesignStylePatch = Record<string, string | number | undefined>

export type DashboardDesignVisibility = DashboardDesignVisibilities[keyof DashboardDesignVisibilities]
