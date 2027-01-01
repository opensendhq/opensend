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

const DASHBOARD_STARTER_TABLE_RESERVATION_SPEC: DashboardStarterSpec = {
  slug: 'table-reservation',
  name: 'Restaurant reservation',
  description: 'Confirms a table booking with the party size, the time and the cancellation terms.',
  category: DASHBOARD_STARTER_CATEGORIES.HOSPITALITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.DARK,
  subject: 'Your table at {{restaurantName}} on {{reservationDate}}',
  preview: 'A table for {{partySize}} at {{reservationTime}}, under the name {{guestName}}.',
  brand: '{{restaurantName}}',
  headline: 'Your table is booked',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'The booking is under the name {{guestName}}. Give it when you arrive and we will show you to your table.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{reservationMonth}}',
      day: '{{reservationDay}}',
      title: '{{reservationDate}} at {{reservationTime}}',
      text: '{{restaurantAddress}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'booking',
      rows: [
        { label: 'Party size', value: '{{partySize}}' },
        { label: 'Reference', value: '{{reservationRef}}', mono: true },
        { label: 'Cancellation', value: '{{cancellationTerms}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'manage',
      primary: { text: 'Change or cancel', href: '{{manageUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'late',
      text: 'Running late? Call us on {{restaurantPhone}} and we will do our best to keep your table.',
    },
  ],
  footer: 'You are receiving this because you booked a table at {{restaurantName}}.',
  variables: [
    {
      name: 'restaurantName',
      label: 'Restaurant',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'guestName',
      label: 'Name on the booking',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'partySize',
      label: 'Party size',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reservationDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reservationMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reservationDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reservationTime',
      label: 'Time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'restaurantAddress',
      label: 'Restaurant address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reservationRef',
      label: 'Booking reference',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'cancellationTerms',
      label: 'Cancellation terms',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Free until 24 hours before your booking',
    },
    {
      name: 'manageUrl',
      label: 'Change or cancel link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'restaurantPhone',
      label: 'Restaurant phone',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_STAY_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'stay-confirmed',
  name: 'Hotel booking confirmation',
  description: 'A hotel booking confirmation with the dates, the room and the confirmation number.',
  category: DASHBOARD_STARTER_CATEGORIES.HOSPITALITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'Your stay at {{hotelName}} is confirmed',
  preview: '{{checkInDate}} to {{checkOutDate}}. Confirmation number {{confirmationNumber}}.',
  brand: '{{hotelName}}',
  headline: 'Your room is reserved',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for booking with us, {{guestName}}. Keep this email: the confirmation number is all we need at the desk.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'stay',
      rows: [
        { label: 'Confirmation number', value: '{{confirmationNumber}}', mono: true },
        { label: 'Check-in', value: '{{checkInDate}}, from {{checkInTime}}' },
        { label: 'Check-out', value: '{{checkOutDate}}, by {{checkOutTime}}' },
        { label: 'Room', value: '{{roomType}}' },
        { label: 'Guests', value: '{{guestCount}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'manage',
      primary: { text: 'Manage your booking', href: '{{manageUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'changes',
      text: 'Plans changed? You can change or cancel from the link above, within the terms of the rate you booked.',
    },
  ],
  footer: 'You are receiving this because you booked a stay at {{hotelName}}.',
  variables: [
    {
      name: 'hotelName',
      label: 'Hotel name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'guestName',
      label: 'Name on the booking',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'confirmationNumber',
      label: 'Confirmation number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInDate',
      label: 'Check-in date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInTime',
      label: 'Check-in from',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '3:00 pm',
    },
    {
      name: 'checkOutDate',
      label: 'Check-out date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkOutTime',
      label: 'Check-out by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '11:00 am',
    },
    { name: 'roomType', label: 'Room', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'guestCount',
      label: 'Guests (2 adults)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'manageUrl',
      label: 'Manage booking link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_BEFORE_YOU_ARRIVE_SPEC: DashboardStarterSpec = {
  slug: 'before-you-arrive',
  name: 'Hotel pre-arrival',
  description:
    'A pre-arrival email with check-in and parking details, and a link to send special requests.',
  category: DASHBOARD_STARTER_CATEGORIES.HOSPITALITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Before you arrive on {{checkInDate}}',
  preview: 'Your room is ready from {{checkInTime}}. Here is how to find us and where to park.',
  brand: '{{hotelName}}',
  eyebrow: 'Arriving {{checkInDate}}',
  headline: 'Before you arrive',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your room will be ready from {{checkInTime}}. Here is what to know before you set off.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'arrival',
      items: [
        { title: 'Address', text: '{{hotelAddress}}' },
        { title: 'Parking', text: '{{parkingNote}}' },
        { title: 'Checking in', text: '{{checkInNote}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINK,
      id: 'directions',
      text: 'Get directions',
      href: '{{directionsUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'requests',
      title: 'Special requests',
      text: 'Need an early check-in or a cot in the room? Tell us before you travel and we will do our best.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'request',
      primary: { text: 'Send a request', href: '{{requestsUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'questions',
      text: 'Questions before you travel? Reply to this email and the front desk will answer.',
    },
  ],
  footer: 'You are receiving this because you have a booking at {{hotelName}}.',
  variables: [
    {
      name: 'hotelName',
      label: 'Hotel name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInDate',
      label: 'Check-in date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInTime',
      label: 'Check-in from',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '3:00 pm',
    },
    {
      name: 'hotelAddress',
      label: 'Hotel address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'parkingNote',
      label: 'Parking',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Guests can park on site. Give your registration number at the front desk when you check in.',
    },
    {
      name: 'checkInNote',
      label: 'How check-in works',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Come to the front desk with photo ID for each adult on the booking.',
    },
    {
      name: 'directionsUrl',
      label: 'Directions link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'requestsUrl',
      label: 'Special requests link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_REVIEW_YOUR_STAY_SPEC: DashboardStarterSpec = {
  slug: 'review-your-stay',
  name: 'Hotel review request',
  description: 'A short request for a review after checkout, with one link to write it.',
  category: DASHBOARD_STARTER_CATEGORIES.HOSPITALITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'How was your stay at {{hotelName}}?',
  preview: 'A few words from you help the next guest decide.',
  brand: '{{hotelName}}',
  eyebrow: '{{stayDates}}',
  headline: 'How was your stay?',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for staying with us, {{guestName}}. We read every review, and so do the guests deciding whether to book.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'ask',
      text: 'Tell us what worked and what did not. A few lines are as useful as a long review.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'review',
      primary: { text: 'Write a review', href: '{{reviewUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'private',
      text: 'If something was not right, reply to this email and we will look into it. This is the only time we will ask about this stay.',
    },
  ],
  footer: 'You are receiving this because you stayed at {{hotelName}}.',
  variables: [
    {
      name: 'hotelName',
      label: 'Hotel name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'guestName',
      label: 'Guest first name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'stayDates',
      label: 'Stay dates (12 to 15 November)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reviewUrl',
      label: 'Review link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_HOSPITALITY_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_TABLE_RESERVATION_SPEC,
  DASHBOARD_STARTER_STAY_CONFIRMED_SPEC,
  DASHBOARD_STARTER_BEFORE_YOU_ARRIVE_SPEC,
  DASHBOARD_STARTER_REVIEW_YOUR_STAY_SPEC,
]
