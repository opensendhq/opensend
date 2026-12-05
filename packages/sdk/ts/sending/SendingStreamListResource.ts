import type { SendingStreamResource } from '@/ts/sending/SendingStreamResource'

export type SendingStreamListResource = {
    object: 'list'
    data: Array<SendingStreamResource>
}