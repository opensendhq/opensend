import type { TRACKING_GRAINS } from '@/data/constants/Tracking'

export type TrackingGrain = (typeof TRACKING_GRAINS)[keyof typeof TRACKING_GRAINS]