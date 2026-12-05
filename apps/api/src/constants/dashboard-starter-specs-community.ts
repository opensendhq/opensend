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

const DASHBOARD_STARTER_COMMUNITY_WELCOME_SPEC: DashboardStarterSpec = {
  slug: 'community-welcome',
  name: 'Community welcome',
  description: 'A welcome for a new member, with the guidelines in short and two first steps.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMUNITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Welcome to {{communityName}}',
  preview: 'The guidelines in short, and two good ways to start.',
  brand: '{{communityName}}',
  headline: 'Welcome, {{firstName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'You are now a member of {{communityName}}. Here is how we look after each other, and a good way to start.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'guidelines-intro',
      text: 'Our guidelines, in short:',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'guidelines',
      items: [
        { title: 'Be kind, and assume good intent', text: 'Disagree with ideas, not with people.' },
        {
          title: 'Share, do not sell',
          text: 'Post your own work when it adds to a conversation, not as an advert.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINK,
      id: 'guidelines-link',
      text: 'Read the full guidelines',
      href: '{{guidelinesUrl}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'steps-intro',
      text: 'Good first steps:',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'first-steps',
      numbered: true,
      items: [
        { title: 'Introduce yourself', text: 'Tell us who you are and what brought you here.' },
        {
          title: 'Complete your profile',
          text: 'A photo and a line about you help other members recognise you.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'start',
      primary: { text: 'Introduce yourself', href: '{{introductionsUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'closing',
      text: 'See you soon,',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'signature',
      text: '{{hostName}}',
    },
  ],
  footer: 'You are receiving this because you joined {{communityName}}.',
  variables: [
    {
      name: 'communityName',
      label: 'Community name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'introductionsUrl',
      label: 'Introductions link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'guidelinesUrl',
      label: 'Guidelines link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'hostName',
      label: 'Signed by, name and role',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_MEETUP_ANNOUNCEMENT_SPEC: DashboardStarterSpec = {
  slug: 'meetup-announcement',
  name: 'Meetup announcement',
  description:
    'A meetup announcement for your list, with the date and place, what is on and a link to book a seat.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMUNITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.BOLD,
  subject: '{{meetupName}} on {{meetupDate}}',
  preview: '{{meetupTime}} at {{venueName}}. Here is what is on, and how to book a seat.',
  brand: '{{communityName}}',
  headline: '{{meetupName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{meetupIntro}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{meetupMonth}}',
      day: '{{meetupDay}}',
      title: '{{meetupTime}}',
      text: '{{venueName}}, {{venueAddress}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'programme-intro',
      text: 'What is on:',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'programme',
      items: [
        { title: '{{programmeTitle1}}', text: '{{programmeText1}}' },
        { title: '{{programmeTitle2}}', text: '{{programmeText2}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'book',
      primary: { text: 'Book a seat', href: '{{bookingUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'cancel',
      text: 'Space is limited. If you book and then cannot come, please cancel so the seat can go to someone on the waiting list.',
    },
  ],
  footer: 'You are receiving this because you joined the {{communityName}} mailing list.',
  variables: [
    {
      name: 'communityName',
      label: 'Community name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupName',
      label: 'Meetup name, also the headline',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupIntro',
      label: 'Introduction, a sentence or two',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'meetupTime',
      label: 'Start and finish time',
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
      name: 'programmeTitle1',
      label: 'Programme item 1',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'programmeText1',
      label: 'Programme item 1 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'programmeTitle2',
      label: 'Programme item 2',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'programmeText2',
      label: 'Programme item 2 details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'bookingUrl',
      label: 'Booking link',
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

const DASHBOARD_STARTER_COMMUNITY_DIGEST_SPEC: DashboardStarterSpec = {
  slug: 'community-digest',
  name: 'Community digest',
  description:
    'A weekly round-up of the threads members replied to most, with one link back to the community.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMUNITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.DARK,
  subject: 'This week in {{communityName}}: {{threadTitle1}}',
  preview: 'The four threads members replied to most this week.',
  brand: '{{communityName}}',
  eyebrow: '{{weekLabel}}',
  headline: 'Top threads this week',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'These are the conversations members replied to most since last week.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'threads',
      numbered: true,
      items: [
        { title: '{{threadTitle1}}', text: '{{threadSummary1}}' },
        { title: '{{threadTitle2}}', text: '{{threadSummary2}}' },
        { title: '{{threadTitle3}}', text: '{{threadSummary3}}' },
        { title: '{{threadTitle4}}', text: '{{threadSummary4}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'read',
      primary: { text: 'Read the threads', href: '{{communityUrl}}' },
    },
  ],
  footer: 'You get this digest once a week as a member of {{communityName}}.',
  footerLink: { text: 'Change how often you get this', href: '{{settingsUrl}}' },
  variables: [
    {
      name: 'communityName',
      label: 'Community name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'weekLabel',
      label: 'Week, such as Week of 26 October',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadTitle1',
      label: 'Thread 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadSummary1',
      label: 'Thread 1 line, such as who started it and how many replied',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadTitle2',
      label: 'Thread 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadSummary2',
      label: 'Thread 2 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadTitle3',
      label: 'Thread 3 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadSummary3',
      label: 'Thread 3 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadTitle4',
      label: 'Thread 4 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'threadSummary4',
      label: 'Thread 4 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'communityUrl',
      label: 'Community link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'settingsUrl',
      label: 'Notification settings link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_MEMBERSHIP_RENEWAL_SPEC: DashboardStarterSpec = {
  slug: 'membership-renewal',
  name: 'Membership renewal',
  description:
    'A reminder that a membership is ending, with the date, the renewal price and what it includes.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMUNITY,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Your {{communityName}} membership ends on {{expiryDate}}',
  preview: 'Renew for {{renewalPrice}} and everything carries on without a break.',
  brand: '{{communityName}}',
  headline: 'Your membership ends soon',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Renew before it ends and everything carries on without a break.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'membership',
      rows: [
        { label: 'Membership', value: '{{membershipType}}' },
        { label: 'Ends on', value: '{{expiryDate}}' },
        { label: 'Renewal price', value: '{{renewalPrice}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'includes-intro',
      text: 'Your membership includes:',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'benefits',
      items: [
        { title: '{{benefitTitle1}}', text: '{{benefitText1}}' },
        { title: '{{benefitTitle2}}', text: '{{benefitText2}}' },
        { title: '{{benefitTitle3}}', text: '{{benefitText3}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'renew',
      primary: { text: 'Renew membership', href: '{{renewUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'lapse',
      text: 'If you do not renew, your access stops when the membership ends. You are welcome to rejoin whenever you like.',
    },
  ],
  footer: 'You are receiving this because you are a member of {{communityName}}.',
  variables: [
    {
      name: 'benefitTitle1',
      label: 'Benefit 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Every member event',
    },
    {
      name: 'benefitText1',
      label: 'Benefit 1 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Meetups and workshops, free or at the member price.',
    },
    {
      name: 'benefitTitle2',
      label: 'Benefit 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'The members-only forum',
    },
    {
      name: 'benefitText2',
      label: 'Benefit 2 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Ask questions and share your work with other members.',
    },
    {
      name: 'benefitTitle3',
      label: 'Benefit 3 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'A say in how we run',
    },
    {
      name: 'benefitText3',
      label: 'Benefit 3 line',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'A vote at the annual meeting on plans for the year ahead.',
    },
    {
      name: 'communityName',
      label: 'Community name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'membershipType',
      label: 'Membership type',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'expiryDate',
      label: 'Membership end date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'renewalPrice',
      label: 'Renewal price',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'renewUrl',
      label: 'Renewal link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_COMMUNITY_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_COMMUNITY_WELCOME_SPEC,
  DASHBOARD_STARTER_MEETUP_ANNOUNCEMENT_SPEC,
  DASHBOARD_STARTER_COMMUNITY_DIGEST_SPEC,
  DASHBOARD_STARTER_MEMBERSHIP_RENEWAL_SPEC,
]
