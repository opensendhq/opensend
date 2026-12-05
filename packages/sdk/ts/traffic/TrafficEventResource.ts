import type { TrafficDirection } from '@/ts/traffic/TrafficDirection'
import type { TrafficOutcome } from '@/ts/traffic/TrafficOutcome'
import type { TrafficReason } from '@/ts/traffic/TrafficReason'
import type { TrafficVerdicts } from '@/ts/traffic/TrafficVerdicts'

export type TrafficEventResource = {
    object: 'traffic_event'
    id: string
    direction: TrafficDirection
    outcome: TrafficOutcome
    reason: TrafficReason | null
    category: string | null
    status: string | null
    detail: string | null
    sender: string | null
    recipient: string
    address: string
    addressId: string | null
    domain: string
    domainId: string | null
    emailId: string | null
    threadId: string | null
    messageId: string | null
    providerMessageId: string | null
    sendingIp: string | null
    remoteMta: string | null
    reportingMta: string | null
    processingMs: number | null
    verdicts: TrafficVerdicts | null
    size: number | null
    createdAt: string
}