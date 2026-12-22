import type { BlogCounted, BlogStartupService, BlogStartupYear } from '@/types/interfaces/blog-data'

export const BLOG_STARTUPS_ON: string = '2026-12-22'

export const BLOG_STARTUPS: number = 4360

export const BLOG_STARTUPS_LOOKUPS: number = 286_547

export const BLOG_STARTUPS_UNANSWERED: number = 14

export const BLOG_STARTUPS_GOOGLE_MAIL: number = 3862

export const BLOG_STARTUPS_MICROSOFT_MAIL: number = 232

export const BLOG_STARTUPS_WINTER_2027: number = 35

export const BLOG_STARTUP_SERVICES: BlogStartupService[] = [
  { id: 'resend', name: 'Resend', startups: 1363, record: 'TXT `resend._domainkey`' },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    startups: 1075,
    record: 'CNAME `s1._domainkey` to `sendgrid.net`, or SPF',
  },
  {
    id: 'ses',
    name: 'Amazon SES',
    startups: 542,
    record: 'MX to `feedback-smtp` at `amazonses.com`, or SPF',
  },
  {
    id: 'postmark',
    name: 'Postmark',
    startups: 520,
    record: 'CNAME `pm-bounces` to `mtasv.net`, or SPF',
  },
  { id: 'mailgun', name: 'Mailgun', startups: 394, record: 'MX to `mailgun.org`, or SPF' },
  { id: 'loops', name: 'Loops', startups: 333, record: 'MX `envelope` to `amazonses.com`' },
  {
    id: 'mandrill',
    name: 'Mandrill',
    startups: 180,
    record: 'CNAME `mte1._domainkey` to `mandrillapp.com`, or SPF',
  },
  {
    id: 'brevo',
    name: 'Brevo',
    startups: 102,
    record: 'CNAME `brevo1._domainkey` to `brevo.com`, or SPF',
  },
]

export const BLOG_STARTUP_SERVICES_EACH: BlogCounted[] = [
  { id: 'none', label: 'None', count: 1421 },
  { id: 'one', label: 'One', count: 1777 },
  { id: 'two', label: 'Two', count: 837 },
  { id: 'three', label: 'Three', count: 254 },
  { id: 'more', label: 'Four or more', count: 71 },
]

export const BLOG_STARTUPS_RESEND_AND_SENDGRID: number = 202

export const BLOG_STARTUPS_EARLY: BlogStartupYear = {
  id: 'early',
  label: 'Before 2018',
  startups: 455,
  resend: 28,
  sendgrid: 215,
  ses: 76,
  postmark: 89,
  mailgun: 115,
  loops: 11,
}

export const BLOG_STARTUP_YEARS: BlogStartupYear[] = [
  {
    id: '2018',
    label: '2018',
    startups: 153,
    resend: 16,
    sendgrid: 68,
    ses: 30,
    postmark: 30,
    mailgun: 35,
    loops: 4,
  },
  {
    id: '2019',
    label: '2019',
    startups: 206,
    resend: 24,
    sendgrid: 82,
    ses: 34,
    postmark: 30,
    mailgun: 42,
    loops: 8,
  },
  {
    id: '2020',
    label: '2020',
    startups: 247,
    resend: 36,
    sendgrid: 98,
    ses: 35,
    postmark: 40,
    mailgun: 37,
    loops: 13,
  },
  {
    id: '2021',
    label: '2021',
    startups: 499,
    resend: 80,
    sendgrid: 210,
    ses: 68,
    postmark: 70,
    mailgun: 63,
    loops: 33,
  },
  {
    id: '2022',
    label: '2022',
    startups: 461,
    resend: 86,
    sendgrid: 146,
    ses: 62,
    postmark: 60,
    mailgun: 28,
    loops: 48,
  },
  {
    id: '2023',
    label: '2023',
    startups: 363,
    resend: 141,
    sendgrid: 95,
    ses: 42,
    postmark: 76,
    mailgun: 23,
    loops: 59,
  },
  {
    id: '2024',
    label: '2024',
    startups: 509,
    resend: 212,
    sendgrid: 78,
    ses: 61,
    postmark: 68,
    mailgun: 17,
    loops: 63,
  },
  {
    id: '2025',
    label: '2025',
    startups: 589,
    resend: 310,
    sendgrid: 54,
    ses: 52,
    postmark: 35,
    mailgun: 16,
    loops: 44,
  },
  {
    id: '2026',
    label: '2026',
    startups: 843,
    resend: 415,
    sendgrid: 28,
    ses: 80,
    postmark: 21,
    mailgun: 17,
    loops: 47,
  },
]

export const BLOG_STARTUP_DMARC: BlogCounted[] = [
  { id: 'missing', label: 'No record', count: 587 },
  { id: 'none', label: 'p=none', count: 1541 },
  { id: 'quarantine', label: 'p=quarantine', count: 1330 },
  { id: 'reject', label: 'p=reject', count: 901 },
]

export const BLOG_STARTUPS_SPF_MISSING: number = 335

export const BLOG_STARTUPS_SPF_TWICE: number = 37

export const BLOG_STARTUPS_SPF_TOO_LONG: number = 50

export const BLOG_STARTUPS_RESEND_AT_ROOT: number = 997

export const BLOG_STARTUPS_RESEND_ON_SUBDOMAIN: number = 602

export const BLOG_STARTUPS_RESEND_NAMES: BlogCounted[] = [
  { id: 'mail', label: 'mail', count: 222 },
  { id: 'updates', label: 'updates', count: 206 },
  { id: 'notifications', label: 'notifications', count: 139 },
]

export const BLOG_STARTUPS_DIG: string = `dig +short TXT resend._domainkey.example.com
dig +short CNAME s1._domainkey.example.com
dig +short CNAME pm-bounces.example.com
dig +short TXT example.com`
