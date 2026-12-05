import type { TRAFFIC_OUTCOMES } from '@/data/constants/Traffic'

export type TrafficOutcome = (typeof TRAFFIC_OUTCOMES)[keyof typeof TRAFFIC_OUTCOMES]