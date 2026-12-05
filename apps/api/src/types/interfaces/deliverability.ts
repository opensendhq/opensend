export interface DeliverabilityDnsResponse {
  Status?: number
  Answer?: { data?: string; type?: number }[]
}
