import {
  DASHBOARD_STARTER_AUDIENCES,
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_LAYOUTS,
  DASHBOARD_STARTER_PART_KINDS,
  DASHBOARD_STARTER_STYLES,
  DASHBOARD_STARTER_TONES,
  DASHBOARD_STARTER_VARIABLE_KINDS,
} from '#api/constants/dashboard-starter-kit'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'

const DASHBOARD_STARTER_ORDER_SHIPPED_SPEC: DashboardStarterSpec = {
  slug: 'order-shipped',
  name: 'Order shipped',
  description:
    'A shipping notification with the order number, carrier and estimated delivery in a bordered details table, plus a tracking button.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your order {{orderId}} has shipped',
  preview: 'Order {{orderId}} has shipped. Track it any time.',
  brand: '{{storeName}}',
  headline: 'Your order is on the way',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, order {{orderId}} has left the warehouse and is with the carrier. Everything you ordered is in this one shipment.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'progress',
      steps: ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'],
      current: 1,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'shipment',
      rows: [
        { label: 'Order number', value: '{{orderId}}' },
        { label: 'Carrier', value: '{{carrier}}' },
        { label: 'Estimated delivery', value: '{{eta}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Track this shipment', href: '{{trackingUrl}}' },
    },
    { part: DASHBOARD_STARTER_PART_KINDS.DIVIDER, id: 'rule' },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'help',
      text: 'Tracking can take a few hours to update after the first scan. If the parcel has not arrived by {{eta}}, or it turns up damaged, reply to this email and we will chase {{carrier}} or send a replacement.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINK,
      id: 'support',
      text: 'Delivery and returns',
      href: '{{supportUrl}}',
    },
  ],
  footer: '{{companyAddress}}',
  variables: [
    {
      name: 'storeName',
      label: 'Store name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Northwind Supply',
    },
    {
      name: 'supportUrl',
      label: 'Delivery help page',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: 'https://example.com/help/delivery',
    },
    {
      name: 'companyAddress',
      label: 'Postal address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Northwind Supply, 128 Wharf Road, London N1 7GN',
    },
    {
      name: 'orderId',
      label: 'Order number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'trackingUrl',
      label: 'Tracking link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'carrier',
      label: 'Carrier name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'the carrier',
    },
    {
      name: 'eta',
      label: 'Estimated delivery',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '3 to 5 business days',
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
  ],
}

const DASHBOARD_STARTER_INVOICE_RECEIPT_SPEC: DashboardStarterSpec = {
  slug: 'invoice-receipt',
  name: 'Receipt',
  description:
    'A payment receipt with the amount charged, the line details, and a link to the full invoice.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your receipt from {{companyName}}: {{amount}}',
  preview: 'Receipt for {{amount}}: {{description}}',
  brand: '{{companyName}} · Receipt',
  headline: 'Payment received',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, we charged your card and your account is paid up. Nothing else is needed from you.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS,
      id: 'charge',
      items: [{ name: '{{description}}', amount: '{{amount}}' }],
      total: { label: 'Amount charged', value: '{{amount}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'payment',
      rows: [
        { label: 'Charged on', value: '{{chargedOn}}' },
        { label: 'Payment method', value: 'Card ending {{last4}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'View invoice', href: '{{invoiceUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'invoice-note',
      text: 'The invoice link opens a full breakdown you can download for your records.',
    },
    { part: DASHBOARD_STARTER_PART_KINDS.DIVIDER, id: 'rule' },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'unrecognised',
      text: 'If you do not recognise this charge, tell us and we will look into it the same day.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINK,
      id: 'support',
      text: 'Contact billing support',
      href: '{{supportUrl}}',
    },
  ],
  footer: '{{companyName}} · {{companyAddress}}',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: PRODUCT_NAME,
    },
    {
      name: 'companyAddress',
      label: 'Postal address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '548 Market Street, San Francisco, CA 94104',
    },
    {
      name: 'supportUrl',
      label: 'Billing support link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: 'mailto:billing@example.com',
    },
    {
      name: 'amount',
      label: 'Amount charged',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'invoiceUrl',
      label: 'Invoice link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'description',
      label: 'What was billed',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Pro plan, monthly',
    },
    {
      name: 'chargedOn',
      label: 'Charge date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Today',
    },
    {
      name: 'last4',
      label: 'Card last four digits',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '0000',
    },
    {
      name: 'firstName',
      label: 'Recipient first name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'there',
    },
  ],
}

const DASHBOARD_STARTER_RECEIPT_SPEC: DashboardStarterSpec = {
  slug: 'receipt',
  name: 'Order receipt',
  description: 'An order confirmation with up to three line items and a total.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{merchantName}} order {{orderNumber}}',
  preview: 'Your {{merchantName}} order {{orderNumber}}',
  headline: 'Thanks for your order',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Order {{orderNumber}}, placed {{orderDate}}. We will email again when it ships.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS,
      id: 'order',
      items: [
        { name: '{{itemName1}}', amount: '{{itemPrice1}}' },
        { name: '{{itemName2}}', amount: '{{itemPrice2}}' },
        { name: '{{itemName3}}', amount: '{{itemPrice3}}' },
      ],
      total: { label: 'Total', value: '{{orderTotal}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'View your order', href: '{{actionUrl}}' },
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'merchantName',
      label: 'Store name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'orderNumber',
      label: 'Order number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'orderDate',
      label: 'Order date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemName1',
      label: 'Item 1',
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
      name: 'itemPrice2',
      label: 'Price 2',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemName3',
      label: 'Item 3',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemPrice3',
      label: 'Price 3',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'orderTotal',
      label: 'Total',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Order link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you placed an order.',
    },
  ],
}

const DASHBOARD_STARTER_INVOICE_SPEC: DashboardStarterSpec = {
  slug: 'invoice',
  name: 'Invoice',
  description: 'An invoice notice with the amount and due date in the body.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Invoice {{invoiceNumber}} from {{merchantName}}',
  preview: 'Invoice {{invoiceNumber}} from {{merchantName}}',
  headline: 'Invoice {{invoiceNumber}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'From {{merchantName}}. Due {{dueDate}}.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'invoice-details',
      rows: [
        { label: 'Invoice', value: '{{invoiceNumber}}' },
        { label: 'Issued', value: '{{issueDate}}' },
        { label: 'Due', value: '{{dueDate}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS,
      id: 'amount-due',
      items: [],
      total: { label: 'Amount due', value: '{{amountDue}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'View and pay', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'paid',
      text: 'Already paid? Then this crossed with your payment and no action is needed.',
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'merchantName',
      label: 'Business name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'invoiceNumber',
      label: 'Invoice number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'issueDate',
      label: 'Issued',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'dueDate', label: 'Due', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'amountDue',
      label: 'Amount due',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'View and pay link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you have an account with us.',
    },
  ],
}

const DASHBOARD_STARTER_SHIPPING_UPDATE_SPEC: DashboardStarterSpec = {
  slug: 'shipping-update',
  name: 'Shipping update',
  description: 'A dispatch notice with the tracking number set in mono.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{merchantName}} order is on its way',
  preview: 'Your {{merchantName}} order is on its way',
  headline: 'On its way',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Order {{orderNumber}} has left us with {{carrierName}}. Expected around {{estimatedDelivery}}. Carriers revise this, so treat it as a guide.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'progress',
      steps: ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'],
      current: 1,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'shipment',
      rows: [
        { label: 'Carrier', value: '{{carrierName}}' },
        { label: 'Tracking', value: '{{trackingNumber}}', mono: true },
        { label: 'Going to', value: '{{shipTo}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Track this parcel', href: '{{actionUrl}}' },
    },
  ],
  footer: '{{footerNote}}',
  variables: [
    {
      name: 'merchantName',
      label: 'Store name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'orderNumber',
      label: 'Order number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'carrierName',
      label: 'Carrier',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'trackingNumber',
      label: 'Tracking number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'estimatedDelivery',
      label: 'Estimated delivery',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'shortly',
    },
    {
      name: 'shipTo',
      label: 'Shipping to',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Tracking link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you placed an order.',
    },
  ],
}

const DASHBOARD_STARTER_TRIAL_ENDING_SPEC: DashboardStarterSpec = {
  slug: 'trial-ending',
  name: 'Trial ending',
  description: 'A trial reminder that says what actually happens on the day.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{productName}} trial ends {{endDate}}',
  preview: 'Your {{productName}} trial ends {{endDate}}',
  headline: 'Your trial ends {{endDate}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'You have {{daysLeft}} days left on your {{productName}} trial.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'on-the-day',
      text: '{{whatHappensNext}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Choose a plan', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'not-now',
      text: 'Not the right time? Doing nothing is a valid answer. You can come back whenever.',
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
      name: 'endDate',
      label: 'End date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'daysLeft',
      label: 'Days left',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '3',
    },
    {
      name: 'whatHappensNext',
      label: 'What happens on the day',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Your account stays open and your data is kept. You just lose the paid features until you choose a plan.',
    },
    {
      name: 'actionUrl',
      label: 'Plans link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you started a trial.',
    },
  ],
}

const DASHBOARD_STARTER_SUBSCRIPTION_RENEWAL_SPEC: DashboardStarterSpec = {
  slug: 'subscription-renewal',
  name: 'Renewal notice',
  description: 'Advance notice of a renewal, with the amount and the date.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your {{productName}} plan renews {{renewalDate}}',
  preview: 'Your {{productName}} plan renews {{renewalDate}}',
  headline: 'Your plan renews soon',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your {{productName}} subscription renews on {{renewalDate}}. Nothing is needed from you. This is a heads-up, not a bill.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'renewal',
      rows: [
        { label: 'Plan', value: '{{planName}}' },
        { label: 'Renews', value: '{{renewalDate}}' },
        { label: 'Amount', value: '{{amount}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Manage subscription', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'change',
      text: 'You can change plan or cancel from that page at any point before {{renewalDate}}.',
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
    { name: 'planName', label: 'Plan', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'renewalDate',
      label: 'Renewal date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    { name: 'amount', label: 'Amount', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'actionUrl',
      label: 'Manage subscription link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you have an active subscription.',
    },
  ],
}

const DASHBOARD_STARTER_PAYMENT_FAILED_SPEC: DashboardStarterSpec = {
  slug: 'payment-failed',
  name: 'Payment failed',
  description: 'A declined charge, with the retry date and the consequence.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'We could not charge your card for {{productName}}',
  preview: 'We could not charge your card for {{productName}}',
  headline: 'Your payment did not go through',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'We tried to charge {{amount}} for {{productName}} and the card ending {{cardLast4}} was declined. This is usually an expired card or a bank blocking an unfamiliar charge rather than anything to do with your account.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'next-attempt',
      text: 'We will try again on {{retryDate}}. {{consequence}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Update payment method', href: '{{actionUrl}}' },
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
    { name: 'amount', label: 'Amount', kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT, default: null },
    {
      name: 'cardLast4',
      label: 'Card last 4',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '••••',
    },
    {
      name: 'retryDate',
      label: 'Retry date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'consequence',
      label: 'What happens if it fails again',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'If it fails again your plan pauses, and nothing is deleted.',
    },
    {
      name: 'actionUrl',
      label: 'Update payment link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'footerNote',
      label: 'Footer note',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'You are receiving this because you have an active subscription.',
    },
  ],
}

export const DASHBOARD_STARTER_COMMERCE_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_ORDER_SHIPPED_SPEC,
  DASHBOARD_STARTER_INVOICE_RECEIPT_SPEC,
  DASHBOARD_STARTER_RECEIPT_SPEC,
  DASHBOARD_STARTER_INVOICE_SPEC,
  DASHBOARD_STARTER_SHIPPING_UPDATE_SPEC,
  DASHBOARD_STARTER_TRIAL_ENDING_SPEC,
  DASHBOARD_STARTER_SUBSCRIPTION_RENEWAL_SPEC,
  DASHBOARD_STARTER_PAYMENT_FAILED_SPEC,
]
