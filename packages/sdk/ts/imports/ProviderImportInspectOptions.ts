import type { RequestScope } from '@/ts/core/RequestScope'
import type { ProviderImportProvider } from '@/ts/imports/ProviderImportProvider'

export type ProviderImportInspectOptions = RequestScope & {
    provider?: ProviderImportProvider
}