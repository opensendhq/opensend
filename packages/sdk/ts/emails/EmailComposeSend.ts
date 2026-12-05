import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type EmailComposeSend = {
    scheduledAt?: string | null
    tracking?: TrackingRequest
    signature?: boolean
    translate?: { to: string } | null
    fromOptions?: Array<string>
    encrypt?: boolean
}