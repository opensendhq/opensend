import type { DashboardInboundPart } from '#api/types/interfaces/dashboard-inbound'

export interface DashboardMimeNode {
  parent: DashboardMimeNode | null
  depth: number
  header: boolean
  done: boolean
  digest: boolean
  lines: string[]
  children: DashboardMimeNode[]
  settled: number
}

export interface DashboardMimeBoundary {
  value: Uint8Array
  node: DashboardMimeNode
}

export interface DashboardMimeScan {
  root: DashboardMimeNode
  current: DashboardMimeNode
  boundaries: DashboardMimeBoundary[]
  parts: DashboardInboundPart[]
  headerBytes: number
  nodes: number
  line: Uint8Array
  kept: number
  seen: number
  failed: boolean
  decoder: TextDecoder
  encoder: TextEncoder
}

export interface DashboardMimeField {
  value: string
  params: Record<string, string>
  starred: boolean
}

export interface DashboardMimeHeaderNames {
  TYPE: 'content-type'
  DISPOSITION: 'content-disposition'
  ID: 'content-id'
}
