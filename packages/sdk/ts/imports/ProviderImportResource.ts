import type { ProviderImportProvider } from '@/ts/imports/ProviderImportProvider'
import type { ProviderImportReport } from '@/ts/imports/ProviderImportReport'
import type { ProviderImportResourceKind } from '@/ts/imports/ProviderImportResourceKind'
import type { ProviderImportStatus } from '@/ts/imports/ProviderImportStatus'

export type ProviderImportResource = {
    object: 'provider_import'
    id: string
    provider: ProviderImportProvider
    status: ProviderImportStatus
    resources: Array<ProviderImportResourceKind>
    step: ProviderImportResourceKind | null
    report: ProviderImportReport
    lastError: string | null
    createdAt: string
    startedAt: string | null
    finishedAt: string | null
}