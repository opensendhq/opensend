import type { DedicatedIpResource } from '@/ts/sending/DedicatedIpResource'

export type DedicatedIpListResource = {
    object: 'list'
    data: Array<DedicatedIpResource>
}