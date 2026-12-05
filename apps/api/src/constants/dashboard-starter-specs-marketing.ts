import { DASHBOARD_UNSUBSCRIBE_KEY } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_STARTER_AUDIENCES,
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_LAYOUTS,
  DASHBOARD_STARTER_PART_KINDS,
  DASHBOARD_STARTER_STYLES,
  DASHBOARD_STARTER_TONES,
  DASHBOARD_STARTER_VARIABLE_KINDS,
} from '#api/constants/dashboard-starter-kit'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'

const DASHBOARD_STARTER_PRODUCT_ANNOUNCEMENT_SPEC: DashboardStarterSpec = {
  slug: 'product-announcement',
  name: 'Product announcement',
  description:
    'A changelog release note: cover image, headline and lead, three numbered changes, and a link to the full entry.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: '{{releaseLabel}}: {{headline}}',
  preview: '{{releaseLabel}}: {{headline}}',
  eyebrow: '{{releaseLabel}}',
  headline: '{{headline}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.IMAGE,
      id: 'hero-image',
      src: '{{heroImage}}',
      alt: 'Release cover image',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lead',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{lead}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'changes',
      numbered: true,
      items: [
        {
          title: 'Search finishes while you type',
          text: 'Threads are indexed as they arrive instead of on a schedule, so results appear as you type. from:, label: and has:attachment all read from the same index.',
        },
        {
          title: 'Labels can belong to a workspace',
          text: 'A shared label shows the same threads to everyone who has access, and renaming it updates every mailbox at once. Personal labels are unchanged.',
        },
        {
          title: 'Notifications arrive grouped',
          text: 'Alerts are batched by thread on a five-minute cadence. A reply to a message you sent still comes through straight away.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Read the full changelog', href: '{{readMoreUrl}}' },
    },
  ],
  footer:
    'You are receiving this because your workspace is subscribed to release notes. Replies reach the team that wrote them.',
  footerLink: { text: 'Update your email preferences', href: '{{preferencesUrl}}' },
  variables: [
    {
      name: 'releaseLabel',
      label: 'Eyebrow above the headline',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Changelog, August 2026',
    },
    {
      name: 'headline',
      label: 'Release headline',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Faster search, shared labels, quieter notifications',
    },
    {
      name: 'lead',
      label: 'Lead paragraph',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Three changes shipped this week. Search got quicker, labels became something a team can hold together, and notifications stopped arriving one at a time.',
    },
    {
      name: 'heroImage',
      label: 'Cover image (1200x600 or wider)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.IMAGE,
      default: 'https://placehold.co/1200x600/09090B/FAFAFA/png?text=Release+notes',
    },
    {
      name: 'preferencesUrl',
      label: 'Email preferences link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: 'https://example.com/email-preferences',
    },
    {
      name: 'readMoreUrl',
      label: 'Link to the full changelog entry',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_ANNOUNCEMENT_SPEC: DashboardStarterSpec = {
  slug: 'announcement',
  name: 'Announcement',
  description:
    'A note from the founder: your logo up top, a personal hello, one message and one call to action.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: '{{headline}}',
  preview: '{{headline}}',
  headline: "Hello, I'm {{senderName}}",
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.IMAGE,
      id: 'logo',
      src: '{{logo}}',
      alt: 'Logo',
      width: 72,
      round: true,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'tagline',
      tone: DASHBOARD_STARTER_TONES.MUTED,
      text: '{{senderRole}}',
    },
    { part: DASHBOARD_STARTER_PART_KINDS.DIVIDER, id: 'rule' },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'salutation',
      text: 'Hi {{name}},',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'message',
      text: '{{message}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: '{{actionLabel}}', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'sign-off',
      text: 'Thanks for reading,\n{{senderName}}',
    },
  ],
  footer: 'You are receiving this because you subscribed to these updates.',
  variables: [
    {
      name: 'headline',
      label: 'Subject line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'logo',
      label: 'Logo or photo (square, 160x160 or larger)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.IMAGE,
      default: 'https://placehold.co/160x160/09090B/FAFAFA/png?text=Logo',
    },
    {
      name: 'senderName',
      label: 'Your name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'senderRole',
      label: 'Who you are, in one line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'name',
      label: "Recipient's name",
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
    {
      name: 'message',
      label: 'Your message',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionLabel',
      label: 'Button label',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Take a look',
    },
    {
      name: 'actionUrl',
      label: 'Button link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'senderAddress',
      label: 'Postal address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: DASHBOARD_UNSUBSCRIBE_KEY,
      label: 'Unsubscribe link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_WAITLIST_INVITE_SPEC: DashboardStarterSpec = {
  slug: 'waitlist-invite',
  name: 'Waitlist invitation',
  description: 'A place has opened up, and it expires on a stated date.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{productName}} invitation is ready',
  preview: 'Your {{productName}} invitation is ready',
  brand: '{{productName}}',
  headline: 'You are in',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'intro',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'You joined the {{productName}} waitlist on {{joinedDate}}, and a place has opened up.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'claim-window',
      text: 'Claim it by {{expiryDate}}. After that the place goes to the next person waiting.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Claim your place', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'changed-mind',
      text: 'Changed your mind? Ignore this and the place is passed on. No need to reply.',
    },
  ],
  footer: 'You are receiving this because you joined the {{productName}} waitlist.',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'joinedDate',
      label: 'Joined the list on',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'the waitlist',
    },
    {
      name: 'expiryDate',
      label: 'Claim by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Claim link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'senderAddress',
      label: 'Postal address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: DASHBOARD_UNSUBSCRIBE_KEY,
      label: 'Unsubscribe link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_MARKETING_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_PRODUCT_ANNOUNCEMENT_SPEC,
  DASHBOARD_STARTER_ANNOUNCEMENT_SPEC,
  DASHBOARD_STARTER_WAITLIST_INVITE_SPEC,
]
