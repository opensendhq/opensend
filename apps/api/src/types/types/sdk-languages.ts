import type { SdkLanguageIds, SdkShapeKinds } from '#api/types/interfaces/sdk-languages'

export type SdkShapeKind = SdkShapeKinds[keyof SdkShapeKinds]

export type SdkLanguageId = SdkLanguageIds[keyof SdkLanguageIds]

export type SdkLiteral = string | number | boolean | null
