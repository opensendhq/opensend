import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type EmailCompositionSend = {
    to?: Array<string>
    cc?: Array<string>
    bcc?: Array<string>
    scheduledAt?: string | null
    tracking?: TrackingRequest
    signature?: boolean
    translate?: { to: string } | null
    from?: string
    encrypt?: boolean
}