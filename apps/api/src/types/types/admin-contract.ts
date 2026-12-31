import type {
  AdminChangeKinds,
  AdminChoices,
  AdminEmailOrigins,
  AdminErrorCodes,
  AdminSignInMethods,
  AdminSystemMailHappenings,
  AdminSystemMailStatuses,
  AdminUsageStates,
  AdminVisitKinds,
} from '#api/types/interfaces/admin-contract'

export type AdminErrorCode = AdminErrorCodes[keyof AdminErrorCodes]

export type AdminChoice = AdminChoices[keyof AdminChoices]

export type AdminSignInMethod = AdminSignInMethods[keyof AdminSignInMethods]

export type AdminVisitKind = AdminVisitKinds[keyof AdminVisitKinds]

export type AdminUsageState = AdminUsageStates[keyof AdminUsageStates]

export type AdminEmailOrigin = AdminEmailOrigins[keyof AdminEmailOrigins]

export type AdminChangeKind = AdminChangeKinds[keyof AdminChangeKinds]

export type AdminChangeValue = string | boolean

export type AdminSystemMailStatus = AdminSystemMailStatuses[keyof AdminSystemMailStatuses]

export type AdminSystemMailHappening =
  AdminSystemMailHappenings[keyof AdminSystemMailHappenings]
