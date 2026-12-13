import type {
  DashboardDesignAligns,
  DashboardDesignBlock,
  DashboardDesignCodeLanguages,
  DashboardDesignCodeThemes,
  DashboardDesignDevices,
  DashboardDesignFontFormats,
  DashboardDesignFontStyles,
  DashboardDesignFontWeights,
  DashboardDesignHeadings,
  DashboardDesignKinds,
  DashboardDesignOperationFields,
  DashboardDesignOperationKinds,
  DashboardDesignTargets,
  DashboardDesignValigns,
} from '#api/types/interfaces/dashboard-design'
import type { toPlainText } from '@react-email/render'

export type DashboardDesignKind = DashboardDesignKinds[keyof DashboardDesignKinds]

export type DashboardDesignDevice = DashboardDesignDevices[keyof DashboardDesignDevices]

export type DashboardDesignAlign = DashboardDesignAligns[keyof DashboardDesignAligns]

export type DashboardDesignValign = DashboardDesignValigns[keyof DashboardDesignValigns]

export type DashboardDesignHeading = DashboardDesignHeadings[keyof DashboardDesignHeadings]

export type DashboardDesignTarget = DashboardDesignTargets[keyof DashboardDesignTargets]

export type DashboardDesignCodeLanguage =
  DashboardDesignCodeLanguages[keyof DashboardDesignCodeLanguages]

export type DashboardDesignCodeTheme = DashboardDesignCodeThemes[keyof DashboardDesignCodeThemes]

export type DashboardDesignStyle = Record<string, string | number>

export type DashboardDesignField = keyof Omit<
  DashboardDesignBlock,
  'kind' | 'id' | 'style' | 'align' | 'className' | 'only' | 'phone' | 'dark'
>

export type DashboardDesignFontFormat = DashboardDesignFontFormats[keyof DashboardDesignFontFormats]

export type DashboardDesignFontStyle = DashboardDesignFontStyles[keyof DashboardDesignFontStyles]

export type DashboardDesignFontWeight = DashboardDesignFontWeights[keyof DashboardDesignFontWeights]

export type DashboardDesignFontWeightRange = `${number} ${number}`

export type DashboardDesignOperationKind =
  DashboardDesignOperationKinds[keyof DashboardDesignOperationKinds]

export type DashboardDesignOperationField =
  DashboardDesignOperationFields[keyof DashboardDesignOperationFields]

export type DashboardDesignStyleChanges = Record<string, string | number | null>

export type DashboardDesignTrail = PropertyKey[]

export type DashboardDesignTextOptions = NonNullable<Parameters<typeof toPlainText>[1]>
