import type { DOMAIN_SENDING_STATES } from '@/data/constants/Domains'

export type DomainSendingState = (typeof DOMAIN_SENDING_STATES)[keyof typeof DOMAIN_SENDING_STATES]