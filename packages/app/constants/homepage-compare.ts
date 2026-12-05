import type { HomepageRival } from '@/types/interfaces/homepage-compare'

export const HOMEPAGE_COMPARE_READ_ON: string = '2026-12-05'

export const HOMEPAGE_COMPARE_UNIT: number = 1_000

export const HOMEPAGE_COMPARE_PERCENT: number = 100

export const HOMEPAGE_COMPARE_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const HOMEPAGE_COMPARE_HOST: RegExp = /^https?:\/\/(?:www\.)?/

export const HOMEPAGE_COMPARE_TRAIL: RegExp = /\/$/

export const HOMEPAGE_COMPARE_RESEND: HomepageRival = {
  id: 'resend',
  name: 'Resend',
  source: 'https://resend.com/pricing',
  freeEmails: 3_000,
  freeContacts: 1_000,
  floor: false,
  options: [
    { plan: 'Pro', cents: 2_000, emails: 50_000, extraCents: 90 },
    { plan: 'Pro', cents: 3_500, emails: 100_000, extraCents: 90 },
    { plan: 'Scale', cents: 9_000, emails: 100_000, extraCents: 90 },
    { plan: 'Scale', cents: 16_000, emails: 200_000, extraCents: 80 },
    { plan: 'Scale', cents: 35_000, emails: 500_000, extraCents: 70 },
    { plan: 'Scale', cents: 65_000, emails: 1_000_000, extraCents: 65 },
    { plan: 'Scale', cents: 82_500, emails: 1_500_000, extraCents: 52 },
    { plan: 'Scale', cents: 115_000, emails: 2_500_000, extraCents: 46 },
  ],
  contacts: [
    { cents: 4_000, contacts: 5_000 },
    { cents: 8_000, contacts: 10_000 },
    { cents: 12_000, contacts: 15_000 },
    { cents: 18_000, contacts: 25_000 },
    { cents: 25_000, contacts: 50_000 },
    { cents: 45_000, contacts: 100_000 },
    { cents: 65_000, contacts: 150_000 },
  ],
}

export const HOMEPAGE_COMPARE_MAILGUN: HomepageRival = {
  id: 'mailgun',
  name: 'Mailgun',
  source: 'https://www.mailgun.com/pricing/',
  freeEmails: 3_000,
  freeContacts: 0,
  floor: true,
  options: [
    { plan: 'Basic', cents: 1_500, emails: 10_000, extraCents: 180 },
    { plan: 'Foundation', cents: 3_500, emails: 50_000, extraCents: 130 },
    { plan: 'Scale', cents: 9_000, emails: 100_000, extraCents: 110 },
  ],
  contacts: [],
}

export const HOMEPAGE_COMPARE_RIVALS: HomepageRival[] = [
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_MAILGUN,
]
