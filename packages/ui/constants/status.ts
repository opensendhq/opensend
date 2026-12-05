import type { StatusState, StatusKinds } from '#ui/types/interfaces/status'
import type { StatusKind } from '#ui/types/types/status'
import type { StatusTone } from '#ui/types/types/ui'
import { STATUS_TONES } from '#ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'

export const STATUS_KINDS: StatusKinds = {
  OPERATIONAL: 'operational',
  MAINTENANCE: 'maintenance',
  SCHEDULED: 'scheduled',
  DEGRADED: 'degraded',
  OUTAGE: 'outage',
  UNKNOWN: 'unknown',
}

export const STATUS_TONE_DOTS: Record<StatusTone, string> = {
  [STATUS_TONES.GOOD]: 'bg-emerald-500',
  [STATUS_TONES.WARN]: 'bg-amber-500',
  [STATUS_TONES.BAD]: 'bg-rose-500',
  [STATUS_TONES.MUTED]: 'bg-muted-foreground',
}

export const STATUS_STATES: Record<StatusKind, StatusState> = {
  [STATUS_KINDS.OPERATIONAL]: {
    kind: STATUS_KINDS.OPERATIONAL,
    label: () => m['chrome.status.normal'](),
    tone: STATUS_TONES.GOOD,
    pulse: true,
  },
  [STATUS_KINDS.MAINTENANCE]: {
    kind: STATUS_KINDS.MAINTENANCE,
    label: () => m['chrome.status.maintenance'](),
    tone: STATUS_TONES.WARN,
    pulse: true,
  },
  [STATUS_KINDS.SCHEDULED]: {
    kind: STATUS_KINDS.SCHEDULED,
    label: () => m['chrome.status.scheduled'](),
    tone: STATUS_TONES.WARN,
    pulse: false,
  },
  [STATUS_KINDS.DEGRADED]: {
    kind: STATUS_KINDS.DEGRADED,
    label: () => m['chrome.status.degraded'](),
    tone: STATUS_TONES.WARN,
    pulse: true,
  },
  [STATUS_KINDS.OUTAGE]: {
    kind: STATUS_KINDS.OUTAGE,
    label: () => m['chrome.status.outage'](),
    tone: STATUS_TONES.BAD,
    pulse: true,
  },
  [STATUS_KINDS.UNKNOWN]: {
    kind: STATUS_KINDS.UNKNOWN,
    label: () => m['chrome.status.unavailable'](),
    tone: STATUS_TONES.MUTED,
    pulse: false,
  },
}

export const STATUS_PILL_CLASS: string =
  'bg-background/70 text-muted-foreground hover:text-foreground hover:border-foreground/20 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11.5px] backdrop-blur-sm transition-hover'
