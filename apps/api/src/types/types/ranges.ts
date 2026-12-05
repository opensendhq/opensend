import type { BUCKET_GRAIN_VALUES, RANGE_KEYS } from '#api/constants/ranges'
import type { TimeRanges } from '#api/types/interfaces/ranges'

export type BucketGrainValue = (typeof BUCKET_GRAIN_VALUES)[keyof typeof BUCKET_GRAIN_VALUES]

export type RangeKeyValue = (typeof RANGE_KEYS)[keyof typeof RANGE_KEYS]

export type TimeRange = TimeRanges[keyof TimeRanges]

export type TimePreset = Exclude<TimeRange, TimeRanges['CUSTOM']>
