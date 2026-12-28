import type {
  DashboardComingFile,
  DashboardComposerStart,
  DashboardLetter,
  DashboardPickedFile,
} from '@/types/interfaces/dashboard-composer'
import type {
  DashboardApiDraft,
  DashboardApiDraftChange,
  DashboardApiDraftSending,
  DashboardApiDraftStart,
  DashboardApiLetterSent,
} from '@/types/types/dashboard-api'
import type {
  DashboardLetterFile,
  DashboardLetterHoldKind,
  DashboardLetterLoss,
} from '@/types/types/dashboard-letter'
import type { DashboardAnswerPeople } from '@repo/api/types/interfaces/dashboard-inboxes'
import type { DashboardDraftKind } from '@repo/api/types/types/dashboard-inboxes'
import type { SaveIndicatorState } from '@repo/ui/types/types/save-indicator'

export interface DashboardLetterHoldKinds {
  RIVAL: 'rival'
  CHANGED: 'changed'
  GONE: 'gone'
  SENT: 'sent'
}

export interface DashboardLetterLosses {
  LEAVE: 'leave'
  DISCARD: 'discard'
  REPLACE: 'replace'
}

export interface DashboardLetterLossCopy {
  frame: () => string
  title: () => string
  description: () => string
  action: () => string
  cancel: () => string
}

export interface DashboardLetterHold {
  kind: DashboardLetterHoldKind
  draft: DashboardApiDraft | null
}

export interface DashboardLetterView {
  kind: DashboardDraftKind
  letter: DashboardLetter
  draft: DashboardApiDraft | null
  coming: DashboardComingFile[]
  hold: DashboardLetterHold | null
  failure: unknown
  unsaved: boolean
  state: SaveIndicatorState
  busy: boolean
  sending: boolean
}

export interface DashboardLetterCalls {
  create: (start: DashboardApiDraftStart) => Promise<DashboardApiDraft>
  update: (change: DashboardApiDraftChange) => Promise<DashboardApiDraft>
  read: (id: string) => Promise<DashboardApiDraft>
  send: (letter: DashboardApiDraftSending) => Promise<Pick<DashboardApiLetterSent, 'to'>>
}

export interface DashboardLetterNews {
  begun: (draft: DashboardApiDraft) => void
  kept: (draft: DashboardApiDraft) => void
  failed: (title: string, error: unknown) => void
  filesLost: (files: readonly DashboardPickedFile[]) => void
  filesLeft: (names: readonly string[]) => void
  filesUnread: (names: readonly string[]) => void
  changed: () => void
  alone: () => void
}

export interface DashboardLetterKeeperOptions {
  inboxId: string
  start: DashboardComposerStart
  calls: DashboardLetterCalls
  news: DashboardLetterNews
  pauseMs: number
  retryMs: number
}

export interface DashboardLetterReading {
  files: DashboardComingFile[]
  contents: DashboardLetterFile[]
}

export interface DashboardLetterBeginning extends DashboardLetterReading {
  key: string
  letter: DashboardLetter
  tried: boolean
}

export interface DashboardLetterKeeper {
  subscribe: (listener: () => void) => () => void
  view: () => DashboardLetterView
  change: (change: Partial<DashboardLetter>) => void
  join: (people: DashboardAnswerPeople) => void
  attach: (files: readonly DashboardPickedFile[]) => void
  detach: (fileIds: readonly string[]) => Promise<void>
  drop: (key: string) => Promise<void>
  save: () => Promise<void>
  rest: (rests: boolean) => Promise<void>
  settle: () => Promise<boolean>
  send: () => Promise<string[] | null>
  seen: (draft: DashboardApiDraft) => void
  vanished: (id: string) => void
  keepMine: () => Promise<void>
  takeTheirs: () => void
  close: () => void
}

export interface DashboardLetterLossDialogProps {
  loss: DashboardLetterLoss | null
  onAnswer: (goes: boolean) => void
}

export interface DashboardLetterQuestion {
  loss: DashboardLetterLoss
  answer: (goes: boolean) => void
}
