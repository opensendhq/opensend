import type { DOMAIN_TRACKING_STATES } from '@/data/constants/Domains'

export type DomainTrackingState = (typeof DOMAIN_TRACKING_STATES)[keyof typeof DOMAIN_TRACKING_STATES]