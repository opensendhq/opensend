import type { TRAFFIC_REASONS } from '@/data/constants/Traffic'

export type TrafficReason = (typeof TRAFFIC_REASONS)[keyof typeof TRAFFIC_REASONS]