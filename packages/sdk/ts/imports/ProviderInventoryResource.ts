import type { ProviderImportCount } from '@/ts/imports/ProviderImportCount'
import type { ProviderImportProvider } from '@/ts/imports/ProviderImportProvider'
import type { ProviderImportResourceKind } from '@/ts/imports/ProviderImportResourceKind'

export type ProviderInventoryResource = {
    object: 'provider_inventory'
    provider: ProviderImportProvider
    resources: Array<ProviderImportResourceKind>
    counts: Record<ProviderImportResourceKind, ProviderImportCount>
}