import type { AddressStorageUsage } from '@/ts/domains/AddressStorageUsage'
import type { AddressUsageCounts } from '@/ts/domains/AddressUsageCounts'

export type AddressLimitsUsage = {
    hour: AddressUsageCounts
    day: AddressUsageCounts
    month: AddressUsageCounts
    storage: AddressStorageUsage
}