import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_COMMERCE: TemplateNotesBook = {
  'order-confirmation': {
    when: 'The second an order is placed, while the customer is still on your site. It has room for the whole order. <receipt>Order receipt</receipt> is the shorter one, for when the items and a total are all there is to say.',
    points: [
      'The order number, each item with its price, and the total.',
      'The delivery address and the day to expect the parcel.',
      'How to change something before it ships, here with a reply to this email.',
    ],
    subjects: [
      'Your order {{orderNumber}} is confirmed',
      '{{merchantName}}: we have your order {{orderNumber}}',
      'Order confirmed: {{orderTotal}} at {{merchantName}}',
    ],
    leaveOut:
      'A tracking link that does not work yet. It belongs in the <orderShipped>shipping confirmation</orderShipped>, and here it only brings questions.',
  },
  'order-shipped': {
    when: 'When the carrier has the parcel, not when the label is printed. It is written for an order that leaves in one parcel, and it says what happens when something goes wrong. <shippingUpdate>Shipping update</shippingUpdate> is shorter and prints the tracking number.',
    points: [
      'The name of the carrier and a button to its tracking page.',
      'The day the parcel should arrive.',
      'What you do if it is late or turns up damaged.',
    ],
    subjects: [
      'Your order {{orderId}} has shipped',
      '{{storeName}}: your order is with {{carrier}}',
      'On the way to you: order {{orderId}}',
    ],
    leaveOut:
      'The prices. The order is paid for, and the person who waits for the parcel may not be the one who bought it.',
  },
  'invoice-receipt': {
    when: 'Each time you charge a card for a plan or a service, as soon as the payment has gone through. For goods, <receipt>Order receipt</receipt> lists the items one by one.',
    points: [
      'What was charged, on which day and to which card, by its last four digits.',
      'A link to the full invoice, for whoever keeps the books.',
      'Where to write about a charge the reader does not know.',
    ],
    subjects: [
      'Your receipt from {{companyName}}: {{amount}}',
      'Payment received: {{amount}} for {{description}}',
      '{{companyName}} charged your card ending {{last4}}',
    ],
    leaveOut:
      'More of the card number than four digits. That is enough to tell one card from another, and everything beyond it helps a thief.',
  },
  receipt: {
    when: 'After a small order, when the items and the total say it all. If the address, the delivery day or the way of paying matter too, <orderConfirmation>Order confirmation</orderConfirmation> has a place for them.',
    points: [
      'Up to three items, each with what it cost.',
      'The total, set apart from the lines above it.',
      'The number and the day of the order, so it can be found again.',
    ],
    subjects: [
      'Your {{merchantName}} order {{orderNumber}}',
      'Receipt for order {{orderNumber}}: {{orderTotal}}',
      'Thanks for your order of {{orderDate}}',
    ],
    leaveOut:
      '"You may also like". The customer came for proof of what they paid, and goods they did not buy make the total harder to find.',
  },
  invoice: {
    when: 'On the day you issue an invoice, to the person who pays the bills. Once the due date has passed without a payment, it is time for <paymentReminder>Payment reminder</paymentReminder>.',
    points: [
      'The invoice number, so that a payment can be matched to it.',
      'The day it was issued and the day it is due.',
      'The amount, and one button to see the invoice and pay it.',
    ],
    subjects: [
      'Invoice {{invoiceNumber}} from {{merchantName}}',
      '{{merchantName}}: {{amountDue}} due on {{dueDate}}',
      'Your invoice of {{issueDate}}',
    ],
    leaveOut:
      'Thanks for a payment that has not been made. People skim an invoice for whether they owe something, and thanks read as if it were settled.',
  },
  'payment-reminder': {
    when: 'A few days after an <invoice>invoice</invoice> fell due and no money came. It stays polite, because a late payment may be nothing worse than a lost email.',
    points: [
      'The amount and the day it was due, in the first lines.',
      'A button that opens this very invoice, ready to pay.',
      'A word for those who have paid already, and one for those who need more time.',
    ],
    subjects: [
      'Reminder: invoice {{invoiceNumber}} from {{merchantName}}',
      '{{amountDue}} was due on {{dueDate}}',
      'Is something wrong with invoice {{invoiceNumber}}?',
    ],
    leaveOut:
      'Threats and late fees, at least the first time. They cost you the goodwill of a customer who only forgot, and you can still write a firmer letter later.',
  },
  'shipping-update': {
    when: 'When a parcel leaves and the customer will want to follow it by its number, for example on the site of the carrier. <orderShipped>Shipping confirmation</orderShipped> has more to say about late and damaged parcels.',
    points: [
      'The tracking number written out, ready to copy.',
      'The address it is going to, in case that is the wrong one.',
      'A delivery day given as a guide, since carriers change it.',
    ],
    subjects: [
      'Your {{merchantName}} order is on its way',
      '{{carrierName}} has your parcel: {{trackingNumber}}',
      'Order {{orderNumber}} has left us',
    ],
    leaveOut:
      'A promise of the exact hour. The carrier decides that and not you, and the customer who stayed at home for it will write to you.',
  },
  'thank-you-for-your-purchase': {
    when: 'Once the order has arrived and the customer has had a few days with it. On the day of the purchase, <orderConfirmation>Order confirmation</orderConfirmation> is the one to send, since nobody can review what they have not seen.',
    points: [
      'How to get help, with the order number at hand.',
      'How long there is to send it back, and where a return starts.',
      'One request, for a short review.',
    ],
    subjects: [
      'Thank you for your purchase',
      'Need a hand with {{itemName}}?',
      'A note from {{senderName}} at {{merchantName}}',
    ],
    leaveOut:
      'A reward for a good review. It buys praise where you need an opinion, and other customers stop trusting what they read.',
  },
  'trial-ending': {
    when: 'A few days before a trial runs out, early enough to decide. It goes to people who have not chosen a plan yet. For those who pay already there is <subscriptionRenewal>Subscription renewal</subscriptionRenewal>.',
    points: [
      'The date itself, and not only the days left.',
      'What happens to the account and its data if the reader does nothing. You write that sentence yourself.',
      'One button to the plans.',
    ],
    subjects: [
      'Your {{productName}} trial ends {{endDate}}',
      '{{daysLeft}} days left of your {{productName}} trial',
      'What happens to your account on {{endDate}}',
    ],
    leaveOut:
      'A countdown and "last chance". A plan can be chosen later too, so the hurry would be made up.',
  },
  'subscription-renewal': {
    when: 'A week or more before a plan renews by itself, above all before a yearly charge, which is easy to forget. A card that was turned down needs <paymentFailed>Payment failed</paymentFailed>.',
    points: [
      'The plan, the day and the amount that will be taken.',
      'That this is no bill, and nothing has to be done to keep the plan.',
      'The page for changing or cancelling before that day.',
    ],
    subjects: [
      'Your {{productName}} plan renews {{renewalDate}}',
      '{{amount}} for {{planName}} on {{renewalDate}}',
      'Coming up: your {{productName}} renewal',
    ],
    leaveOut:
      'Anything that hides the way out. A customer who cannot find the page for cancelling asks their bank for the money back instead.',
  },
  'payment-failed': {
    when: 'As soon as a card is declined for a running plan. It is about a charge that did not go through. An unpaid invoice is a matter for <paymentReminder>Payment reminder</paymentReminder>.',
    points: [
      'The amount, and which card it was, by its last four digits.',
      'The day you will try the card again.',
      'What happens to the plan if that fails too, in a sentence of your own.',
    ],
    subjects: [
      'We could not charge your card for {{productName}}',
      'Your card ending {{cardLast4}} was declined',
      'We will try your card again on {{retryDate}}',
    ],
    leaveOut:
      'Blame. A bank can turn down a good card for reasons it tells nobody, and this email may be the first the customer hears of it.',
  },
}
