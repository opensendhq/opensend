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

const DASHBOARD_STARTER_TRIP_ITINERARY_SPEC: DashboardStarterSpec = {
  slug: 'trip-itinerary',
  name: 'Travel itinerary',
  description:
    'Every leg of a trip in date order, with the times and references a traveller is asked for.',
  category: DASHBOARD_STARTER_CATEGORIES.TRAVEL,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Your itinerary for {{destination}}',
  preview: '{{tripDates}}, booking {{bookingReference}}. Every leg of your trip in one place.',
  brand: '{{companyName}}',
  eyebrow: 'Booking {{bookingReference}}',
  headline: 'Your trip to {{destination}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Here is your trip from start to finish, {{tripDates}}. Each leg lists the times and references you may be asked for on the way.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'legs',
      numbered: true,
      items: [
        { title: '{{leg1Date}}: {{leg1Title}}', text: '{{leg1Detail}}' },
        { title: '{{leg2Date}}: {{leg2Title}}', text: '{{leg2Detail}}' },
        { title: '{{leg3Date}}: {{leg3Title}}', text: '{{leg3Detail}}' },
        { title: '{{leg4Date}}: {{leg4Title}}', text: '{{leg4Detail}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'trip',
      primary: { text: 'View your trip', href: '{{tripUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'local-times',
      text: 'All times are local. If anything changes, we will email you and update your trip page.',
    },
  ],
  footer: 'You are receiving this because you booked a trip with {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Travel company',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'bookingReference',
      label: 'Booking reference',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'destination',
      label: 'Destination',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'tripDates',
      label: 'Trip dates',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg1Date',
      label: 'Leg 1 date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg1Title',
      label: 'Leg 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg1Detail',
      label: 'Leg 1 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg2Date',
      label: 'Leg 2 date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg2Title',
      label: 'Leg 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg2Detail',
      label: 'Leg 2 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg3Date',
      label: 'Leg 3 date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg3Title',
      label: 'Leg 3 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg3Detail',
      label: 'Leg 3 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg4Date',
      label: 'Leg 4 date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg4Title',
      label: 'Leg 4 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'leg4Detail',
      label: 'Leg 4 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'tripUrl',
      label: 'Trip page link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_CHECK_IN_OPEN_SPEC: DashboardStarterSpec = {
  slug: 'check-in-open',
  name: 'Flight check-in',
  description:
    'Says online check-in is open, with the flight, the baggage allowance and the time check-in closes.',
  category: DASHBOARD_STARTER_CATEGORIES.TRAVEL,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.DARK,
  subject: 'Check-in is open for your flight to {{arrivalCity}}',
  preview: 'Flight {{flightNumber}} on {{departureDate}}. Online check-in closes {{checkInCloses}}.',
  brand: '{{airlineName}}',
  headline: 'Check-in is open',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'You can now check in for your flight to {{arrivalCity}}. Choose your seat and get your boarding pass in one go.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'flight',
      rows: [
        { label: 'Booking reference', value: '{{bookingReference}}', mono: true },
        { label: 'Flight', value: '{{flightNumber}}, {{departureCity}} to {{arrivalCity}}' },
        { label: 'Departs', value: '{{departureDate}} at {{departureTime}}' },
        { label: 'Check-in closes', value: '{{checkInCloses}}' },
        { label: 'Cabin bag', value: '{{cabinBag}}' },
        { label: 'Checked bag', value: '{{checkedBag}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'check-in',
      primary: { text: 'Check in now', href: '{{checkInUrl}}' },
      secondary: { text: 'Add a bag', href: '{{manageBookingUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'airport',
      text: 'Bag drop closes {{bagDropCloses}} before departure. Bring the passport or ID you booked with.',
    },
  ],
  footer: 'You are receiving this because you have a flight booked with {{airlineName}}.',
  variables: [
    {
      name: 'airlineName',
      label: 'Airline',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'bookingReference',
      label: 'Booking reference',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'flightNumber',
      label: 'Flight number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureCity',
      label: 'Departure airport',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'arrivalCity',
      label: 'Destination',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureDate',
      label: 'Departure date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureTime',
      label: 'Departure time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInCloses',
      label: 'Online check-in closes',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'cabinBag',
      label: 'Cabin bag allowance',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkedBag',
      label: 'Checked bag allowance',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'checkInUrl',
      label: 'Check-in link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'manageBookingUrl',
      label: 'Manage booking link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'bagDropCloses',
      label: 'Bag drop closes, before departure',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '60 minutes',
    },
  ],
}

const DASHBOARD_STARTER_BOOKING_CHANGED_SPEC: DashboardStarterSpec = {
  slug: 'booking-changed',
  name: 'Travel schedule change',
  description:
    'A schedule change with the original and new times, and a choice to accept or ask for another option.',
  category: DASHBOARD_STARTER_CATEGORIES.TRAVEL,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{journeyName}} has a new time',
  preview: 'Now {{newTime}}. Accept it or ask for a different option by {{respondBy}}.',
  brand: '{{companyName}}',
  eyebrow: 'Booking {{bookingReference}}',
  headline: 'Your travel time has changed',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'The time of your {{journeyName}} has changed. Everything else on your booking stays as it was.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'times',
      rows: [
        { label: 'Original time', value: '{{oldTime}}' },
        { label: 'New time', value: '{{newTime}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'reason',
      text: '{{changeReason}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'deadline',
      title: 'Please reply by {{respondBy}}',
      text: 'If the new time does not suit you, ask for a different option and we will come back to you with alternatives.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'respond',
      primary: { text: 'Accept the new time', href: '{{acceptUrl}}' },
      secondary: { text: 'Ask for a different option', href: '{{changeUrl}}' },
    },
  ],
  footer: 'You are receiving this because you have a booking with {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Airline or travel company',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'bookingReference',
      label: 'Booking reference',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'journeyName',
      label: 'Journey, such as flight to Lisbon',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'oldTime',
      label: 'Original date and time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'newTime',
      label: 'New date and time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'changeReason',
      label: 'Why it changed',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'This is a timetable change, and it applies to everyone booked on this departure.',
    },
    {
      name: 'acceptUrl',
      label: 'Accept change link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'changeUrl',
      label: 'Ask for a change link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'respondBy',
      label: 'Reply by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_TRIP_STARTS_SOON_SPEC: DashboardStarterSpec = {
  slug: 'trip-starts-soon',
  name: 'Trip reminder',
  description:
    'A reminder before departure, with when and where the trip starts and a checklist of documents.',
  category: DASHBOARD_STARTER_CATEGORIES.TRAVEL,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Before you leave for {{destination}}',
  preview: 'You leave on {{departureDate}}. Here are the documents to pack.',
  brand: '{{companyName}}',
  headline: 'Nearly time to go',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your trip to {{destination}} starts soon. Here is when and where it begins.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'departure',
      month: '{{departureMonth}}',
      day: '{{departureDay}}',
      title: 'Departs {{departureTime}}',
      text: '{{departurePlace}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'checklist-intro',
      text: 'Before you leave, check you have these with you. A missing document is far easier to sort out now than at the airport.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'documents',
      items: [
        {
          title: 'Passport or ID card',
          text: 'It must be valid for the whole trip, and some countries want six months left on it when you arrive.',
        },
        {
          title: 'Visa or entry permit',
          text: 'Check the entry rules for your destination and nationality before you go.',
        },
        {
          title: 'Travel insurance',
          text: 'Your policy number and the emergency phone line, saved on your phone.',
        },
        {
          title: 'Booking confirmations',
          text: 'Your booking reference is {{bookingReference}}. Keep it to hand for check-in and the hotel.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'trip',
      primary: { text: 'View your trip', href: '{{tripUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'contact',
      title: 'While you are away',
      text: 'If anything goes wrong on the trip, call us on {{emergencyPhone}}. Until then, reply to this email with any questions.',
    },
  ],
  footer: 'You are receiving this because you have a trip booked with {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Travel company',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'destination',
      label: 'Destination',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureDate',
      label: 'Departure date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departureTime',
      label: 'Departure time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'departurePlace',
      label: 'Departure airport or station',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'bookingReference',
      label: 'Booking reference',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'tripUrl',
      label: 'Trip page link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'emergencyPhone',
      label: 'Phone number while away',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_TRAVEL_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_TRIP_ITINERARY_SPEC,
  DASHBOARD_STARTER_CHECK_IN_OPEN_SPEC,
  DASHBOARD_STARTER_BOOKING_CHANGED_SPEC,
  DASHBOARD_STARTER_TRIP_STARTS_SOON_SPEC,
]
