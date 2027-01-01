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

const DASHBOARD_STARTER_NEWSLETTER_SPEC: DashboardStarterSpec = {
  slug: 'newsletter',
  name: 'Newsletter',
  description:
    'One lead story with a picture, three short ones with a link each, and the unsubscribe link.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: '{{headline}}',
  preview: 'Also in this issue: {{storyTitle1}}, {{storyTitle2}} and {{storyTitle3}}.',
  brand: '{{newsletterName}}',
  eyebrow: '{{issueLabel}}',
  headline: '{{headline}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.IMAGE,
      id: 'hero-image',
      src: '{{heroImage}}',
      alt: 'Picture of the lead story',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lead',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{lead}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Read the whole story', href: '{{readMoreUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'stories-intro',
      text: 'Also in this issue:',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'stories',
      items: [
        { title: '{{storyTitle1}}', text: '{{storyText1}}', href: '{{storyUrl1}}' },
        { title: '{{storyTitle2}}', text: '{{storyText2}}', href: '{{storyUrl2}}' },
        { title: '{{storyTitle3}}', text: '{{storyText3}}', href: '{{storyUrl3}}' },
      ],
    },
  ],
  footer: 'You are receiving this because you signed up for {{newsletterName}}.',
  variables: [
    {
      name: 'newsletterName',
      label: 'Newsletter name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'issueLabel',
      label: 'Issue, such as Issue 12, May 2027',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'headline',
      label: 'Headline of the lead story, also the subject',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'heroImage',
      label: 'Picture of the lead story (1200x600 or wider)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.IMAGE,
      default: null,
    },
    {
      name: 'lead',
      label: 'First lines of the lead story',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'readMoreUrl',
      label: 'Link to the lead story',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'storyTitle1',
      label: 'Story 1 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyText1',
      label: 'Story 1 in a sentence',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyUrl1',
      label: 'Story 1 link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'storyTitle2',
      label: 'Story 2 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyText2',
      label: 'Story 2 in a sentence',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyUrl2',
      label: 'Story 2 link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'storyTitle3',
      label: 'Story 3 title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyText3',
      label: 'Story 3 in a sentence',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'storyUrl3',
      label: 'Story 3 link',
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

const DASHBOARD_STARTER_PRODUCT_ANNOUNCEMENT_SPEC: DashboardStarterSpec = {
  slug: 'product-announcement',
  name: 'Product announcement',
  description:
    'A release note with a cover picture, a headline, three numbered changes and a link to the full entry.',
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
      default: null,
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
      default: null,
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
  description:
    'Tells somebody on a waitlist that a place is free, with one button and the last day to claim it.',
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
      default: 'an earlier date',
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

const DASHBOARD_STARTER_ABANDONED_CART_SPEC: DashboardStarterSpec = {
  slug: 'abandoned-cart',
  name: 'Abandoned cart',
  description:
    'Shows a shopper what is still in the cart, with the prices, the total and a button to finish.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.BOLD,
  subject: 'You left something in your cart',
  preview: 'Your cart at {{merchantName}} is saved, so you can pick up where you left off.',
  brand: '{{merchantName}}',
  headline: 'Your cart is still here',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, you left a few things in your cart at {{merchantName}}. We saved it, so you can pick up where you left off.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS,
      id: 'cart',
      items: [
        { name: '{{itemName1}}', detail: '{{itemDetail1}}', amount: '{{itemPrice1}}' },
        { name: '{{itemName2}}', detail: '{{itemDetail2}}', amount: '{{itemPrice2}}' },
      ],
      total: { label: 'Total so far', value: '{{cartTotal}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Finish your order', href: '{{cartUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'delivery',
      title: 'Delivery and returns',
      text: '{{deliveryNote}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'help',
      text: 'Not sure about something? Reply to this email and we will help. What is in a cart is not reserved, so it can sell out.',
    },
  ],
  footer: 'You are receiving this because you started an order at {{merchantName}}.',
  variables: [
    {
      name: 'merchantName',
      label: 'Store name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
    {
      name: 'itemName1',
      label: 'Item 1',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemDetail1',
      label: 'Item 1, size or quantity',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemPrice1',
      label: 'Price 1',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemName2',
      label: 'Item 2',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemDetail2',
      label: 'Item 2, size or quantity',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemPrice2',
      label: 'Price 2',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'cartTotal',
      label: 'Total',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'cartUrl',
      label: 'Cart link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'deliveryNote',
      label: 'Delivery and returns, in a sentence or two',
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
      label: 'Unsubscribe link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_WIN_BACK_SPEC: DashboardStarterSpec = {
  slug: 'win-back',
  name: 'Win-back',
  description:
    'Writes to a customer who has not been back for a while: what is new, and a code with its last day.',
  category: DASHBOARD_STARTER_CATEGORIES.MARKETING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.MARKETING,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'It has been a while',
  preview: 'What is new at {{companyName}}, and {{offer}} until {{expiryDate}}.',
  brand: '{{companyName}}',
  headline: 'It has been a while',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, we have not seen you at {{companyName}} since {{lastVisit}}. This is what has changed.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'news',
      items: [
        { title: '{{newsTitle1}}', text: '{{newsText1}}' },
        { title: '{{newsTitle2}}', text: '{{newsText2}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'offer-intro',
      text: 'If you would like to come back, this code gives you {{offer}}. It works until {{expiryDate}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CODE,
      id: 'offer-code',
      code: '{{offerCode}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'See what is new', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'goodbye',
      text: 'Not for you any more? Unsubscribe below, and this is the last one you get from us.',
    },
  ],
  footer: 'You are receiving this because you have been a customer of {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
    {
      name: 'lastVisit',
      label: 'Last visit, such as March',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'your last visit',
    },
    {
      name: 'newsTitle1',
      label: 'First thing that is new',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'newsText1',
      label: 'First thing, in a sentence',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'newsTitle2',
      label: 'Second thing that is new',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'newsText2',
      label: 'Second thing, in a sentence',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'offer',
      label: 'Offer, such as 20% off your next order',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'offerCode',
      label: 'Code for the offer',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'expiryDate',
      label: 'Last day of the offer',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Link to your shop or app',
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
  DASHBOARD_STARTER_NEWSLETTER_SPEC,
  DASHBOARD_STARTER_PRODUCT_ANNOUNCEMENT_SPEC,
  DASHBOARD_STARTER_ABANDONED_CART_SPEC,
  DASHBOARD_STARTER_WIN_BACK_SPEC,
  DASHBOARD_STARTER_ANNOUNCEMENT_SPEC,
  DASHBOARD_STARTER_WAITLIST_INVITE_SPEC,
]
