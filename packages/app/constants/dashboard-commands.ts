import {
  DASHBOARD_NAV,
  DASHBOARD_SCREENS,
} from '@/constants/dashboard'
import type { DashboardScreen } from '@/types/types/dashboard'
import type { ShortcutListSection } from '@repo/ui/types/interfaces/shortcut-list'

export const DASHBOARD_GO_KEY: string = 'g'

export const DASHBOARD_GO_KEYS: Record<string, DashboardScreen> = {
  e: DASHBOARD_SCREENS.EMAILS,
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

export const DASHBOARD_SHORTCUTS: ShortcutListSection[] = [
  {
    id: 'anywhere',
    title: 'Anywhere',
    items: [
      { id: 'search', label: 'Search and commands', keys: ['mod', 'k'] },
      { id: 'ask', label: 'Ask anything', keys: ['mod', 'j'] },
      { id: 'docs', label: 'Docs of this page', keys: DASHBOARD_DOCS_KEY },
      { id: 'sidebar', label: 'Collapse the sidebar', keys: ['mod', 'b'] },
      { id: 'shortcuts', label: 'Keyboard shortcuts', keys: '?' },
      { id: 'close', label: 'Close what is open', keys: 'esc' },
    ],
  },
  {
    id: 'lists',
    title: 'On a list',
    items: [
      { id: 'new', label: 'Create a new one', keys: 'n' },
      { id: 'find', label: 'Search the list', keys: '/' },
      { id: 'next', label: 'Next row', keys: 'down' },
      { id: 'previous', label: 'Previous row', keys: 'up' },
      { id: 'open', label: 'Open the row', keys: 'enter' },
    ],
  },
  {
    id: 'studio',
    title: 'In an editor',
    items: [
      { id: 'undo', label: 'Undo a change to a flow or a design', keys: ['mod', 'z'] },
      { id: 'redo', label: 'Redo it', keys: ['mod', 'shift', 'z'] },
      { id: 'remove', label: 'Remove the selected step or block', keys: 'backspace' },
      { id: 'release', label: 'Let go of the selection', keys: 'esc' },
      { id: 'save', label: 'Save a message now', keys: ['mod', 's'] },
      { id: 'block-text', label: 'Edit the text of the selected block', keys: 'enter' },
      { id: 'block-copy', label: 'Duplicate the selected block', keys: ['mod', 'd'] },
      { id: 'block-up', label: 'Move the selected block up', keys: ['alt', 'arrowup'] },
      { id: 'block-down', label: 'Move the selected block down', keys: ['alt', 'arrowdown'] },
    ],
  },
  {
    id: 'go',
    title: 'Go to',
    items: [
      ...DASHBOARD_NAV.flatMap((group) => group.items).flatMap((item) => {
        const keys = dashboardGoKeys(item.id)
        return keys ? [{ id: item.id, label: item.label, keys }] : []
      }),
      {
        id: DASHBOARD_SCREENS.SETTINGS,
        label: 'Settings',
        keys: [DASHBOARD_GO_KEY, 's'],
      },
      {
        id: DASHBOARD_SCREENS.PROFILE,
        label: 'Profile',
        keys: [DASHBOARD_GO_KEY, 'p'],
      },
    ],
  },
]
