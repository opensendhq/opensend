export type DnsRecordConflict = {
    kind: string
    purpose: string | null
    name: string
    existing: string | null
    detail: string
}