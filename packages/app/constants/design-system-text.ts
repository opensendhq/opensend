import type { DesignSystemTextReveal } from '@/types/interfaces/design-system-text'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import type { BoxSides } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_TEXT_QUERY: string = 'november invoice'

export const DESIGN_SYSTEM_TEXT_SUBJECTS: string[] = [
  'Your receipt for November',
  'Can we split the November invoice across two cards?',
  'Invoice 2041 is overdue',
  'Notes from the delivery review',
  'Résumé for the support role',
]

export const DESIGN_SYSTEM_TEXT_REVEALS: DesignSystemTextReveal[] = [
  { from: 'up', label: 'Rises into place' },
  { from: 'down', label: 'Drops into place' },
  { from: 'left', label: 'Comes in from the left' },
  { from: 'right', label: 'Comes in from the right' },
]

export const DESIGN_SYSTEM_TEXT_REVEAL_DISTANCE: number = 28

export const DESIGN_SYSTEM_TEXT_REVEAL_STAGGER: number = 0.12

export const DESIGN_SYSTEM_TEXT_PADDING: BoxSides = ['12px', '20px', '12px', '20px']

export const DESIGN_SYSTEM_TEXT_MARGIN: BoxSides = ['8px', 'auto', '8px', 'auto']

export const DESIGN_SYSTEM_TEXT_BORDER: BoxSides = ['1px', '1px', '1px', '1px']

export const DESIGN_SYSTEM_TEXT_RICH: string =
  'Publish the <b>MX</b> record with the value <code>10 inbound.example.net</code>. By adding a domain you agree to the <policy>sending policy</policy>. The <guide>domain guide</guide> has every step, and <mail>support@example.com</mail> answers within a day. An <other>unknown tag</other> stays plain text.'

export const DESIGN_SYSTEM_TEXT_RICH_LINKS: Record<string, string> = {
  policy: DESIGN_SYSTEM_APP_PATHS.HOME,
  guide: 'https://example.com/docs/domains',
  mail: 'mailto:support@example.com',
}

const DESIGN_SYSTEM_TEXT_LOG_EVENTS: string[] = ['accepted', 'delivered', 'opened', 'clicked']

const DESIGN_SYSTEM_TEXT_LOG_PEOPLE: string[] = [
  'ada@example.com',
  'grace@example.com',
  'linus@example.org',
  'margaret@example.net',
]

export const DESIGN_SYSTEM_TEXT_SHORT_LINES: number = 3

export const DESIGN_SYSTEM_TEXT_LOG_LINES: string[] = Array.from({ length: 28 }, (_, index) => {
  const event = DESIGN_SYSTEM_TEXT_LOG_EVENTS[index % DESIGN_SYSTEM_TEXT_LOG_EVENTS.length] ?? ''
  const person = DESIGN_SYSTEM_TEXT_LOG_PEOPLE[index % DESIGN_SYSTEM_TEXT_LOG_PEOPLE.length] ?? ''
  const second = String(index * 2).padStart(2, '0')
  return `12:04:${second}  ${event.padEnd(10)} ${person.padEnd(22)} id=em_${String(index + 1).padStart(3, '0')}  tls=1.3  size=${18 + index}.2kB  queue=transactional`
})

export const DESIGN_SYSTEM_TEXT_STEADY: string[] = [
  'Saved.',
  'Saved a minute ago.',
  'Saved a minute ago, with the sender, the subject and the last change to the text, so you can close this page.',
]
