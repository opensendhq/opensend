import type { AddOnEligibility } from '@/ts/billing/AddOnEligibility'
import type { AddOnId } from '@/ts/billing/AddOnId'
import type { DedicatedIpResource } from '@/ts/sending/DedicatedIpResource'
import type { SendingPoolStatus } from '@/ts/sending/SendingPoolStatus'

export type AddOnResource = {
    object: 'add_on'
    addOn: AddOnId
    available: boolean
    status: SendingPoolStatus | null
    priceCents: number
    endsAt: string | null
    eligibility: AddOnEligibility
    ips: Array<DedicatedIpResource>
}