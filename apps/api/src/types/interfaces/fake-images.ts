import type { DashboardPorts } from '#api/types/interfaces/dashboard'

export interface FakeImages {
  calls: string[]
  faults: Map<string, string>
  download: DashboardPorts['download']
}
