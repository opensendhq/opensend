import type { StatusKind } from '#ui/types/types/status'
import type { StatusTone } from '#ui/types/types/ui'

export interface StatusState {
  kind: StatusKind
  label: () => string
  tone: StatusTone
  pulse: boolean
}

export interface StatusDotProps {
  status: StatusState
  square?: boolean
  className?: string
}

export interface StatusKinds {
  OPERATIONAL: 'operational'
  MAINTENANCE: 'maintenance'
  SCHEDULED: 'scheduled'
  DEGRADED: 'degraded'
  OUTAGE: 'outage'
  UNKNOWN: 'unknown'
}
