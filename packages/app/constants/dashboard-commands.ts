import {
  DASHBOARD_NAV,
  DASHBOARD_SCREENS,
} from '@/constants/dashboard'
import {
  DASHBOARD_THREAD_ACTS,
  DASHBOARD_THREAD_FORWARD_KEY,
  DASHBOARD_THREAD_MENUS,
  DASHBOARD_THREAD_NEXT_KEY,
  DASHBOARD_THREAD_PREVIOUS_KEY,
  DASHBOARD_THREAD_REPLY_KEY,
  DASHBOARD_THREAD_SELECT_KEY,
} from '@/constants/dashboard-threads'
import {
  DASHBOARD_THREAD_ACT_LOOKS,
  DASHBOARD_THREAD_MENU_LOOKS,
} from '@/constants/dashboard-thread-copy'
import { DASHBOARD_SEND_KEYS } from '@/constants/dashboard-composer'
import type { DashboardScreen } from '@/types/types/dashboard'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import type { ShortcutListSection } from '@repo/ui/types/interfaces/shortcut-list'

export const DASHBOARD_GO_KEY: string = 'g'

export const DASHBOARD_GO_KEYS: Record<string, DashboardScreen> = {
  e: DASHBOARD_SCREENS.EMAILS,
  i: DASHBOARD_SCREENS.INBOXES,
  b: DASHBOARD_SCREENS.BROADCASTS,
  a: DASHBOARD_SCREENS.AUDIENCES,
  t: DASHBOARD_SCREENS.TEMPLATES,
  u: DASHBOARD_SCREENS.AUTOMATIONS,
  m: DASHBOARD_SCREENS.METRICS,
  d: DASHBOARD_SCREENS.DOMAINS,
  k: DASHBOARD_SCREENS.API_KEYS,
  w: DASHBOARD_SCREENS.WEBHOOKS,
  l: DASHBOARD_SCREENS.LOGS,
  s: DASHBOARD_SCREENS.SETTINGS,
  p: DASHBOARD_SCREENS.PROFILE,
}

export const dashboardGoKeys = (screen: string): string[] | undefined => {
  const key = Object.keys(DASHBOARD_GO_KEYS).find(
    (candidate) => DASHBOARD_GO_KEYS[candidate] === screen,
  )
  return key ? [DASHBOARD_GO_KEY, key] : undefined
}

export const DASHBOARD_SHORTCUTS_KEY: string = '?'

export const DASHBOARD_DOCS_KEY: string = 'd'

export const DASHBOARD_SHORTCUTS = (): ShortcutListSection[] => [
  {
    id: 'anywhere',
    title: m['dashboard.commands.shortcuts.anywhere.title'](),
    items: [
      {
        id: 'search',
        label: m['dashboard.commands.shortcuts.anywhere.items.search.label'](),
        keys: ['mod', 'k'],
      },
      {
        id: 'ask',
        label: m['dashboard.commands.shortcuts.anywhere.items.ask.label'](),
        keys: ['mod', 'j'],
      },
      {
        id: 'docs',
        label: m['dashboard.commands.shortcuts.anywhere.items.docs.label'](),
        keys: DASHBOARD_DOCS_KEY,
      },
      {
        id: 'sidebar',
        label: m['dashboard.commands.shortcuts.anywhere.items.sidebar.label'](),
        keys: ['mod', 'b'],
      },
      {
        id: 'shortcuts',
        label: m['dashboard.commands.shortcuts.anywhere.items.shortcuts.label'](),
        keys: '?',
      },
      {
        id: 'close',
        label: m['dashboard.commands.shortcuts.anywhere.items.close.label'](),
        keys: 'esc',
      },
    ],
  },
  {
    id: 'lists',
    title: m['dashboard.commands.shortcuts.lists.title'](),
    items: [
      { id: 'new', label: m['dashboard.commands.shortcuts.lists.items.new.label'](), keys: 'n' },
      { id: 'find', label: m['dashboard.commands.shortcuts.lists.items.find.label'](), keys: '/' },
      {
        id: 'next',
        label: m['dashboard.commands.shortcuts.lists.items.next.label'](),
        keys: 'down',
      },
      {
        id: 'previous',
        label: m['dashboard.commands.shortcuts.lists.items.previous.label'](),
        keys: 'up',
      },
      {
        id: 'open',
        label: m['dashboard.commands.shortcuts.lists.items.open.label'](),
        keys: 'enter',
      },
    ],
  },
  {
    id: 'threads',
    title: m['dashboard.commands.shortcuts.threads.title'](),
    items: [
      {
        id: 'thread-select',
        label: m['dashboard.commands.shortcuts.threads.items.select.label'](),
        keys: DASHBOARD_THREAD_SELECT_KEY,
      },
      {
        id: 'thread-read',
        label: m['dashboard.commands.shortcuts.threads.items.read.label'](),
        keys: DASHBOARD_THREAD_ACT_LOOKS[DASHBOARD_THREAD_ACTS.READ].keys,
      },
      {
        id: 'thread-archive',
        label: m['dashboard.commands.shortcuts.threads.items.archive.label'](),
        keys: DASHBOARD_THREAD_ACT_LOOKS[DASHBOARD_THREAD_ACTS.ARCHIVE].keys,
      },
      {
        id: 'thread-spam',
        label: m['dashboard.commands.shortcuts.threads.items.spam.label'](),
        keys: DASHBOARD_THREAD_ACT_LOOKS[DASHBOARD_THREAD_ACTS.SPAM].keys,
      },
      {
        id: 'thread-trash',
        label: m['dashboard.threads.acts.trash'](),
        keys: DASHBOARD_THREAD_ACT_LOOKS[DASHBOARD_THREAD_ACTS.TRASH].keys,
      },
      ...valuesOf(DASHBOARD_THREAD_MENUS).map((menu) => ({
        id: `thread-${menu}`,
        label: DASHBOARD_THREAD_MENU_LOOKS[menu].label(),
        keys: DASHBOARD_THREAD_MENU_LOOKS[menu].keys,
      })),
    ],
  },
  {
    id: 'thread',
    title: m['dashboard.commands.shortcuts.thread.title'](),
    items: [
      {
        id: 'thread-reply',
        label: m['dashboard.thread.reply'](),
        keys: DASHBOARD_THREAD_REPLY_KEY,
      },
      {
        id: 'thread-forward',
        label: m['dashboard.thread.forward'](),
        keys: DASHBOARD_THREAD_FORWARD_KEY,
      },
      {
        id: 'thread-send',
        label: m['dashboard.commands.shortcuts.threads.items.send.label'](),
        keys: DASHBOARD_SEND_KEYS,
      },
      {
        id: 'thread-next',
        label: m['dashboard.thread.next'](),
        keys: DASHBOARD_THREAD_NEXT_KEY,
      },
      {
        id: 'thread-previous',
        label: m['dashboard.thread.previous'](),
        keys: DASHBOARD_THREAD_PREVIOUS_KEY,
      },
    ],
  },
  {
    id: 'studio',
    title: m['dashboard.commands.shortcuts.studio.title'](),
    items: [
      {
        id: 'undo',
        label: m['dashboard.commands.shortcuts.studio.items.undo.label'](),
        keys: ['mod', 'z'],
      },
      {
        id: 'redo',
        label: m['dashboard.commands.shortcuts.studio.items.redo.label'](),
        keys: ['mod', 'shift', 'z'],
      },
      {
        id: 'remove',
        label: m['dashboard.commands.shortcuts.studio.items.remove.label'](),
        keys: 'backspace',
      },
      {
        id: 'release',
        label: m['dashboard.commands.shortcuts.studio.items.release.label'](),
        keys: 'esc',
      },
      {
        id: 'save',
        label: m['dashboard.commands.shortcuts.studio.items.save.label'](),
        keys: ['mod', 's'],
      },
      {
        id: 'block-text',
        label: m['dashboard.commands.shortcuts.studio.items.blockText.label'](),
        keys: 'enter',
      },
      {
        id: 'block-copy',
        label: m['dashboard.commands.shortcuts.studio.items.blockCopy.label'](),
        keys: ['mod', 'd'],
      },
      {
        id: 'block-up',
        label: m['dashboard.commands.shortcuts.studio.items.blockUp.label'](),
        keys: ['alt', 'arrowup'],
      },
      {
        id: 'block-down',
        label: m['dashboard.commands.shortcuts.studio.items.blockDown.label'](),
        keys: ['alt', 'arrowdown'],
      },
    ],
  },
  {
    id: 'go',
    title: m['dashboard.commands.shortcuts.go.title'](),
    items: [
      ...DASHBOARD_NAV()
        .flatMap((group) => group.items)
        .flatMap((item) => {
          const keys = dashboardGoKeys(item.id)
          return keys ? [{ id: item.id, label: item.label, keys }] : []
        }),
      {
        id: DASHBOARD_SCREENS.SETTINGS,
        label: m['dashboard.commands.shortcuts.go.items.1.label'](),
        keys: [DASHBOARD_GO_KEY, 's'],
      },
      {
        id: DASHBOARD_SCREENS.PROFILE,
        label: m['dashboard.commands.shortcuts.go.items.2.label'](),
        keys: [DASHBOARD_GO_KEY, 'p'],
      },
    ],
  },
]
