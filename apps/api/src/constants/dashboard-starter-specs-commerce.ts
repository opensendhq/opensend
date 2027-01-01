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

const DASHBOARD_STARTER_ORDER_CONFIRMATION_SPEC: DashboardStarterSpec = {
  slug: 'order-confirmation',
  name: 'Order confirmation',
  description:
    'Confirms an order: the items with their prices, the delivery address and the day it should arrive.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Your order {{orderNumber}} is confirmed',
  preview: 'What you ordered, what it cost and when it should arrive.',
  brand: '{{merchantName}}',
  headline: 'Your order is confirmed',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, thank you for your order. We are getting it ready and will email you again when it ships.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'progress',
      steps: ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'],
      current: 0,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'order-details',
      rows: [
        { label: 'Order number', value: '{{orderNumber}}' },
        { label: 'Placed on', value: '{{orderDate}}' },
        { label: 'Estimated delivery', value: '{{estimatedDelivery}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.LINE_ITEMS,
      id: 'order',
      items: [
        { name: '{{itemName1}}', detail: '{{itemDetail1}}', amount: '{{itemPrice1}}' },
        { name: '{{itemName2}}', detail: '{{itemDetail2}}', amount: '{{itemPrice2}}' },
        { name: '{{itemName3}}', detail: '{{itemDetail3}}', amount: '{{itemPrice3}}' },
        { name: 'Delivery', detail: '{{deliveryMethod}}', amount: '{{deliveryPrice}}' },
      ],
      total: { label: 'Total', value: '{{orderTotal}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'delivery',
      rows: [
        { label: 'Delivery address', value: '{{shipTo}}' },
        { label: 'Paid with', value: '{{paymentMethod}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'View your order', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'help',
      text: 'Is something not right? Reply to this email before the order ships and we will change it.',
    },
  ],
  footer: 'You are receiving this because you placed an order with {{merchantName}}.',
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
      name: 'estimatedDelivery',
      label: 'Estimated delivery',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '3 to 5 business days',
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
      name: 'itemName3',
      label: 'Item 3',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'itemDetail3',
      label: 'Item 3, size or quantity',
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
      name: 'deliveryMethod',
      label: 'Delivery method',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Standard delivery',
    },
    {
      name: 'deliveryPrice',
      label: 'Delivery price',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Free',
    },
    {
      name: 'orderTotal',
      label: 'Total',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'shipTo',
      label: 'Delivery name and address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'paymentMethod',
      label: 'Payment method',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Order link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_ORDER_SHIPPED_SPEC: DashboardStarterSpec = {
  slug: 'order-shipped',
  name: 'Shipping confirmation',
  description:
    'Says an order has shipped, with its number, the carrier, the delivery date and a tracking button.',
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
  name: 'Payment receipt',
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
  description:
    'A receipt for an order: up to three items with their prices, the total and a link to the order.',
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

const DASHBOARD_STARTER_PAYMENT_REMINDER_SPEC: DashboardStarterSpec = {
  slug: 'payment-reminder',
  name: 'Payment reminder',
  description:
    'A polite reminder of an unpaid invoice, with the amount, the day it was due and a button to pay it.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'Reminder: invoice {{invoiceNumber}} from {{merchantName}}',
  preview: '{{amountDue}} was due on {{dueDate}}, and you can pay it online.',
  brand: '{{merchantName}}',
  headline: 'A reminder about your invoice',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, invoice {{invoiceNumber}} was due on {{dueDate}}, and we have not received the payment yet. If it slipped your mind, you can pay it now.',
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
      primary: { text: 'Pay this invoice', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'already-paid',
      title: 'Already paid?',
      text: 'Thank you, and please ignore this email. A payment can take a few days to reach us.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'help',
      text: 'Is something on the invoice wrong, or do you need more time? Reply to this email and we will work it out with you.',
    },
  ],
  footer: 'You are receiving this because an invoice from {{merchantName}} is still open.',
  variables: [
    {
      name: 'merchantName',
      label: 'Business name',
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
      label: 'Payment link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_SHIPPING_UPDATE_SPEC: DashboardStarterSpec = {
  slug: 'shipping-update',
  name: 'Shipping update',
  description: 'A dispatch notice with the tracking number and the day the parcel should arrive.',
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
      text: 'Order {{orderNumber}} has left us with {{carrierName}}. Estimated delivery: {{estimatedDelivery}}. Carriers revise this, so treat it as a guide.',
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
      default: '3 to 5 business days',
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

const DASHBOARD_STARTER_THANK_YOU_SPEC: DashboardStarterSpec = {
  slug: 'thank-you-for-your-purchase',
  name: 'Thank you for your purchase',
  description:
    'Thanks a customer after the order arrives, says how to get help or return it, and asks for a review.',
  category: DASHBOARD_STARTER_CATEGORIES.COMMERCE,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Thank you for your purchase',
  preview: 'A note from {{merchantName}}, with where to get help and how to send something back.',
  brand: '{{merchantName}}',
  headline: 'Thank you for your purchase',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Hi {{firstName}}, thank you for ordering from {{merchantName}}. We hope {{itemName}} is just what you wanted.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'good-to-know',
      items: [
        {
          title: 'If you need a hand',
          text: 'Reply to this email and tell us what is going on. Your order number is {{orderNumber}}.',
        },
        {
          title: 'If it is not right',
          text: 'You can send it back within {{returnPeriod}}. The return starts on your order page.',
        },
        {
          title: 'If you like it',
          text: 'Tell other people. A short review helps them choose.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'cta',
      primary: { text: 'Write a review', href: '{{reviewUrl}}' },
      secondary: { text: 'View your order', href: '{{actionUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'closing',
      text: 'Thank you again,',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'signature',
      text: '{{senderName}}',
    },
  ],
  footer: 'You are receiving this because you placed an order with {{merchantName}}.',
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
      name: 'itemName',
      label: 'What they bought, such as the canvas tote',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'your order',
    },
    {
      name: 'orderNumber',
      label: 'Order number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'returnPeriod',
      label: 'Time to return it, such as 30 days',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reviewUrl',
      label: 'Review link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'actionUrl',
      label: 'Order link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'senderName',
      label: 'Signed by, name and role',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_TRIAL_ENDING_SPEC: DashboardStarterSpec = {
  slug: 'trial-ending',
  name: 'Trial ending',
  description: 'Says when a trial ends, what happens on that day and where to choose a plan.',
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
  name: 'Subscription renewal',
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
  description:
    'Says a card was declined, when the charge is tried again and what happens if that fails too.',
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
  DASHBOARD_STARTER_ORDER_CONFIRMATION_SPEC,
  DASHBOARD_STARTER_ORDER_SHIPPED_SPEC,
  DASHBOARD_STARTER_INVOICE_RECEIPT_SPEC,
  DASHBOARD_STARTER_RECEIPT_SPEC,
  DASHBOARD_STARTER_INVOICE_SPEC,
  DASHBOARD_STARTER_PAYMENT_REMINDER_SPEC,
  DASHBOARD_STARTER_SHIPPING_UPDATE_SPEC,
  DASHBOARD_STARTER_THANK_YOU_SPEC,
  DASHBOARD_STARTER_TRIAL_ENDING_SPEC,
  DASHBOARD_STARTER_SUBSCRIPTION_RENEWAL_SPEC,
  DASHBOARD_STARTER_PAYMENT_FAILED_SPEC,
]
