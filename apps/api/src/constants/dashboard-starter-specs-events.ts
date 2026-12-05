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

const DASHBOARD_STARTER_EVENT_INVITATION_SPEC: DashboardStarterSpec = {
  slug: 'event-invitation',
  name: 'Event invitation',
  description:
    'A formal invitation with the date, the place and a one-click reply to accept or decline.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.CENTERED,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'You are invited: {{eventName}}',
  preview: '{{hostName}} would love you to join them on {{eventDate}}',
  brand: '{{hostName}}',
  headline: '{{eventName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{hostName}} would love you to join them. Here is everything you need, and one click to let them know.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'when-where',
      rows: [
        { label: 'When', value: '{{eventDate}}, {{eventTime}}' },
        { label: 'Where', value: '{{venueName}}, {{venueAddress}}' },
        { label: 'Dress', value: '{{dressCode}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'reply',
      primary: { text: 'I will be there', href: '{{acceptUrl}}' },
      secondary: { text: 'I cannot make it', href: '{{declineUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'reply-by',
      text: 'Please reply by {{replyBy}} so {{hostName}} can plan. You can change your answer from the same links later.',
    },
  ],
  footer: 'You are receiving this because {{hostName}} invited you.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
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
      name: 'venueName',
      label: 'Venue',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'venueAddress',
      label: 'Venue address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'dressCode',
      label: 'Dress code',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Smart casual',
    },
    {
      name: 'acceptUrl',
      label: 'Accept link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'declineUrl',
      label: 'Decline link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'replyBy',
      label: 'Reply by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_SAVE_THE_DATE_SPEC: DashboardStarterSpec = {
  slug: 'save-the-date',
  name: 'Save the date',
  description:
    'An early notice that leads with the date and the place, with a link to add it to a calendar.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.CENTERED,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'Save the date: {{eventName}} on {{eventDate}}',
  preview: 'Please keep {{eventDate}} free. A formal invitation will follow {{invitationTiming}}.',
  brand: '{{hostName}}',
  headline: '{{eventName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'date',
      month: '{{eventMonth}}',
      day: '{{eventDay}}',
      title: '{{eventDate}}',
      text: '{{eventLocation}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Please save the date. {{hostName}} wanted you to know early, so you can plan around it.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'invitation',
      text: 'A formal invitation with the full details and a way to reply will follow {{invitationTiming}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'calendar',
      primary: { text: 'Add to calendar', href: '{{calendarUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'no-reply',
      text: 'There is nothing to reply to yet. You can answer once the invitation arrives.',
    },
  ],
  footer: 'You are receiving this because you are on the guest list for {{eventName}}.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventLocation',
      label: 'Where',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'invitationTiming',
      label: 'When the invitation follows',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'nearer the time',
    },
    {
      name: 'calendarUrl',
      label: 'Add to calendar link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_RSVP_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'rsvp-confirmed',
  name: 'RSVP confirmed',
  description:
    'Confirms a reply to an invitation: the answer, the number of guests and a link to change it.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Reply received: {{eventName}}',
  preview: 'Your answer: {{rsvpAnswer}}. You can change it until {{changeBy}}.',
  brand: '{{hostName}}',
  headline: 'Thanks, {{guestName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your reply for {{eventName}} has gone to {{hostName}}. Here is what you sent.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'reply',
      rows: [
        { label: 'Your answer', value: '{{rsvpAnswer}}' },
        { label: 'Guests', value: '{{guestCount}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'date',
      month: '{{eventMonth}}',
      day: '{{eventDay}}',
      title: '{{eventName}}',
      text: '{{eventTime}}, {{venueName}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'change',
      primary: { text: 'Change your reply', href: '{{changeUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'change-by',
      text: 'You can change your answer or the number of guests until {{changeBy}}. After that, please write to {{hostName}} directly.',
    },
  ],
  footer: 'You are receiving this because you replied to an invitation from {{hostName}}.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'guestName',
      label: 'Guest name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDay',
      label: 'Day on the date tile',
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
      name: 'venueName',
      label: 'Venue',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'rsvpAnswer',
      label: 'Their answer',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'guestCount',
      label: 'Number of guests',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'changeUrl',
      label: 'Change reply link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'changeBy',
      label: 'Changes allowed until',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'the day before the event',
    },
  ],
}

const DASHBOARD_STARTER_EVENT_REMINDER_SPEC: DashboardStarterSpec = {
  slug: 'event-reminder',
  name: 'Event reminder',
  description:
    'A reminder before the day with the time, the place and directions, and a link for anyone who cannot come.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Reminder: {{eventName}} on {{eventDate}}',
  preview: '{{venueName}}, {{eventTime}}. Here is how to get there.',
  brand: '{{hostName}}',
  headline: 'See you on {{eventDate}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your place is confirmed. The time, the place and directions are below.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'date',
      month: '{{eventMonth}}',
      day: '{{eventDay}}',
      title: '{{eventName}}',
      text: 'Starts at {{eventTime}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'where',
      rows: [
        { label: 'Where', value: '{{venueName}}, {{venueAddress}}' },
        { label: 'Getting there', value: '{{directions}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'route',
      primary: { text: 'Get directions', href: '{{directionsUrl}}' },
      secondary: { text: 'I can no longer come', href: '{{cancelUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'plans-change',
      text: 'If your plans change, please use the link above so your place can go to someone else.',
    },
  ],
  footer: 'You are receiving this because you have a place at {{eventName}}.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventTime',
      label: 'Start time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'venueName',
      label: 'Venue',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'venueAddress',
      label: 'Venue address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'directions',
      label: 'Getting there',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'directionsUrl',
      label: 'Map link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'cancelUrl',
      label: 'Cancel link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_INVITATION_REQUEST_RECEIVED_SPEC: DashboardStarterSpec = {
  slug: 'invitation-request-received',
  name: 'Invitation request received',
  description:
    'Confirms a request for an invitation, shows where it stands and says when the answer will come.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.DARK,
  subject: 'Request received: {{eventName}}',
  preview: 'You will hear from {{hostName}} by {{decisionBy}}.',
  brand: '{{hostName}}',
  headline: 'Your request is in',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thanks for asking to join {{eventName}} on {{eventDate}}. Places are limited, so every request is read before invitations go out.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'progress',
      steps: ['Received', 'In review', 'Answer'],
      current: 0,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'timing',
      text: 'You will hear from {{hostName}} by {{decisionBy}}, whether or not there is a place for you.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'meantime',
      text: 'There is nothing else you need to do in the meantime.',
    },
  ],
  footer: 'You are receiving this because you asked {{hostName}} for an invitation.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'decisionBy',
      label: 'Answer by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_INVITATION_REQUEST_APPROVED_SPEC: DashboardStarterSpec = {
  slug: 'invitation-request-approved',
  name: 'Invitation request approved',
  description:
    'Says yes to a request for an invitation, with a personal access code and a date to confirm by.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.BOLD,
  subject: 'Approved: your place at {{eventName}}',
  preview: 'Here is your personal access code. Please confirm by {{confirmBy}}.',
  brand: '{{hostName}}',
  headline: 'There is a place for you',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your request to join {{eventName}} has been approved. Confirm your place by {{confirmBy}} with the personal access code below.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CODE,
      id: 'access-code',
      code: '{{accessCode}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'date',
      month: '{{eventMonth}}',
      day: '{{eventDay}}',
      title: '{{eventName}}',
      text: '{{eventTime}}, {{venueName}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'confirm',
      primary: { text: 'Confirm your place', href: '{{confirmUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'personal',
      text: 'The code works once and only for you, so please do not share it. A place not confirmed by {{confirmBy}} goes to the next person waiting.',
    },
  ],
  footer: 'You are receiving this because you asked {{hostName}} for an invitation.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'eventDay',
      label: 'Day on the date tile',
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
      name: 'venueName',
      label: 'Venue',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'accessCode',
      label: 'Access code',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'confirmUrl',
      label: 'Confirm link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'confirmBy',
      label: 'Confirm by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_INVITATION_REQUEST_DECLINED_SPEC: DashboardStarterSpec = {
  slug: 'invitation-request-declined',
  name: 'Invitation request declined',
  description: 'A kind no to a request for an invitation, with the option to join the waitlist.',
  category: DASHBOARD_STARTER_CATEGORIES.EVENTS,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your request for {{eventName}}',
  preview: 'The guest list is full this time, but you can join the waitlist.',
  brand: '{{hostName}}',
  headline: 'Thank you for asking',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'There were more requests for {{eventName}} than places, and {{hostName}} cannot offer you one this time.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'waitlist',
      text: 'Places sometimes open up when plans change. If one does, people on the waitlist hear first, in the order they joined.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'join',
      primary: { text: 'Join the waitlist', href: '{{waitlistUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'no-action',
      text: 'If you would rather not, there is nothing you need to do. {{hostName}} would be glad to see you at a future event.',
    },
  ],
  footer: 'You are receiving this because you asked {{hostName}} for an invitation.',
  variables: [
    { name: 'hostName', label: 'Host', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'eventName',
      label: 'Event name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'waitlistUrl',
      label: 'Waitlist link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_EVENTS_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_EVENT_INVITATION_SPEC,
  DASHBOARD_STARTER_SAVE_THE_DATE_SPEC,
  DASHBOARD_STARTER_RSVP_CONFIRMED_SPEC,
  DASHBOARD_STARTER_EVENT_REMINDER_SPEC,
  DASHBOARD_STARTER_INVITATION_REQUEST_RECEIVED_SPEC,
  DASHBOARD_STARTER_INVITATION_REQUEST_APPROVED_SPEC,
  DASHBOARD_STARTER_INVITATION_REQUEST_DECLINED_SPEC,
]
