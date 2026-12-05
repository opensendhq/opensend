import type { SiteStatusPartKind, SiteStatusState } from '@/types/types/site-status'

export interface SiteStatusStates {
  CHECKING: 'checking'
  ANSWERING: 'answering'
  NOT_ANSWERING: 'not-answering'
}

export interface SiteStatusPartKinds {
  LIVE: 'live'
  LOADED: 'loaded'
  WORKSPACE: 'workspace'
}

export interface SiteStatusCheck {
  id: number
  at: number
  ms: number
  ok: boolean
}

export interface SiteStatus {
  state: SiteStatusState
  checks: SiteStatusCheck[]
  last: SiteStatusCheck | null
  checking: boolean
  check: () => void
}

export interface SiteStatusPart {
  id: string
  kind: SiteStatusPartKind
  label: () => string
  line: () => string
}

export interface SiteStatusChecksProps {
  checks: SiteStatusCheck[]
  checking: boolean
}
