import type { PROVIDER_IMPORT_DOMAIN_STATES } from '@/data/constants/Imports'

export type ProviderImportDomainState = (typeof PROVIDER_IMPORT_DOMAIN_STATES)[keyof typeof PROVIDER_IMPORT_DOMAIN_STATES]