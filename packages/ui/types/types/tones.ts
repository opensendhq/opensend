import type { FeatureTones, StickerTilts, ToneTagSizes } from '#ui/types/interfaces/tones'

export type FeatureTone = FeatureTones[keyof FeatureTones]

export type ToneTagSize = ToneTagSizes[keyof ToneTagSizes]

export type StickerTilt = StickerTilts[keyof StickerTilts]
