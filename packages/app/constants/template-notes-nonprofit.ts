import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_NONPROFIT: TemplateNotesBook = {
  'donation-receipt': {
    when: 'Within minutes of a gift, because a donor who hears nothing wonders whether it went through. When somebody starts to give every month, greet them with <monthlyGiftWelcome>Monthly donor welcome</monthlyGiftWelcome> as well.',
    points: [
      'The receipt number, the name of the donor, the amount and the date.',
      'What the gift is for, when the donor chose a fund.',
      'The number of the charity, a file to keep with the tax records, and the line that nothing was given in return, when that is so.',
    ],
    subjects: [
      'Receipt for your gift to {{charityName}}',
      '{{charityName}}: we received {{amount}}',
      'Thank you, {{donorName}}. Receipt {{receiptNumber}}',
    ],
    leaveOut:
      'A request for another gift. This is a record, and a donor should be able to pass it on to an accountant as it is.',
  },
  'monthly-gift-welcome': {
    when: 'When somebody sets up a gift that repeats. It is a welcome and not a receipt, so the payments themselves still need <donationReceipt>Donation receipt</donationReceipt>.',
    points: [
      'The amount and the day of the first payment.',
      'Two pieces of work that regular gifts pay for, in a sentence each.',
      'Where to change or stop it, said openly.',
    ],
    subjects: [
      'Your monthly gift to {{charityName}} is set up',
      '{{amount}} a month, starting {{firstPaymentDate}}',
      'What your monthly gift does at {{charityName}}',
    ],
    leaveOut:
      'A push to give more. They said yes a minute ago, and the time to ask is when they have seen what the first gift did.',
  },
  'volunteer-shift-confirmed': {
    when: 'When a volunteer signs up for a shift or is given one. They open it again that morning, on the way, so it reads like a list and not like a letter.',
    points: [
      'The role, the hours and the full address.',
      'The person to ask for on arrival.',
      'What to bring, and a link for those who can no longer come.',
    ],
    subjects: [
      'Confirmed: {{roleName}} on {{shiftDate}}',
      'Your shift at {{locationName}}, {{shiftTime}}',
      '{{coordinatorName}} expects you on {{shiftDate}}',
    ],
    leaveOut:
      'An appeal for money. These people give their time already, and asking in the same breath makes the thanks sound hollow.',
  },
  'fundraising-appeal': {
    when: 'When an appeal opens, and again before it closes, to supporters who agreed to hear from you. It needs one true story, and without one it should wait. Everybody who gives then gets <donationReceipt>Donation receipt</donationReceipt>.',
    points: [
      'One person and what they said, word for word and with their name.',
      'What has come in, what is still missing and when it closes.',
      'One request with one button, signed by a person.',
    ],
    subjects: [
      '{{appealHeadline}}',
      '{{raisedAmount}} raised, {{targetAmount}} needed',
      'Help {{charityName}} reach {{targetAmount}} by {{closingDate}}',
    ],
    leaveOut:
      'A list of everything the charity does. People give to something they can picture, and a list shows them nothing.',
  },
}
