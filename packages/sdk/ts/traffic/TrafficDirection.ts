import type { TRAFFIC_DIRECTIONS } from '@/data/constants/Traffic'

export type TrafficDirection = (typeof TRAFFIC_DIRECTIONS)[keyof typeof TRAFFIC_DIRECTIONS]