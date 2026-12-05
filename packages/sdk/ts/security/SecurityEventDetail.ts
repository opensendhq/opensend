export type SecurityEventDetail = {
    byKey?: boolean
    byDirectory?: boolean
    role?: string | null
    previousRole?: string | null
    passkey?: string | null
    device?: string | null
    sessions?: number
    apps?: number
    newDevice?: boolean
    address?: string | null
    domain?: string | null
    required?: boolean
    enabled?: boolean
    connector?: string | null
    access?: string | null
    paused?: boolean
    login?: string | null
}