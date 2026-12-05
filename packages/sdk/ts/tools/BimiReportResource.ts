import type { BimiStatus } from '@/ts/tools/BimiStatus'

export type BimiReportResource = {
    object: 'bimi_report'
    domain: string
    record: string | null
    version: string | null
    logoUrl: string | null
    authorityUrl: string | null
    logoSvg: string | null
    logoReachable: boolean
    dmarcPolicy: string | null
    dmarcEnforced: boolean
    status: BimiStatus
    issues: Array<string>
}