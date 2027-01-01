import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_MARKETING: TemplateNotesBook = {
  newsletter: {
    when: 'On a steady rhythm, such as the first Tuesday of the month, to people who signed up for it. It carries several stories at once. A single release is better told in <productAnnouncement>Product announcement</productAnnouncement>.',
    points: [
      'One story that leads, with a picture and a button.',
      'Three shorter ones, each with a link of its own.',
      'The name of the issue at the top, and at the foot your address and a link to unsubscribe.',
    ],
    subjects: [
      '{{headline}}, and three more stories',
      '{{newsletterName}}: {{headline}}',
      '{{issueLabel}}: {{storyTitle1}}, {{storyTitle2}} and more',
    ],
    leaveOut:
      'The whole article. A page of your own can be linked, searched and corrected after it went out, and an email cannot.',
  },
  'product-announcement': {
    when: 'When something new is out and can be used today. It reads like an entry of a changelog, and its three numbered changes are samples for you to write over. News that should come from a person goes into <announcement>Announcement</announcement>.',
    points: [
      'The release and its date above the headline.',
      'What each change does for the reader, rather than how it was built.',
      'A link to the full entry, for those who want the rest.',
    ],
    subjects: ['{{releaseLabel}}: {{headline}}', 'New: {{headline}}', 'Out now: {{headline}}'],
    leaveOut:
      'Anything that is not out yet. Readers go and look for it the same minute, and finding nothing spoils the rest.',
  },
  'abandoned-cart': {
    when: 'Once, a few hours after a shopper left with something in the cart, and only to people who agreed to marketing email. For a customer who has been gone for months, take <winBack>Win-back</winBack>.',
    points: [
      'What is in the cart, with the prices, so nobody has to remember.',
      'A button that opens that same cart, not your front page.',
      'The answer to the usual doubt: what delivery costs and how a return works.',
    ],
    subjects: [
      'You left something in your cart',
      'Your {{merchantName}} cart is saved',
      '{{itemName1}} is still in your cart',
    ],
    leaveOut:
      'A discount in the first email. Shoppers learn to walk away on purpose and wait for it.',
  },
  'win-back': {
    when: 'When a customer has not bought anything or signed in for months, and only once. A cart from yesterday is a case for <abandonedCart>Abandoned cart</abandonedCart>.',
    points: [
      'Two things that changed since their last visit.',
      'An offer with its code and its last day.',
      'An honest way out for those who are done with you: they unsubscribe, and this was the last one.',
    ],
    subjects: [
      'It has been a while',
      'What is new at {{companyName}} since {{lastVisit}}',
      '{{offer}} at {{companyName}} until {{expiryDate}}',
    ],
    leaveOut:
      '"We miss you". It gives no reason to come back, and everybody can tell that a machine wrote it.',
  },
  announcement: {
    when: 'When the news should come from a person: a new company, a change of course, a price that goes up. It reads like a letter and is signed like one. Features and fixes fit better in <productAnnouncement>Product announcement</productAnnouncement>.',
    points: [
      'Who is writing, with a photo or a logo and a line about them.',
      'One message, in the words that person would use.',
      'One button that says where it leads.',
    ],
    subjects: [
      'A note from {{senderName}}',
      '{{senderName}}: {{headline}}',
      'Hello, I am {{senderName}}',
    ],
    leaveOut:
      'Columns, banners and a second button. A letter from a person stops looking like one as soon as it has them.',
  },
  'waitlist-invite': {
    when: 'When a place in your product has opened for somebody on the waitlist, in the order people joined. It lets them in, so it goes out only when the place is truly there. For an event, take <invitationRequestApproved>Invitation request approved</invitationRequestApproved>.',
    points: [
      'When they joined, because they may have forgotten.',
      'The last day to claim the place, and who gets it after that.',
      'One button that claims it.',
    ],
    subjects: [
      'Your {{productName}} invitation is ready',
      'Your place in {{productName}} is open until {{expiryDate}}',
      'You are off the {{productName}} waitlist',
    ],
    leaveOut:
      'A deadline you do not keep. If the link still works a week later, nobody believes the next one.',
  },
}
