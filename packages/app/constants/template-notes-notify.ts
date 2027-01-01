import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_NOTIFY: TemplateNotesBook = {
  notification: {
    when: 'For the one event a person asked to hear about: a comment, a mention, an export that is done. When several pile up in a day, <digest>Digest</digest> puts them into a single email.',
    points: [
      'What happened, as the headline, so the subject line already tells it.',
      'The words of the person who wrote, as a quote, when there are any.',
      'One link to the very place where it happened.',
    ],
    subjects: [
      '{{headline}}',
      '{{quoteAuthor}} left you a comment',
      '{{quoteAuthor}}: {{headline}}',
    ],
    leaveOut:
      'A round-up of whatever else is new. As long as one event makes one email, people can tell which of them to turn off.',
  },
  digest: {
    when: 'On a fixed day, to people who would rather read one email than ten. It has room for three things, so somebody has to choose them. For what the members of a forum discuss, take <communityDigest>Community digest</communityDigest>.',
    points: [
      'The period it covers, as the heading.',
      'A title and a sentence for each item, with the one that matters most on top.',
      'A single link at the end that leads to everything else.',
    ],
    subjects: [
      '{{periodLabel}} at {{productName}}',
      '{{itemTitle1}}, and two more from {{productName}}',
      '{{periodLabel}}: {{itemTitle1}}',
    ],
    leaveOut:
      'An issue with nothing in it. In a quiet week send none, or people learn that it can be skipped.',
  },
  'booking-confirmed': {
    when: 'Right after somebody books a call, a lesson or a visit with a person. It suits whatever has a start and a length. A <tableReservation>restaurant reservation</tableReservation> and a <stayConfirmed>hotel booking confirmation</stayConfirmed> have templates of their own.',
    points: [
      'The time with its time zone spelled out, since host and guest may live in different ones.',
      'How long it takes, and where, online included.',
      'Two links: one for the calendar, one to move or cancel.',
    ],
    subjects: [
      'Confirmed: {{eventName}} on {{eventDate}}',
      '{{eventName}} with {{hostName}}, {{eventDate}}',
      'You are booked in at {{eventTime}} {{timeZone}}',
    ],
    leaveOut:
      '"Please confirm". The booking is made, and one more step leaves people unsure whether it counts.',
  },
  'feedback-request': {
    when: 'A day or two after one thing you can name: an order, a call, a repair. It asks about that and about nothing else. For a night at a hotel there is <reviewYourStay>Hotel review request</reviewYourStay>.',
    points: [
      'What you are asking about, by its name and its date.',
      'How much time it takes, and that a person reads the answer, as long as one does.',
      'A plain way to say no, and the promise to ask only once.',
    ],
    subjects: [
      'How was {{subjectName}}?',
      'Two minutes about {{subjectName}}',
      'Tell us how {{subjectName}} went',
    ],
    leaveOut:
      'A row of questions about the whole company. The reader remembers one thing that happened, and that is what they can tell you about.',
  },
}
