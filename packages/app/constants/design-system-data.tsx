import type {
  DesignSystemEmailRow,
  DesignSystemPerson,
} from '@/types/interfaces/design-system'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type {
  RankedRow,
  StackRow,
  StackSeries,
  TimePoint,
} from '@repo/ui/types/types/analytics'
import type { PixelTallyProps } from '@repo/ui/types/interfaces/pixel'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { PRODUCT_API_URL } from '@repo/api/constants/product-config'

export const DESIGN_SYSTEM_EMAIL_ROWS: DesignSystemEmailRow[] = [
  {
    id: 'em_01',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    status: 'success',
    statusLabel: 'Delivered',
    sent: '2 minutes ago',
  },
  {
    id: 'em_02',
    to: 'grace@example.com',
    subject: 'Confirm your new address',
    status: 'info',
    statusLabel: 'Opened',
    sent: '14 minutes ago',
  },
  {
    id: 'em_03',
    to: 'linus@example.org',
    subject: 'Weekly delivery report',
    status: 'warning',
    statusLabel: 'Delayed',
    sent: '1 hour ago',
  },
  {
    id: 'em_04',
    to: 'margaret@example.net',
    subject: 'Welcome aboard',
    status: 'danger',
    statusLabel: 'Bounced',
    sent: '3 hours ago',
  },
  {
    id: 'em_05',
    to: 'alan@example.com',
    subject: 'Reset your password',
    status: 'neutral',
    statusLabel: 'Queued',
    sent: 'Yesterday',
  },
]

export const DESIGN_SYSTEM_EMAIL_TEST_LABEL: string = 'Test'

export const DESIGN_SYSTEM_EMAIL_COLUMNS = (): DataColumn<DesignSystemEmailRow>[] => [
  {
    id: 'to',
    header: m['dashboard.designSystemData.designSystemEmailColumns.to.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.to,
  },
  {
    id: 'status',
    header: m['dashboard.designSystemData.designSystemEmailColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <span className="flex items-center gap-1.5">
        <Badge variant={row.status}>{row.statusLabel}</Badge>
        {row.test ? <Badge variant="neutral">{DESIGN_SYSTEM_EMAIL_TEST_LABEL}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'subject',
    header: m['dashboard.designSystemData.designSystemEmailColumns.subject.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.subject,
    cell: (row) => row.subject,
  },
  {
    id: 'id',
    header: 'ID',
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.id,
  },
  {
    id: 'sent',
    header: m['dashboard.designSystemData.designSystemEmailColumns.sent.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.sent,
    cell: (row) => row.sent,
  },
]

export const DESIGN_SYSTEM_PEOPLE: DesignSystemPerson[] = [
  { id: 'ada', name: 'Ada Lovelace', role: 'Owner' },
  { id: 'grace', name: 'Grace Hopper', role: 'Admin' },
  { id: 'linus', name: 'Linus Torvalds', role: 'Member' },
  { id: 'margaret', name: 'Margaret Hamilton', role: 'Member' },
]

export const DESIGN_SYSTEM_CODE_SAMPLE: string = `const { data, error } = await client.emails.send({
  from: 'Ada <ada@example.com>',
  to: ['grace@example.com'],
  subject: 'Hello from the API',
  html: '<p>It works.</p>',
})`

export const DESIGN_SYSTEM_SHELL_SAMPLE: string = `curl -X POST ${PRODUCT_API_URL}/emails \\
  -H "Authorization: Bearer $API_KEY" \\
  -d '{"to": "grace@example.com", "subject": "Hello"}'`

export const DESIGN_SYSTEM_LOG_LINES: string[] = [
  '12:04:01  accepted   ada@example.com',
  '12:04:02  delivered  ada@example.com',
  '12:04:09  opened     ada@example.com',
  '12:05:13  accepted   grace@example.com',
  '12:05:14  delivered  grace@example.com',
  '12:06:40  accepted   linus@example.org',
  '12:06:41  deferred   linus@example.org',
  '12:11:41  delivered  linus@example.org',
  '12:12:02  accepted   margaret@example.net',
  '12:12:03  bounced    margaret@example.net',
  '12:15:27  accepted   alan@example.com',
  '12:15:28  delivered  alan@example.com',
]

const DESIGN_SYSTEM_DAILY_SENDS: number[] = [
  1200, 1380, 1290, 1620, 1810, 1740, 2100, 2260, 2050, 2480, 2710, 2590, 2940, 3180,
]

export const DESIGN_SYSTEM_SENDS_SERIES: TimePoint[] = DESIGN_SYSTEM_DAILY_SENDS.map(
  (count, index) => ({
    day: `2026-11-${String(index + 1).padStart(2, '0')}`,
    count,
    tick: `Nov ${index + 1}`,
    tooltipLabel: `November ${index + 1}`,
  }),
)

export const DESIGN_SYSTEM_STACK_SERIES: StackSeries[] = [
  { id: 'delivered', label: 'Delivered', total: 6180, slot: 0 },
  { id: 'opened', label: 'Opened', total: 2940, slot: 1 },
  { id: 'bounced', label: 'Bounced', total: 214, slot: 2 },
]

export const DESIGN_SYSTEM_STACK_ROWS: StackRow[] = [
  { tick: 'Mon', tooltipLabel: 'Monday', delivered: 820, opened: 410, bounced: 22 },
  { tick: 'Tue', tooltipLabel: 'Tuesday', delivered: 910, opened: 380, bounced: 31 },
  { tick: 'Wed', tooltipLabel: 'Wednesday', delivered: 760, opened: 450, bounced: 18 },
  { tick: 'Thu', tooltipLabel: 'Thursday', delivered: 1040, opened: 520, bounced: 44 },
  { tick: 'Fri', tooltipLabel: 'Friday', delivered: 980, opened: 470, bounced: 37 },
  { tick: 'Sat', tooltipLabel: 'Saturday', delivered: 790, opened: 330, bounced: 29 },
  { tick: 'Sun', tooltipLabel: 'Sunday', delivered: 880, opened: 380, bounced: 33 },
]

export const DESIGN_SYSTEM_RANKED_ROWS: RankedRow[] = [
  { id: 'gmail', label: 'gmail.com', value: 5412 },
  { id: 'outlook', label: 'outlook.com', value: 2210 },
  { id: 'yahoo', label: 'yahoo.com', value: 1180 },
  { id: 'icloud', label: 'icloud.com', value: 760 },
  { id: 'proton', label: 'proton.me', value: 318 },
]

export const DESIGN_SYSTEM_TALLY_YEARS: PixelTallyProps = {
  caption: 'Workspaces that send every day',
  unit: 'One square is 1% of the workspaces.',
  groups: [
    {
      id: 'years',
      rows: [
        { id: '2024', label: '2024', value: '12%', count: 12 },
        { id: '2025', label: '2025', value: '27%', count: 27 },
        { id: '2026', label: '2026', value: '41%', count: 41 },
      ],
    },
  ],
}

export const DESIGN_SYSTEM_TALLY_ANSWERS: PixelTallyProps = {
  caption: 'How many of 12 mail apps show each format',
  unit: 'One square is one app. A filled one shows the picture.',
  total: 12,
  lines: 1,
  code: true,
  groups: [
    {
      id: 'formats',
      rows: [
        { id: 'png', label: 'image/png', value: '12 of 12', count: 12 },
        { id: 'webp', label: 'image/webp', value: '8 of 12', count: 8 },
        { id: 'svg', label: 'image/svg+xml', value: '2 of 12', count: 2 },
      ],
    },
  ],
}
