import type {
  SdkGoKinds,
  SdkGoScalars,
  SdkLanguageIds,
  SdkShapeKinds,
} from '#api/types/interfaces/sdk-languages'

export type SdkShapeKind = SdkShapeKinds[keyof SdkShapeKinds]

export type SdkGoKind = SdkGoKinds[keyof SdkGoKinds]

export type SdkGoScalar = SdkGoScalars[keyof SdkGoScalars]

export type SdkLanguageId = SdkLanguageIds[keyof SdkLanguageIds]

export type SdkLiteral = string | number | boolean | null
