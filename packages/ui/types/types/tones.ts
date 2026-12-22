import type {
  FeatureTones,
  StepListSizes,
  StickerSizes,
  StickerTilts,
  ToneTagSizes,
} from '#ui/types/interfaces/tones'

export type FeatureTone = FeatureTones[keyof FeatureTones]

export type ToneTagSize = ToneTagSizes[keyof ToneTagSizes]

export type StickerSize = StickerSizes[keyof StickerSizes]

export type StickerTilt = StickerTilts[keyof StickerTilts]

export type StepListSize = StepListSizes[keyof StepListSizes]
