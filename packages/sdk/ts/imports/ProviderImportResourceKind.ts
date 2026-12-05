import type { PROVIDER_IMPORT_RESOURCES } from '@/data/constants/Imports'

export type ProviderImportResourceKind = (typeof PROVIDER_IMPORT_RESOURCES)[keyof typeof PROVIDER_IMPORT_RESOURCES]