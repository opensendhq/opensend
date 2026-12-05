import type { ProviderImportProvider } from '@/ts/imports/ProviderImportProvider'
import type { ProviderImportResourceKind } from '@/ts/imports/ProviderImportResourceKind'

export type ProviderImportCreate = {
    apiKey: string
    provider?: ProviderImportProvider
    resources: Array<ProviderImportResourceKind>
}