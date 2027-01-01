import type {
  DashboardAskRoles,
  DashboardChangeStates,
  DashboardServiceIds,
  DashboardServiceStates,
  DashboardSuppressionReasons,
  DashboardAuthProviderIds,
  DashboardAuthRefusals,
  DashboardBotCheckOutcomes,
  DashboardSignUps,
  DashboardRpcCodes,
  DashboardAssignableRoles,
  DashboardRefusals,
  DashboardLogOutcomes,
  DashboardCalls,
  DashboardNamespaces,
  DashboardActorKinds,
  DashboardBroadcastPauseReasons,
  DashboardBroadcastStatuses,
  DashboardCollections,
  DashboardContactStatuses,
  DashboardDeliveryStates,
  DashboardDnsTypes,
  DashboardDomainRecordTypes,
  DashboardDomainStatuses,
  DashboardEffects,
  DashboardEmailStatuses,
  DashboardErrorCodes,
  DashboardHttpMethods,
  DashboardIdPrefixes,
  DashboardKeyAccess,
  DashboardModes,
  DashboardSandboxOutcomes,
  DashboardImportResources,
  DashboardImportSourceIds,
  DashboardImportStatuses,
  DashboardMemberRoles,
  DashboardMemberStatuses,
  DashboardMethodKinds,
  DashboardObjects,
  DashboardBillingIntervals,
  DashboardPlanIds,
  DashboardPlanStarts,
  DashboardPlatformLinkStates,
  DashboardPlatformOutcomes,
  DashboardSystemMailCounts,
  DashboardSystemMailOutcomes,
  DashboardRegions,
  DashboardScopes,
  DashboardTemplateLayouts,
  DashboardTemplateStatuses,
  DashboardWebhookEvents,
  DashboardWebhookFormats,
  DashboardWebhookStatuses,
} from '#api/types/interfaces/dashboard-sets'

export type DashboardCollection = DashboardCollections[keyof DashboardCollections]

export type DashboardEmailStatus = DashboardEmailStatuses[keyof DashboardEmailStatuses]

export type DashboardBroadcastStatus = DashboardBroadcastStatuses[keyof DashboardBroadcastStatuses]

export type DashboardBroadcastPauseReason =
  DashboardBroadcastPauseReasons[keyof DashboardBroadcastPauseReasons]

export type DashboardDeliveryState = DashboardDeliveryStates[keyof DashboardDeliveryStates]

export type DashboardContactStatus = DashboardContactStatuses[keyof DashboardContactStatuses]

export type DashboardPlanId = DashboardPlanIds[keyof DashboardPlanIds]

export type DashboardBillingInterval = DashboardBillingIntervals[keyof DashboardBillingIntervals]

export type DashboardPlanStart = DashboardPlanStarts[keyof DashboardPlanStarts]

export type DashboardAskRole = DashboardAskRoles[keyof DashboardAskRoles]

export type DashboardChangeState = DashboardChangeStates[keyof DashboardChangeStates]

export type DashboardServiceId = DashboardServiceIds[keyof DashboardServiceIds]

export type DashboardServiceState = DashboardServiceStates[keyof DashboardServiceStates]

export type DashboardSuppressionReason =
  DashboardSuppressionReasons[keyof DashboardSuppressionReasons]

export type DashboardPlatformLinkState =
  DashboardPlatformLinkStates[keyof DashboardPlatformLinkStates]

export type DashboardPlatformOutcome = DashboardPlatformOutcomes[keyof DashboardPlatformOutcomes]

export type DashboardSystemMailOutcome =
  DashboardSystemMailOutcomes[keyof DashboardSystemMailOutcomes]

export type DashboardSystemMailCount = DashboardSystemMailCounts[keyof DashboardSystemMailCounts]

export type DashboardTemplateStatus = DashboardTemplateStatuses[keyof DashboardTemplateStatuses]

export type DashboardTemplateLayout = DashboardTemplateLayouts[keyof DashboardTemplateLayouts]

export type DashboardDomainStatus = DashboardDomainStatuses[keyof DashboardDomainStatuses]

export type DashboardDomainRecordType = DashboardDomainRecordTypes[keyof DashboardDomainRecordTypes]

export type DashboardDnsType = DashboardDnsTypes[keyof DashboardDnsTypes]

export type DashboardRegion = DashboardRegions[keyof DashboardRegions]

export type DashboardKeyAccessLevel = DashboardKeyAccess[keyof DashboardKeyAccess]

export type DashboardMode = DashboardModes[keyof DashboardModes]

export type DashboardSandboxOutcome = DashboardSandboxOutcomes[keyof DashboardSandboxOutcomes]

export type DashboardImportSourceId = DashboardImportSourceIds[keyof DashboardImportSourceIds]

export type DashboardImportStatus = DashboardImportStatuses[keyof DashboardImportStatuses]

export type DashboardImportResource = DashboardImportResources[keyof DashboardImportResources]

export type DashboardWebhookStatus = DashboardWebhookStatuses[keyof DashboardWebhookStatuses]

export type DashboardWebhookFormat = DashboardWebhookFormats[keyof DashboardWebhookFormats]

export type DashboardWebhookEvent = DashboardWebhookEvents[keyof DashboardWebhookEvents]

export type DashboardMemberRole = DashboardMemberRoles[keyof DashboardMemberRoles]

export type DashboardMemberStatus = DashboardMemberStatuses[keyof DashboardMemberStatuses]

export type DashboardScope = DashboardScopes[keyof DashboardScopes]

export type DashboardEffect = DashboardEffects[keyof DashboardEffects]

export type DashboardMethodKind = DashboardMethodKinds[keyof DashboardMethodKinds]

export type DashboardActorKind = DashboardActorKinds[keyof DashboardActorKinds]

export type DashboardHttpMethod = DashboardHttpMethods[keyof DashboardHttpMethods]

export type DashboardErrorCode = DashboardErrorCodes[keyof DashboardErrorCodes]

export type DashboardObjectName = DashboardObjects[keyof DashboardObjects]

export type DashboardIdPrefix = DashboardIdPrefixes[keyof DashboardIdPrefixes]

export type DashboardNamespace = DashboardNamespaces[keyof DashboardNamespaces]

export type DashboardCall = DashboardCalls[keyof DashboardCalls]

export type DashboardLogOutcome = DashboardLogOutcomes[keyof DashboardLogOutcomes]

export type DashboardRefusal = DashboardRefusals[keyof DashboardRefusals]

export type DashboardAssignableRole = DashboardAssignableRoles[keyof DashboardAssignableRoles]

export type DashboardRpcCode = DashboardRpcCodes[keyof DashboardRpcCodes]

export type DashboardAuthProviderId = DashboardAuthProviderIds[keyof DashboardAuthProviderIds]

export type DashboardAuthRefusal = DashboardAuthRefusals[keyof DashboardAuthRefusals]

export type DashboardBotCheckOutcome = DashboardBotCheckOutcomes[keyof DashboardBotCheckOutcomes]

export type DashboardSignUp = DashboardSignUps[keyof DashboardSignUps]
