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

const DASHBOARD_STARTER_DONATION_RECEIPT_SPEC: DashboardStarterSpec = {
  slug: 'donation-receipt',
  name: 'Donation receipt',
  description:
    'A receipt for one gift, with the amount, the date and the tax statement a donor keeps.',
  category: DASHBOARD_STARTER_CATEGORIES.NONPROFIT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Receipt for your gift to {{charityName}}',
  preview: 'We received {{amount}} from you on {{donationDate}}. Keep this receipt for your tax records.',
  brand: '{{charityName}}',
  headline: 'Thank you for your gift',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'We received your gift of {{amount}} on {{donationDate}}. This email is your official receipt.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'gift',
      rows: [
        { label: 'Receipt number', value: '{{receiptNumber}}', mono: true },
        { label: 'Donor', value: '{{donorName}}' },
        { label: 'Amount', value: '{{amount}}' },
        { label: 'Date received', value: '{{donationDate}}' },
        { label: 'Designated for', value: '{{fundName}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'download',
      primary: { text: 'Download PDF receipt', href: '{{receiptUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'tax-statement',
      text: 'No goods or services were provided in exchange for this gift. {{charityName}} is a registered charity, number {{charityNumber}}. Please keep this receipt with your tax records.',
    },
  ],
  footer: 'You are receiving this because you made a gift to {{charityName}}.',
  variables: [
    {
      name: 'charityName',
      label: 'Charity name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'receiptNumber',
      label: 'Receipt number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'donorName',
      label: 'Donor name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'amount', label: 'Amount', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'donationDate',
      label: 'Date received',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'fundName',
      label: 'Designated for',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Where it is needed most',
    },
    {
      name: 'receiptUrl',
      label: 'PDF receipt link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'charityNumber',
      label: 'Registered charity number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_MONTHLY_GIFT_WELCOME_SPEC: DashboardStarterSpec = {
  slug: 'monthly-gift-welcome',
  name: 'Monthly donor welcome',
  description:
    'A welcome for a new monthly donor, with the amount, the first payment and what regular gifts pay for.',
  category: DASHBOARD_STARTER_CATEGORIES.NONPROFIT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Your monthly gift to {{charityName}} is set up',
  preview: '{{amount}} a month, starting {{firstPaymentDate}}. Here is the work regular gifts pay for.',
  brand: '{{charityName}}',
  headline: 'Thank you for giving every month',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your monthly gift is set up. Because it arrives every month, we can plan our work around it, and that makes it go further.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'gift',
      rows: [
        { label: 'Monthly gift', value: '{{amount}}' },
        { label: 'First payment', value: '{{firstPaymentDate}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'impact-intro',
      text: 'Here is some of the work regular gifts like yours pay for.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'impact',
      items: [
        { title: '{{impactTitle1}}', text: '{{impactText1}}' },
        { title: '{{impactTitle2}}', text: '{{impactText2}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'manage',
      primary: { text: 'Manage your gift', href: '{{manageUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'flexible',
      text: 'You can change or stop your gift from that page whenever you like.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'sign-off',
      text: 'With thanks from everyone at {{charityName}}',
    },
  ],
  footer: 'You are receiving this because you set up a monthly gift to {{charityName}}.',
  variables: [
    {
      name: 'impactTitle1',
      label: 'Impact 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Food parcels every week',
    },
    {
      name: 'impactText1',
      label: 'Impact 1 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Packed by volunteers and delivered to families across the area.',
    },
    {
      name: 'impactTitle2',
      label: 'Impact 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Advice that keeps people afloat',
    },
    {
      name: 'impactText2',
      label: 'Impact 2 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Free, confidential help with debt and housing.',
    },
    {
      name: 'charityName',
      label: 'Charity name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'amount',
      label: 'Monthly amount',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'firstPaymentDate',
      label: 'First payment date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'manageUrl',
      label: 'Manage gift link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_VOLUNTEER_SHIFT_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'volunteer-shift-confirmed',
  name: 'Volunteer shift confirmation',
  description:
    'A shift confirmation with the role, the time and place, who to ask for and what to bring.',
  category: DASHBOARD_STARTER_CATEGORIES.NONPROFIT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Confirmed: {{roleName}} on {{shiftDate}}',
  preview: '{{shiftTime}} at {{locationName}}. Ask for {{coordinatorName}} when you arrive.',
  brand: '{{charityName}}',
  headline: 'Your shift is confirmed',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for giving your time. Here is everything you need for the day.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{shiftMonth}}',
      day: '{{shiftDay}}',
      title: '{{roleName}}',
      text: '{{shiftTime}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'shift',
      rows: [
        { label: 'Where', value: '{{locationName}}, {{locationAddress}}' },
        { label: 'Ask for', value: '{{coordinatorName}}' },
        { label: 'Bring', value: '{{whatToBring}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'calendar',
      primary: { text: 'Add to calendar', href: '{{calendarUrl}}' },
      secondary: { text: 'I can no longer make it', href: '{{cancelUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'cover',
      text: 'If your plans change, let us know as early as you can so another volunteer can take the shift.',
    },
  ],
  footer: 'You are receiving this because you signed up to volunteer with {{charityName}}.',
  variables: [
    {
      name: 'charityName',
      label: 'Charity name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'roleName',
      label: 'Volunteer role',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'shiftDate',
      label: 'Shift date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'shiftMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'shiftDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'shiftTime',
      label: 'Start and finish time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'locationName',
      label: 'Place',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'locationAddress',
      label: 'Address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'coordinatorName',
      label: 'Who to ask for',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'whatToBring',
      label: 'What to bring',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Comfortable clothes, closed-toe shoes and a water bottle',
    },
    {
      name: 'calendarUrl',
      label: 'Add to calendar link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'cancelUrl',
      label: 'Cancel shift link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_FUNDRAISING_APPEAL_SPEC: DashboardStarterSpec = {
  slug: 'fundraising-appeal',
  name: 'Fundraising appeal',
  description:
    'An appeal told through one story, with progress towards the target and a button to give.',
  category: DASHBOARD_STARTER_CATEGORIES.NONPROFIT,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.BOLD,
  subject: '{{appealHeadline}}',
  preview: '{{raisedAmount}} raised of {{targetAmount}} so far. The appeal closes on {{closingDate}}.',
  brand: '{{charityName}}',
  headline: '{{appealHeadline}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'story',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{storyOpening}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.QUOTE,
      id: 'voice',
      text: '{{quoteText}}',
      cite: '{{quoteName}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'progress',
      rows: [
        { label: 'Raised so far', value: '{{raisedAmount}} of {{targetAmount}}' },
        { label: 'Supporters', value: '{{supporterCount}}' },
        { label: 'Appeal closes', value: '{{closingDate}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'ask',
      text: '{{askText}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'donate',
      primary: { text: 'Give to the appeal', href: '{{donateUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'sign-off',
      text: '{{senderName}}, {{senderRole}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'already-given',
      text: 'If you have already given to this appeal, thank you. There is nothing more you need to do.',
    },
  ],
  footer:
    'You are receiving this because you support {{charityName}} and agreed to hear about our appeals.',
  variables: [
    {
      name: 'charityName',
      label: 'Charity name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appealHeadline',
      label: 'Headline, also the subject line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyOpening',
      label: 'The story, in a short paragraph',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'quoteText',
      label: 'A quote from someone in the story',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'quoteName',
      label: 'Who said it',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'raisedAmount',
      label: 'Raised so far',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'targetAmount',
      label: 'Target',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'supporterCount',
      label: 'Number of supporters',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'closingDate',
      label: 'Appeal closes',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'askText',
      label: 'What a gift does, in a sentence or two',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'donateUrl',
      label: 'Donation link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'senderName',
      label: 'Signed by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'senderRole',
      label: 'Their role',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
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

export const DASHBOARD_STARTER_NONPROFIT_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_DONATION_RECEIPT_SPEC,
  DASHBOARD_STARTER_MONTHLY_GIFT_WELCOME_SPEC,
  DASHBOARD_STARTER_VOLUNTEER_SHIFT_CONFIRMED_SPEC,
  DASHBOARD_STARTER_FUNDRAISING_APPEAL_SPEC,
]
