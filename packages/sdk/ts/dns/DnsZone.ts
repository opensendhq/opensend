export type DnsZone = {
    id: string
    name: string
    accountId: string | null
    active: boolean
    status: string
    type: string
    nameServers: Array<string>
    covers: boolean
}