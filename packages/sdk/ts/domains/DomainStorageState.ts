import type { DOMAIN_STORAGE_STATES } from '@/data/constants/Domains'

export type DomainStorageState = (typeof DOMAIN_STORAGE_STATES)[keyof typeof DOMAIN_STORAGE_STATES]