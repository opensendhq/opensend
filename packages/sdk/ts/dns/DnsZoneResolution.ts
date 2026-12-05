import type { DnsZoneCandidate } from '@/ts/dns/DnsZoneCandidate'
import type { DnsZoneObstacle } from '@/ts/dns/DnsZoneObstacle'
import type { DnsZoneResolutionKind } from '@/ts/dns/DnsZoneResolutionKind'

export type DnsZoneResolution = {
    kind: DnsZoneResolutionKind
    checkedAt: string
    cached: boolean
    candidate: DnsZoneCandidate | null
    candidates: Array<DnsZoneCandidate>
    reason: string | null
    connected: number | null
    host: string | null
    blocked: Array<DnsZoneObstacle>
}