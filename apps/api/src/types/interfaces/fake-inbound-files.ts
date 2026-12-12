import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardBytes, DashboardImageFetch } from '#api/types/types/dashboard-images'

export interface FakeInboundAnswer {
  status: number
  bytes: DashboardBytes | null
  location: string | null
  stalls: boolean
}

export interface FakeInboundFiles {
  calls: string[]
  answers: Map<string, FakeInboundAnswer>
  hold: (url: string, bytes: DashboardBytes) => void
  refuse: (url: string, status: number) => void
  redirect: (url: string, location: string) => void
  stall: (url: string) => void
  send: DashboardImageFetch
  downloadFile: DashboardPorts['downloadFile']
}
