import type {
  DashboardStarterActionPart,
  DashboardStarterAudiences,
  DashboardStarterCalloutPart,
  DashboardStarterCategories,
  DashboardStarterCodePart,
  DashboardStarterDatePart,
  DashboardStarterDetailsPart,
  DashboardStarterDividerPart,
  DashboardStarterImagePart,
  DashboardStarterItemsPart,
  DashboardStarterLayouts,
  DashboardStarterLineItemsPart,
  DashboardStarterLinkPart,
  DashboardStarterNotePart,
  DashboardStarterPanels,
  DashboardStarterQuotePart,
  DashboardStarterSignOffPart,
  DashboardStarterStatusPart,
  DashboardStarterStyles,
  DashboardStarterTextPart,
  DashboardStarterTones,
  DashboardStarterVariableKinds,
} from '#api/types/interfaces/dashboard-starters'

export type DashboardStarterCategory = DashboardStarterCategories[keyof DashboardStarterCategories]

export type DashboardStarterStyle = DashboardStarterStyles[keyof DashboardStarterStyles]

export type DashboardStarterLayout = DashboardStarterLayouts[keyof DashboardStarterLayouts]

export type DashboardStarterAudience = DashboardStarterAudiences[keyof DashboardStarterAudiences]

export type DashboardStarterPanel = DashboardStarterPanels[keyof DashboardStarterPanels]

export type DashboardStarterTone = DashboardStarterTones[keyof DashboardStarterTones]

export type DashboardStarterVariableKind =
  DashboardStarterVariableKinds[keyof DashboardStarterVariableKinds]

export type DashboardStarterPart =
  | DashboardStarterTextPart
  | DashboardStarterDetailsPart
  | DashboardStarterActionPart
  | DashboardStarterCodePart
  | DashboardStarterItemsPart
  | DashboardStarterLineItemsPart
  | DashboardStarterQuotePart
  | DashboardStarterImagePart
  | DashboardStarterDividerPart
  | DashboardStarterNotePart
  | DashboardStarterSignOffPart
  | DashboardStarterDatePart
  | DashboardStarterStatusPart
  | DashboardStarterLinkPart
  | DashboardStarterCalloutPart
