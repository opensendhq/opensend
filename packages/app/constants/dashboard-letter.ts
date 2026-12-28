import type {
  DashboardLetterHoldKinds,
  DashboardLetterLossCopy,
  DashboardLetterLosses,
} from '@/types/interfaces/dashboard-letter'
import type { DashboardLetterHoldKind, DashboardLetterLoss } from '@/types/types/dashboard-letter'
import { DASHBOARD_GATE_UNAUTHORIZED } from '@/constants/dashboard-gate'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_LETTER_HOLDS: DashboardLetterHoldKinds = {
  RIVAL: 'rival',
  CHANGED: 'changed',
  GONE: 'gone',
  SENT: 'sent',
}

export const DASHBOARD_LETTER_LOSSES: DashboardLetterLosses = {
  LEAVE: 'leave',
  DISCARD: 'discard',
  REPLACE: 'replace',
}

export const DASHBOARD_LETTER_REFUSALS: Record<string, DashboardLetterHoldKind> = {
  'errors.dashboard.draftChanged': DASHBOARD_LETTER_HOLDS.CHANGED,
  'errors.dashboard.draftSent': DASHBOARD_LETTER_HOLDS.SENT,
}

export const DASHBOARD_LETTER_UNANSWERED_CODES: string[] = ['INTERNAL_SERVER_ERROR', 'TIMEOUT']

export const DASHBOARD_LETTER_PASSING_CODES: string[] = [
  DASHBOARD_GATE_UNAUTHORIZED,
  'TOO_MANY_REQUESTS',
]

export const DASHBOARD_LETTER_RETRY_MS: number = 15_000

export const DASHBOARD_LETTER_TRIES: number = 4

export const DASHBOARD_LETTER_UNSURE_MAX: number = 10

export const DASHBOARD_LETTER_LEAVE_MS: number = 5_000

export const DASHBOARD_LETTER_LOSS_COPY: Record<DashboardLetterLoss, DashboardLetterLossCopy> = {
  [DASHBOARD_LETTER_LOSSES.LEAVE]: {
    frame: () => m['dashboard.composer.loss.frame'](),
    title: () => m['dashboard.composer.loss.leaveTitle'](),
    description: () => m['dashboard.composer.loss.leaveLine'](),
    action: () => m['dashboard.composer.loss.leave'](),
    cancel: () => m['dashboard.composer.loss.stay'](),
  },
  [DASHBOARD_LETTER_LOSSES.DISCARD]: {
    frame: () => m['dashboard.composer.loss.frame'](),
    title: () => m['dashboard.composer.loss.discardTitle'](),
    description: () => m['dashboard.composer.loss.discardLine'](),
    action: () => m['dashboard.composer.loss.discard'](),
    cancel: () => m['common.actions.cancel'](),
  },
  [DASHBOARD_LETTER_LOSSES.REPLACE]: {
    frame: () => m['dashboard.composer.loss.frame'](),
    title: () => m['dashboard.composer.loss.replaceTitle'](),
    description: () => m['dashboard.composer.loss.replaceLine'](),
    action: () => m['dashboard.composer.loss.replace'](),
    cancel: () => m['common.actions.cancel'](),
  },
}
