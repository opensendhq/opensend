import type {
  DashboardThreadActs,
  DashboardThreadMenus,
  DashboardThreadNeeds,
  DashboardThreadParams,
} from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadAct, DashboardThreadEdit } from '@/types/types/dashboard-threads'
import { DASHBOARD_INBOX_MOVES } from '@repo/api/constants/dashboard-inboxes'

export const DASHBOARD_THREAD_ACTS: DashboardThreadActs = {
  READ: 'read',
  UNREAD: 'unread',
  ARCHIVE: 'archive',
  INBOX: 'inbox',
  SPAM: 'spam',
  NOT_SPAM: 'not-spam',
  TRASH: 'trash',
  DELETE: 'delete',
}

export const DASHBOARD_THREAD_EDITS: Partial<Record<DashboardThreadAct, DashboardThreadEdit>> = {
  [DASHBOARD_THREAD_ACTS.READ]: { read: true },
  [DASHBOARD_THREAD_ACTS.UNREAD]: { read: false },
  [DASHBOARD_THREAD_ACTS.ARCHIVE]: { folder: DASHBOARD_INBOX_MOVES.ARCHIVE },
  [DASHBOARD_THREAD_ACTS.INBOX]: { folder: DASHBOARD_INBOX_MOVES.INBOX },
  [DASHBOARD_THREAD_ACTS.SPAM]: { folder: DASHBOARD_INBOX_MOVES.SPAM },
  [DASHBOARD_THREAD_ACTS.NOT_SPAM]: { folder: DASHBOARD_INBOX_MOVES.INBOX },
  [DASHBOARD_THREAD_ACTS.TRASH]: { folder: DASHBOARD_INBOX_MOVES.TRASH },
}

export const DASHBOARD_THREAD_PARAMS: DashboardThreadParams = {
  EMAIL: 'email',
  DRAFT: 'draft',
}

export const DASHBOARD_THREAD_MENUS: DashboardThreadMenus = {
  LABEL: 'label',
  MOVE: 'move',
  ASSIGN: 'assign',
}

export const DASHBOARD_THREAD_NEEDS: DashboardThreadNeeds = {
  PERSON: 'person',
  LABEL: 'label',
  FILE: 'file',
  STATUS: 'status',
  FOLDER: 'folder',
  DAY: 'day',
  WORDS: 'words',
}

export const DASHBOARD_THREAD_TERM_END: string = ':'

export const DASHBOARD_THREAD_TERM_DAYS: number = 7

export const DASHBOARD_THREAD_TAIL: number = 10

export const DASHBOARD_THREAD_REPLY_KEY: string = 'r'

export const DASHBOARD_THREAD_FORWARD_KEY: string = 'f'

export const DASHBOARD_THREAD_NEXT_KEY: string = 'j'

export const DASHBOARD_THREAD_PREVIOUS_KEY: string = 'k'

export const DASHBOARD_THREAD_UPPER_HALF: number = 0.5

export const DASHBOARD_THREADS_AT_ONCE: number = 20

export const DASHBOARD_ASSIGNEE_ME: string = 'me'

export const DASHBOARD_THREAD_LABELS_SHOWN: number = 2

export const DASHBOARD_THREAD_SELECT_KEY: string = 'x'

export const DASHBOARD_THREAD_DOWN_KEY: string = 'arrowdown'

export const DASHBOARD_THREAD_TYPED_FOLDER: RegExp = /(?:^|\s)in:"?([a-z]+)/gi

export const DASHBOARD_THREAD_TYPED_STATUS: RegExp = /(?:^|\s)is:\S*/gi
