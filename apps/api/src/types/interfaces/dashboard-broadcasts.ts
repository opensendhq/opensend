import type {
  DashboardBroadcastRow,
  DashboardContactRow,
  DashboardEmailRow,
  DashboardOutgoing,
} from '#api/types/interfaces/dashboard'

export interface DashboardBroadcastTurn {
  groups: string[][]
  rest: string[][]
  people: Map<string, DashboardContactRow>
  after: string | null
  more: boolean
  full: boolean
}

export interface DashboardBroadcastCut {
  taken: string[][]
  rest: string[][]
}

export interface DashboardBroadcastShare {
  lanes: number
  characters: number
}

export interface DashboardBroadcastGroup {
  people: string[]
  stored: number
  unfit: number
  refusal: string
  letters: DashboardBroadcastLetter[]
}

export interface DashboardBroadcastWriting {
  groups: DashboardBroadcastGroup[]
  later: string[][]
}

export interface DashboardBroadcastLetter {
  contactId: string
  outgoing: DashboardOutgoing
}

export interface DashboardBroadcastOutcome {
  waiting: string[]
  waitsFor: string
  stands: boolean
  refusal: string
  lost: string[]
  reached: number
  failed: number
  unfit: number
  kept: number
  rows: DashboardEmailRow[]
  unkept?: Map<string, DashboardEmailRow>
}

export interface DashboardBroadcastRound {
  broadcast: DashboardBroadcastRow | null
  more: boolean
  cut?: boolean
}
