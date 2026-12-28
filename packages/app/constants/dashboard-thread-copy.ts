import type {
  DashboardFolderLook,
  DashboardThreadActLook,
  DashboardThreadNeedCopy,
  DashboardThreadTerm,
} from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadMenuLook } from '@/types/interfaces/dashboard-thread'
import type {
  DashboardThreadAct,
  DashboardThreadMenu,
  DashboardThreadNeed,
  DashboardThreadStatus,
} from '@/types/types/dashboard-threads'
import {
  DASHBOARD_THREAD_ACTS,
  DASHBOARD_THREAD_MENUS,
  DASHBOARD_THREAD_NEEDS,
} from '@/constants/dashboard-threads'
import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_THREAD_QUERY_KEYS,
  DASHBOARD_THREAD_QUERY_WORDS,
  DASHBOARD_THREAD_STATUSES,
  DASHBOARD_TRASH_DAYS,
} from '@repo/api/constants/dashboard-inboxes'
import type { DashboardInboxFolder } from '@repo/api/types/types/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import {
  Archive,
  CalendarCheck,
  CalendarX,
  EnvelopeOpen,
  EnvelopeSimple,
  FolderSimple,
  Paperclip,
  PaperPlaneTilt,
  Tag,
  Trash,
  Tray,
  User,
  UserPlus,
  WarningOctagon,
} from '@phosphor-icons/react'

export const DASHBOARD_THREAD_ACT_LOOKS: Record<DashboardThreadAct, DashboardThreadActLook> = {
  [DASHBOARD_THREAD_ACTS.READ]: {
    icon: EnvelopeOpen,
    label: () => m['dashboard.threads.acts.read'](),
    keys: 'u',
  },
  [DASHBOARD_THREAD_ACTS.UNREAD]: {
    icon: EnvelopeSimple,
    label: () => m['dashboard.threads.acts.unread'](),
    keys: 'u',
  },
  [DASHBOARD_THREAD_ACTS.ARCHIVE]: {
    icon: Archive,
    label: () => m['dashboard.threads.acts.archive'](),
    keys: 'e',
  },
  [DASHBOARD_THREAD_ACTS.INBOX]: {
    icon: Tray,
    label: () => m['dashboard.threads.acts.inbox'](),
    keys: 'e',
  },
  [DASHBOARD_THREAD_ACTS.SPAM]: {
    icon: WarningOctagon,
    label: () => m['dashboard.threads.acts.spam'](),
    keys: '!',
  },
  [DASHBOARD_THREAD_ACTS.NOT_SPAM]: {
    icon: Tray,
    label: () => m['dashboard.threads.acts.notSpam'](),
    keys: '!',
  },
  [DASHBOARD_THREAD_ACTS.TRASH]: {
    icon: Trash,
    label: () => m['dashboard.threads.acts.trash'](),
    keys: 'backspace',
  },
  [DASHBOARD_THREAD_ACTS.DELETE]: {
    icon: Trash,
    label: () => m['dashboard.threads.acts.delete'](),
    keys: '',
  },
}

export const DASHBOARD_THREAD_MENU_LOOKS: Record<DashboardThreadMenu, DashboardThreadMenuLook> = {
  [DASHBOARD_THREAD_MENUS.LABEL]: {
    icon: Tag,
    label: () => m['dashboard.threads.label'](),
    keys: 'l',
  },
  [DASHBOARD_THREAD_MENUS.MOVE]: {
    icon: FolderSimple,
    label: () => m['dashboard.threads.move'](),
    keys: 'v',
  },
  [DASHBOARD_THREAD_MENUS.ASSIGN]: {
    icon: UserPlus,
    label: () => m['dashboard.threads.assign'](),
    keys: 'a',
  },
}

export const DASHBOARD_THREAD_TERMS: readonly DashboardThreadTerm[] = [
  {
    key: DASHBOARD_THREAD_QUERY_KEYS.FROM,
    icon: User,
    label: () => m['dashboard.threads.terms.from'](),
  },
  {
    key: DASHBOARD_THREAD_QUERY_KEYS.TO,
    icon: PaperPlaneTilt,
    label: () => m['dashboard.threads.terms.to'](),
  },
  {
    key: DASHBOARD_THREAD_QUERY_KEYS.HAS,
    icon: Paperclip,
    label: () => m['dashboard.threads.terms.has'](),
  },
  {
    key: DASHBOARD_THREAD_QUERY_KEYS.AFTER,
    icon: CalendarCheck,
    label: () => m['dashboard.threads.terms.after'](),
  },
  {
    key: DASHBOARD_THREAD_QUERY_KEYS.BEFORE,
    icon: CalendarX,
    label: () => m['dashboard.threads.terms.before'](),
  },
]

export const DASHBOARD_THREAD_NEED_COPY: Record<DashboardThreadNeed, DashboardThreadNeedCopy> = {
  [DASHBOARD_THREAD_NEEDS.PERSON]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.person'](),
  },
  [DASHBOARD_THREAD_NEEDS.LABEL]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.label'](),
  },
  [DASHBOARD_THREAD_NEEDS.FILE]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.file'](),
  },
  [DASHBOARD_THREAD_NEEDS.STATUS]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.status'](),
  },
  [DASHBOARD_THREAD_NEEDS.FOLDER]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.folder'](),
  },
  [DASHBOARD_THREAD_NEEDS.DAY]: {
    title: () => m['dashboard.threads.needs.title'](),
    line: () => m['dashboard.threads.needs.day'](),
  },
  [DASHBOARD_THREAD_NEEDS.WORDS]: {
    title: () => m['dashboard.threads.needs.long'](),
    line: () => m['dashboard.threads.needs.words']({ count: DASHBOARD_THREAD_QUERY_WORDS }),
  },
}

export const DASHBOARD_FOLDER_LOOKS: Record<DashboardInboxFolder, DashboardFolderLook> = {
  [DASHBOARD_INBOX_FOLDERS.INBOX]: {
    icon: Tray,
    label: () => m['dashboard.threads.folders.inbox'](),
    emptyTitle: () => m['dashboard.threads.blanks.inbox.title'](),
    emptyLine: () => m['dashboard.threads.blanks.inbox.line'](),
  },
  [DASHBOARD_INBOX_FOLDERS.ARCHIVE]: {
    icon: Archive,
    label: () => m['dashboard.threads.folders.archive'](),
    emptyTitle: () => m['dashboard.threads.blanks.archive.title'](),
    emptyLine: () => m['dashboard.threads.blanks.archive.line'](),
  },
  [DASHBOARD_INBOX_FOLDERS.SENT]: {
    icon: PaperPlaneTilt,
    label: () => m['dashboard.threads.folders.sent'](),
    emptyTitle: () => m['dashboard.threads.blanks.sent.title'](),
    emptyLine: () => m['dashboard.threads.blanks.sent.line'](),
  },
  [DASHBOARD_INBOX_FOLDERS.SPAM]: {
    icon: WarningOctagon,
    label: () => m['dashboard.threads.folders.spam'](),
    emptyTitle: () => m['dashboard.threads.blanks.spam.title'](),
    emptyLine: () => m['dashboard.threads.blanks.spam.line'](),
  },
  [DASHBOARD_INBOX_FOLDERS.TRASH]: {
    icon: Trash,
    label: () => m['dashboard.threads.folders.trash'](),
    emptyTitle: () => m['dashboard.threads.blanks.trash.title'](),
    emptyLine: () => m['dashboard.threads.blanks.trash.line']({ days: DASHBOARD_TRASH_DAYS }),
  },
}

export const DASHBOARD_THREAD_MOVED: Record<DashboardInboxFolder, () => string> = {
  [DASHBOARD_INBOX_FOLDERS.INBOX]: () => m['dashboard.threads.done.inbox'](),
  [DASHBOARD_INBOX_FOLDERS.ARCHIVE]: () => m['dashboard.threads.done.archive'](),
  [DASHBOARD_INBOX_FOLDERS.SENT]: () => m['dashboard.threads.done.inbox'](),
  [DASHBOARD_INBOX_FOLDERS.SPAM]: () => m['dashboard.threads.done.spam'](),
  [DASHBOARD_INBOX_FOLDERS.TRASH]: () => m['dashboard.threads.done.trash'](),
}

export const DASHBOARD_THREAD_STATUS_LABELS: Record<DashboardThreadStatus, () => string> = {
  [DASHBOARD_THREAD_STATUSES.READ]: () => m['dashboard.threads.read'](),
  [DASHBOARD_THREAD_STATUSES.UNREAD]: () => m['dashboard.threads.unread'](),
}
