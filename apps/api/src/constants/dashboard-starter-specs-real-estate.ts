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

const DASHBOARD_STARTER_NEW_LISTING_MATCH_SPEC: DashboardStarterSpec = {
  slug: 'new-listing-match',
  name: 'New property listing',
  description: 'A new property that matches a saved search, with a photo, the price and the rooms.',
  category: DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'New match for your search: {{listingAddress}}',
  preview: '{{rooms}}, asking {{listingPrice}}.',
  brand: '{{agencyName}}',
  headline: '{{listingAddress}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'A new listing matches your saved search: {{searchName}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.IMAGE,
      id: 'photo',
      src: '{{listingPhoto}}',
      alt: 'Photo of the property',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'summary',
      text: '{{listingSummary}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'facts',
      rows: [
        { label: 'Asking price', value: '{{listingPrice}}' },
        { label: 'Rooms', value: '{{rooms}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'listing',
      primary: { text: 'View the listing', href: '{{listingUrl}}' },
      secondary: { text: 'Book a viewing', href: '{{viewingUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'alerts',
      text: 'We send one of these each time a new home matches your search.',
    },
  ],
  footer: 'You are receiving this because you saved a search with {{agencyName}}.',
  footerLink: { text: 'Change your saved search', href: '{{searchUrl}}' },
  variables: [
    {
      name: 'agencyName',
      label: 'Agency name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'searchName',
      label: 'Saved search name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'listingAddress',
      label: 'Property address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'listingPhoto',
      label: 'Listing photo (1200x800 or wider)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.IMAGE,
      default: null,
    },
    {
      name: 'listingSummary',
      label: 'One-line description',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'listingPrice',
      label: 'Asking price',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'rooms',
      label: 'Rooms (3 bedrooms, 2 bathrooms)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'listingUrl',
      label: 'Listing link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'viewingUrl',
      label: 'Book a viewing link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'searchUrl',
      label: 'Saved search link',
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
      label: 'Unsubscribe link, filled in by broadcasts and automations',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: '',
    },
  ],
}

const DASHBOARD_STARTER_VIEWING_BOOKED_SPEC: DashboardStarterSpec = {
  slug: 'viewing-booked',
  name: 'Property viewing confirmation',
  description:
    'Confirms a property viewing with the address, the agent meeting you and a reschedule link.',
  category: DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'Your viewing of {{propertyAddress}} on {{viewingDate}}',
  preview: '{{agentName}} will meet you there at {{viewingTime}}.',
  brand: '{{agencyName}}',
  headline: 'Your viewing is booked',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{agentName}} will meet you at the property and show you around. Bring any questions about the home or the area.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{viewingMonth}}',
      day: '{{viewingDay}}',
      title: '{{viewingDate}} at {{viewingTime}}',
      text: '{{propertyAddress}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'calendar',
      primary: { text: 'Add to calendar', href: '{{calendarUrl}}' },
      secondary: { text: 'Reschedule', href: '{{rescheduleUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'late',
      text: 'Running late or cannot make it? Call {{agentName}} on {{agentPhone}} so the owner is not kept waiting.',
    },
  ],
  footer: 'You are receiving this because you booked a viewing with {{agencyName}}.',
  variables: [
    {
      name: 'agencyName',
      label: 'Agency name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'agentName',
      label: 'Agent name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'propertyAddress',
      label: 'Property address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'viewingDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'viewingMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'viewingDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'viewingTime',
      label: 'Time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'calendarUrl',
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
      name: 'agentPhone',
      label: 'Agent phone',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_OFFER_UPDATE_SPEC: DashboardStarterSpec = {
  slug: 'offer-update',
  name: 'Property offer accepted',
  description: 'Tells a buyer their offer was accepted, with a progress track and the next steps.',
  category: DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your offer on {{propertyAddress}} has been accepted',
  preview: 'The seller has agreed to {{offerAmount}}. Here is what happens next.',
  brand: '{{agencyName}}',
  headline: 'Your offer has been accepted',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'The seller of {{propertyAddress}} has agreed to your offer of {{offerAmount}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'progress',
      steps: ['Offer made', 'Accepted', 'Legal work', 'Moving day'],
      current: 1,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'next',
      text: 'The legal work comes next. Two things help it start quickly.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'next-steps',
      numbered: true,
      items: [
        {
          title: 'Choose a solicitor or conveyancer',
          text: 'Send us their details and we will pass on everything they need.',
        },
        {
          title: 'Tell your lender',
          text: 'If you are buying with a mortgage, let them know the offer was accepted so they can arrange a valuation.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'solicitor',
      primary: { text: 'Send solicitor details', href: '{{solicitorUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'questions',
      text: 'Questions about what happens next? Call {{agentName}} on {{agentPhone}}.',
    },
  ],
  footer: 'You are receiving this because you made an offer through {{agencyName}}.',
  variables: [
    {
      name: 'agencyName',
      label: 'Agency name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'propertyAddress',
      label: 'Property address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'offerAmount',
      label: 'Offer amount',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'solicitorUrl',
      label: 'Solicitor details link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'agentName',
      label: 'Agent name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'agentPhone',
      label: 'Agent phone',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_OPEN_HOUSE_INVITATION_SPEC: DashboardStarterSpec = {
  slug: 'open-house-invitation',
  name: 'Open house invitation',
  description:
    'Invites buyers to an open house, with the time window, the address and a reply link.',
  category: DASHBOARD_STARTER_CATEGORIES.REAL_ESTATE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.BOLD,
  subject: 'Open house on {{openHouseDate}}: {{propertyAddress}}',
  preview: 'Drop in any time between {{startTime}} and {{endTime}}.',
  brand: '{{agencyName}}',
  headline: 'Open house at {{propertyAddress}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{propertySummary}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{openHouseMonth}}',
      day: '{{openHouseDay}}',
      title: '{{startTime}} to {{endTime}}',
      text: '{{openHouseDate}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'price',
      rows: [{ label: 'Asking price', value: '{{listingPrice}}' }],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'drop-in',
      text: 'Come and look around, no appointment needed. {{agentName}} will be there to show you the home and answer questions.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'reply',
      primary: { text: 'I will be there', href: '{{replyUrl}}' },
      secondary: { text: 'See the full listing', href: '{{listingUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'private-viewing',
      text: 'Cannot make it? Reply to this email and we will arrange a private viewing at a time that suits you.',
    },
  ],
  footer: 'You are receiving this because you asked {{agencyName}} to tell you about homes for sale.',
  variables: [
    {
      name: 'agencyName',
      label: 'Agency name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'propertyAddress',
      label: 'Property address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'propertySummary',
      label: 'One-line description',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'openHouseDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'openHouseMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'openHouseDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'startTime',
      label: 'Opens at',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'endTime',
      label: 'Closes at',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'listingPrice',
      label: 'Asking price',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'agentName',
      label: 'Agent hosting it',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'replyUrl',
      label: 'Reply link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'listingUrl',
      label: 'Listing link',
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
      label: 'Unsubscribe link, filled in by broadcasts and automations',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: '',
    },
  ],
}

export const DASHBOARD_STARTER_REAL_ESTATE_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_NEW_LISTING_MATCH_SPEC,
  DASHBOARD_STARTER_VIEWING_BOOKED_SPEC,
  DASHBOARD_STARTER_OFFER_UPDATE_SPEC,
  DASHBOARD_STARTER_OPEN_HOUSE_INVITATION_SPEC,
]
