import type { DeliverabilityCheckId } from '@/ts/tools/DeliverabilityCheckId'
import type { DeliverabilityCheckStatus } from '@/ts/tools/DeliverabilityCheckStatus'

export type DeliverabilityCheckResource = {
    id: DeliverabilityCheckId
    label: string
    status: DeliverabilityCheckStatus
    verdict: string
    record: string | null
    notes: Array<string>
}