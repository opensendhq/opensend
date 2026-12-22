import type { BlogLookalikes } from '@/types/interfaces/blog-data'

export const BLOG_LOOKALIKES_ON: string = '2026-12-22'

export const BLOG_LOOKALIKES_MADE: number = 247

export const BLOG_LOOKALIKES_NO_SUCH_ENDING: number = 20

export const BLOG_LOOKALIKES_OTHER_ENDING: number = 15

export const BLOG_LOOKALIKES: BlogLookalikes[] = [
  {
    id: 'outlook',
    provider: 'Outlook',
    registered: 47,
    takesMail: 39,
    refusesMail: 0,
    addressOnly: 7,
    brandHeld: 3,
  },
  {
    id: 'gmail',
    provider: 'Gmail',
    registered: 36,
    takesMail: 21,
    refusesMail: 2,
    addressOnly: 4,
    brandHeld: 9,
  },
  {
    id: 'icloud',
    provider: 'iCloud',
    registered: 44,
    takesMail: 20,
    refusesMail: 2,
    addressOnly: 12,
    brandHeld: 6,
  },
  {
    id: 'hotmail',
    provider: 'Hotmail',
    registered: 50,
    takesMail: 14,
    refusesMail: 2,
    addressOnly: 31,
    brandHeld: 23,
  },
  {
    id: 'yahoo',
    provider: 'Yahoo',
    registered: 35,
    takesMail: 2,
    refusesMail: 23,
    addressOnly: 9,
    brandHeld: 28,
  },
]

export const BLOG_LOOKALIKES_GMAIL_BEFORE_LAUNCH: number = 19

export const BLOG_LOOKALIKES_GMAIL_ON_LAUNCH: number = 12

export const BLOG_LOOKALIKES_ICLOUD_ON_REPORT: number = 10

export const BLOG_LOOKALIKES_PARKED_TOGETHER: number = 26

export const BLOG_LOOKALIKES_CAUGHT: number = 234

export const BLOG_LOOKALIKES_CHECK: string = `const PROVIDERS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com']
const REAL_NAMES = ['mail.com', 'ymail.com', 'cloud.com']

const oneSlip = (typed: string, meant: string): boolean => {
  let same = 0
  while (same < typed.length && typed[same] === meant[same]) same += 1
  const [a, b] = [typed.slice(same), meant.slice(same)]
  if (!a && !b) return false
  return (
    a.slice(1) === b ||
    a === b.slice(1) ||
    a.slice(1) === b.slice(1) ||
    (a.length > 1 && a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))
  )
}

export const didYouMean = (address: string): string | null => {
  const at = address.lastIndexOf('@')
  const domain = address.slice(at + 1).toLowerCase()
  const meant = PROVIDERS.find((provider) => oneSlip(domain, provider))
  return meant && !REAL_NAMES.includes(domain) ? \`\${address.slice(0, at)}@\${meant}\` : null
}`
