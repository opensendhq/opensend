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

const DASHBOARD_STARTER_NOTIFICATION_SPEC: DashboardStarterSpec = {
  slug: 'notification',
  name: 'Notification',
  description:
    'Tells a person about one event: a headline, a line, a quote if there is one, and a link.',
  category: DASHBOARD_STARTER_CATEGORIES.NOTIFY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: '{{headline}}',
  preview: '{{headline}}',
  headline: '{{headline}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'message',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{body}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.QUOTE,
      id: 'quote',
      text: '{{quoteBody}}',
      cite: '{{quoteAuthor}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: '{{actionLabel}}', href: '{{actionUrl}}' },
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'headline',
      label: 'Headline',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'body', label: 'Body', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'quoteAuthor',
      label: 'Quoted from',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'quoteBody',
      label: 'Quoted text',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'actionLabel',
      label: 'Button label',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Open',
    },
    {
      name: 'actionUrl',
      label: 'Button link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because of your notification settings.',
    },
  ],
}

const DASHBOARD_STARTER_DIGEST_SPEC: DashboardStarterSpec = {
  slug: 'digest',
  name: 'Digest',
  description: 'A periodic summary of three things, with one link at the end.',
  category: DASHBOARD_STARTER_CATEGORIES.NOTIFY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: '{{periodLabel}} at {{productName}}',
  preview: '{{periodLabel}} at {{productName}}',
  brand: '{{productName}}',
  headline: '{{periodLabel}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'intro',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{intro}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'items',
      items: [
        { title: '{{itemTitle1}}', text: '{{itemBody1}}' },
        { title: '{{itemTitle2}}', text: '{{itemBody2}}' },
        { title: '{{itemTitle3}}', text: '{{itemBody3}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: '{{actionLabel}}', href: '{{actionUrl}}' },
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'productName',
      label: 'Product name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'periodLabel',
      label: 'Period',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'intro',
      label: 'Opening line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'itemTitle1',
      label: 'Item 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemBody1',
      label: 'Item 1 body',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'itemTitle2',
      label: 'Item 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'itemBody2',
      label: 'Item 2 body',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'itemTitle3',
      label: 'Item 3 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'itemBody3',
      label: 'Item 3 body',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '',
    },
    {
      name: 'actionLabel',
      label: 'Button label',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'See everything',
    },
    {
      name: 'actionUrl',
      label: 'Button link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you subscribed to updates.',
    },
  ],
}

const DASHBOARD_STARTER_BOOKING_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'booking-confirmed',
  name: 'Booking confirmation',
  description:
    'Confirms a booking with the date, the length and the place, and the time zone spelled out.',
  category: DASHBOARD_STARTER_CATEGORIES.NOTIFY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Confirmed: {{eventName}} on {{eventDate}}',
  preview: 'Confirmed: {{eventName}} on {{eventDate}}',
  headline: 'You are booked in',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{eventName}} with {{hostName}} is confirmed.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'details',
      rows: [
        { label: 'When', value: '{{eventDate}}, {{eventTime}} ({{timeZone}})' },
        { label: 'How long', value: '{{duration}}' },
        { label: 'Where', value: '{{location}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Add to calendar', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'change-lead',
      text: 'Need to change it?',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINK,
      id: 'reschedule',
      text: 'Reschedule or cancel',
      href: '{{rescheduleUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'change-tail',
      text: 'Please do it before {{eventDate}} if you can.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventTime',
      label: 'Time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'timeZone',
      label: 'Time zone',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'duration',
      label: 'Duration',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '30 minutes',
    },
    {
      name: 'location',
      label: 'Where',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Online',
    },
    {
      name: 'actionUrl',
      label: 'Add to calendar link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'rescheduleUrl',
      label: 'Reschedule link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you made a booking.',
    },
  ],
}

const DASHBOARD_STARTER_FEEDBACK_REQUEST_SPEC: DashboardStarterSpec = {
  slug: 'feedback-request',
  name: 'Feedback request',
  description:
    'Asks how one order, call or visit went, with a link to answer and an easy way to say no.',
  category: DASHBOARD_STARTER_CATEGORIES.NOTIFY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'How was {{subjectName}}?',
  preview: 'How was {{subjectName}}?',
  headline: 'How did we do?',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'You {{interactionVerb}} {{subjectName}} on {{interactionDate}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'ask',
      text: 'If you have two minutes, we would like to know how it went. It is read by a person, and it changes what we do next.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Leave feedback', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'opt-out',
      text: 'Would rather not? That is completely fine. This is the only time we will ask about this one.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'subjectName',
      label: 'What it is about',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interactionVerb',
      label: 'Verb',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'ordered',
    },
    {
      name: 'interactionDate',
      label: 'When',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Feedback link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because of a recent interaction.',
    },
  ],
}

export const DASHBOARD_STARTER_NOTIFY_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_NOTIFICATION_SPEC,
  DASHBOARD_STARTER_DIGEST_SPEC,
  DASHBOARD_STARTER_BOOKING_CONFIRMED_SPEC,
  DASHBOARD_STARTER_FEEDBACK_REQUEST_SPEC,
]
