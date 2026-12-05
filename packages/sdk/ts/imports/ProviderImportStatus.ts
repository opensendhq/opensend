import type { PROVIDER_IMPORT_STATUSES } from '@/data/constants/Imports'

export type ProviderImportStatus = (typeof PROVIDER_IMPORT_STATUSES)[keyof typeof PROVIDER_IMPORT_STATUSES]