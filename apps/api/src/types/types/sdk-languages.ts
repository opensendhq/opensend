import type {
  SdkGoKinds,
  SdkGoScalars,
  SdkLanguageIds,
  SdkPublishedEntry,
  SdkPublishedIds,
  SdkPublishedTrack,
  SdkShapeKinds,
} from '#api/types/interfaces/sdk-languages'

export type SdkShapeKind = SdkShapeKinds[keyof SdkShapeKinds]

export type SdkGoKind = SdkGoKinds[keyof SdkGoKinds]

export type SdkGoScalar = SdkGoScalars[keyof SdkGoScalars]

export type SdkLanguageId = SdkLanguageIds[keyof SdkLanguageIds]

export type SdkLiteral = string | number | boolean | null

export type SdkPublishedId = SdkPublishedIds[keyof SdkPublishedIds]

export type SdkPublished = Partial<Record<SdkPublishedId, SdkPublishedEntry>>

export type SdkPublishedState = Record<SdkPublishedId, SdkPublishedTrack>
