import type { ProviderImportDomainState } from '@/ts/imports/ProviderImportDomainState'

export type ProviderImportReport = {
    suppressions: { added: number, skipped: number }
    audiences: { created: number, reused: number, skipped: Array<string> }
    contacts: { added: number, created: number, unsubscribed: number }
    templates: { created: number, skipped: Array<{ name: string, reason: string }>, warnings: Array<string> }
    webhooks: { created: number, skipped: Array<{ name: string, reason: string }>, droppedEvents: Array<string> }
    domains: Array<{ name: string, state: ProviderImportDomainState, records: Array<{ type: string, name: string, value: string }> }>
    apiKeys: Array<{ name: string, createdAt: string | null, lastUsedAt: string | null }>
}