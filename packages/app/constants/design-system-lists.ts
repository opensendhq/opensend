import type {
  DesignSystemListsEvent,
  DesignSystemListsNavItem,
  DesignSystemListsTile,
} from '@/types/interfaces/design-system-lists'
import { Code, Package, Terminal, WebhooksLogo } from '@phosphor-icons/react'
import type { ResponsiveTableGroup, VirtualGridColumns } from '@repo/ui/types/interfaces/ui'

export const DESIGN_SYSTEM_LISTS_TABLE_LABEL: string = 'DNS records for example.com'

export const DESIGN_SYSTEM_LISTS_TABLE_HEAD: string[] = ['Record', 'Type', 'Value', 'What it does']

export const DESIGN_SYSTEM_LISTS_TABLE_ROWS: string[][] = [
  ['send.example.com', 'MX', '10 feedback.example.net', 'Collects bounces and complaints.'],
  [
    'send.example.com',
    'TXT',
    'v=spf1 include:spf.example.net ~all',
    'Names the servers that may send for the domain.',
  ],
  [
    'key1._domainkey.example.com',
    'CNAME',
    'key1.dkim.example.net',
    'Signs every message that leaves.',
  ],
  ['example.com', 'MX', '10 inbound.example.net', 'Brings replies back to the inbox.'],
  [
    '_dmarc.example.com',
    'TXT',
    'v=DMARC1; p=quarantine',
    'Tells a receiver what to do when a check fails.',
  ],
]

export const DESIGN_SYSTEM_LISTS_TABLE_GROUPS: ResponsiveTableGroup[] = [
  { label: 'Sending', start: 0 },
  { label: 'Receiving', start: 3 },
  { label: 'Policy', start: 4 },
]

export const DESIGN_SYSTEM_LISTS_TABLE_MONO_COLUMNS: number[] = [0, 2]

export const DESIGN_SYSTEM_LISTS_WIDE_LABEL: string = 'Emails by month'

export const DESIGN_SYSTEM_LISTS_WIDE_HEAD: string[] = [
  'Month',
  'Sent',
  'Delivered',
  'Opened',
  'Clicked',
  'Bounced',
  'Complained',
]

export const DESIGN_SYSTEM_LISTS_WIDE_ROWS: string[][] = [
  ['September', '18,240', '98.9%', '44%', '7%', '1.0%', '0.02%'],
  ['October', '21,905', '99.1%', '45%', '8%', '0.8%', '0.01%'],
  ['November', '28,410', '99.2%', '47%', '8%', '0.7%', '0.01%'],
]

const DESIGN_SYSTEM_LISTS_TILE_NAMES: string[] = [
  'Welcome',
  'Receipt',
  'Password reset',
  'Weekly digest',
  'Invoice',
  'Trial ending',
  'Shipping update',
  'Verify address',
]

export const DESIGN_SYSTEM_LISTS_TILE_COUNT: number = 120

export const DESIGN_SYSTEM_LISTS_TILES: DesignSystemListsTile[] = Array.from(
  { length: DESIGN_SYSTEM_LISTS_TILE_COUNT },
  (_, index) => ({
    id: `tpl_${String(index + 1).padStart(3, '0')}`,
    name: `${DESIGN_SYSTEM_LISTS_TILE_NAMES[index % DESIGN_SYSTEM_LISTS_TILE_NAMES.length]} ${
      Math.floor(index / DESIGN_SYSTEM_LISTS_TILE_NAMES.length) + 1
    }`,
    detail: `Edited ${(index % 27) + 2} days ago`,
  }),
)

export const DESIGN_SYSTEM_LISTS_GRID_COLUMNS: VirtualGridColumns[] = [
  { minRem: 0, count: 1 },
  { minRem: 24, count: 2 },
  { minRem: 40, count: 3 },
  { minRem: 56, count: 4 },
]

export const DESIGN_SYSTEM_LISTS_GRID_ROW_HEIGHT: number = 76

export const DESIGN_SYSTEM_LISTS_GRID_ROW_CLASS: string = 'grid gap-3 pb-3'

export const DESIGN_SYSTEM_LISTS_NAV_ITEMS: DesignSystemListsNavItem[] = [
  {
    id: 'api',
    icon: Code,
    title: 'API reference',
    blurb: 'Every endpoint and a request to copy.',
  },
  {
    id: 'sdks',
    icon: Package,
    title: 'SDKs',
    blurb: 'Typed clients for seven languages.',
    badge: 'New',
  },
  {
    id: 'webhooks',
    icon: WebhooksLogo,
    title: 'Webhooks',
    blurb: 'An event for every delivery and bounce.',
  },
  {
    id: 'cli',
    icon: Terminal,
    title: 'Command line',
    blurb: 'Send and inspect mail from a shell.',
    badge: 'Beta',
  },
]

const DESIGN_SYSTEM_LISTS_EVENT_KINDS: string[] = [
  'email.sent',
  'email.delivered',
  'email.opened',
  'email.clicked',
  'email.bounced',
]

const DESIGN_SYSTEM_LISTS_EVENT_RECIPIENTS: string[] = [
  'ada@example.com',
  'grace@example.com',
  'linus@example.org',
  'margaret@example.net',
]

export const DESIGN_SYSTEM_LISTS_EVENT_COUNT: number = 23

export const DESIGN_SYSTEM_LISTS_EVENTS: DesignSystemListsEvent[] = Array.from(
  { length: DESIGN_SYSTEM_LISTS_EVENT_COUNT },
  (_, index) => ({
    id: `evt_${String(index + 1).padStart(2, '0')}`,
    kind: DESIGN_SYSTEM_LISTS_EVENT_KINDS[index % DESIGN_SYSTEM_LISTS_EVENT_KINDS.length] ?? '',
    recipient:
      DESIGN_SYSTEM_LISTS_EVENT_RECIPIENTS[index % DESIGN_SYSTEM_LISTS_EVENT_RECIPIENTS.length] ??
      '',
  }),
)

export const DESIGN_SYSTEM_LISTS_PAGE_SIZE: number = 5

export const DESIGN_SYSTEM_LISTS_LOAD_DELAY_MS: number = 900
