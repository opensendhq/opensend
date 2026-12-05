import type { ListOptions } from '@/ts/core/ListOptions'
import type { ImportHistoryStatus } from '@/ts/imports/ImportHistoryStatus'
import type { ProviderImportProvider } from '@/ts/imports/ProviderImportProvider'

export type ProviderImportListOptions = ListOptions & {
    source?: ProviderImportProvider
    status?: ImportHistoryStatus
    search?: string
}