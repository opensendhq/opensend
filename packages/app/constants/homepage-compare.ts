import type { HomepageRival } from '@/types/interfaces/homepage-compare'

export const HOMEPAGE_COMPARE_READ_ON: string = '2027-01-01'

export const HOMEPAGE_COMPARE_UNIT: number = 1_000

export const HOMEPAGE_COMPARE_PERCENT: number = 100

export const HOMEPAGE_COMPARE_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const HOMEPAGE_COMPARE_RESEND: HomepageRival = {
  id: 'resend',
  name: 'Resend',
  source: 'https://resend.com/pricing',
  freeEmails: 3_000,
  freeContacts: 1_000,
  floor: false,
  contactsIncluded: false,
  mark: 'resend',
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
  contactsIncluded: true,
  mark: 'mailgun',
  options: [
    { plan: 'Basic', cents: 1_500, emails: 10_000, extraCents: 180 },
    { plan: 'Foundation', cents: 3_500, emails: 50_000, extraCents: 130 },
    { plan: 'Foundation', cents: 7_500, emails: 100_000, extraCents: 110 },
    { plan: 'Scale', cents: 9_000, emails: 100_000, extraCents: 110 },
  ],
  contacts: [],
}

export const HOMEPAGE_COMPARE_RIVALS: HomepageRival[] = [
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_MAILGUN,
]

export const HOMEPAGE_COMPARE_SENDIO: HomepageRival = {
  id: 'sendio',
  name: 'send.io',
  source: 'https://www.send.io/pricing',
  freeEmails: 5_000,
  freeContacts: 0,
  floor: false,
  contactsIncluded: true,
  mark: 'sendio',
  options: [{ plan: 'Starter', cents: 1_000, emails: 50_000, extraCents: null }],
  contacts: [],
}

export const HOMEPAGE_COMPARE_SENDGRID: HomepageRival = {
  id: 'sendgrid',
  name: 'SendGrid',
  source: 'https://www.twilio.com/en-us/products/email-api/pricing',
  listsSource: 'https://www.twilio.com/en-us/products/marketing-campaigns/pricing',
  freeEmails: 0,
  freeContacts: 0,
  floor: false,
  contactsIncluded: false,
  mark: 'sendgrid',
  options: [
    { plan: 'Essentials', cents: 1_995, emails: 50_000, extraCents: null },
    { plan: 'Essentials', cents: 3_495, emails: 100_000, extraCents: null },
  ],
  contacts: [{ cents: 5_000, contacts: 20_000 }],
}

export const HOMEPAGE_COMPARE_POSTMARK: HomepageRival = {
  id: 'postmark',
  name: 'Postmark',
  source: 'https://postmarkapp.com/pricing',
  freeEmails: 100,
  freeContacts: 0,
  floor: false,
  contactsIncluded: false,
  mark: 'postmark',
  options: [
    { plan: 'Basic', cents: 1_500, emails: 10_000, extraCents: 180 },
    { plan: 'Basic', cents: 5_500, emails: 50_000, extraCents: 180 },
    { plan: 'Basic', cents: 11_500, emails: 125_000, extraCents: 180 },
    { plan: 'Basic', cents: 24_500, emails: 300_000, extraCents: 170 },
    { plan: 'Basic', cents: 45_500, emails: 700_000, extraCents: 170 },
    { plan: 'Basic', cents: 77_500, emails: 1_500_000, extraCents: 170 },
  ],
  contacts: [],
}

export const HOMEPAGE_COMPARE_TABLE: HomepageRival[] = [
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDIO,
  HOMEPAGE_COMPARE_SENDGRID,
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_POSTMARK,
]

export const HOMEPAGE_COMPARE_SMALL: number = 10_000

export const HOMEPAGE_COMPARE_LARGE: number = 50_000

export const HOMEPAGE_COMPARE_CONTACTS: number = 15_000

export const HOMEPAGE_COMPARE_SENDS: number = 4

export const HOMEPAGE_COMPARE_OURS_ID: string = 'ours'

