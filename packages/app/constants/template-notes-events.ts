import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_EVENTS: TemplateNotesBook = {
  'event-invitation': {
    when: 'When the date, the place and the guest list are settled, early enough for people to arrange the day. To announce the date and nothing more, take <saveTheDate>Save the date</saveTheDate>.',
    points: [
      'Who invites, to what, when and where.',
      'Two buttons, one for yes and one for no, which also change an answer later.',
      'What to wear, and the day by which the host needs an answer.',
    ],
    subjects: [
      'You are invited: {{eventName}}',
      '{{hostName}} invites you to {{eventName}}',
      'Will you join us on {{eventDate}}?',
    ],
    leaveOut:
      'A form to fill in. One click answers the only question that matters now, and those who come can be asked the rest later.',
  },
  'save-the-date': {
    when: 'As soon as the date is fixed, long before the programme is. It asks for no more than a note in the calendar, and <eventInvitation>Event invitation</eventInvitation> follows when the details are known.',
    points: [
      'The date, larger than everything else, and a button that puts it into a calendar.',
      'The place, for those who have to travel.',
      'When the real invitation comes, and that there is nothing to answer yet.',
    ],
    subjects: [
      'Save the date: {{eventName}} on {{eventDate}}',
      'Please keep {{eventDate}} free',
      '{{eventName}}: {{eventDate}}, {{eventLocation}}',
    ],
    leaveOut:
      'A button for replies. People would answer before they know the details, and you would have to ask them all over again.',
  },
  'rsvp-confirmed': {
    when: 'The moment a guest answers, whether with yes or with no. It is proof for the guest that the reply arrived. Directions to the venue can wait for <eventReminder>Event reminder</eventReminder>.',
    points: [
      'The answer as it was given, and for how many people.',
      'Until when it can be changed, and the link for that.',
      'The day, the hour and the venue once more, for the calendar.',
    ],
    subjects: [
      'Reply received: {{eventName}}',
      '{{guestName}}, we have your answer for {{eventName}}',
      'Your answer to {{hostName}}: {{rsvpAnswer}}',
    ],
    leaveOut:
      '"We look forward to seeing you" in every copy. Guests who said no get this email as well.',
  },
  'event-reminder': {
    when: 'A day or two before the event, to everybody who has a place. They decided long ago, so it is about getting there. A guest who answers today gets <rsvpConfirmed>RSVP confirmation</rsvpConfirmed> first.',
    points: [
      'The hour it starts and the full address.',
      'Directions in words, next to a link to the map.',
      'A way to give the place back, so it can go to somebody else.',
    ],
    subjects: [
      'Reminder: {{eventName}} on {{eventDate}}',
      '{{eventName}} starts at {{eventTime}}',
      'How to get to {{venueName}} on {{eventDate}}',
    ],
    leaveOut:
      'The pitch. Your guests said yes weeks ago, and what they are looking for now is the door.',
  },
  'invitation-request-received': {
    when: 'As soon as somebody asks for a place at an event whose guests you choose. It says that the request arrived, and no more. The answer follows as <invitationRequestApproved>Invitation request approved</invitationRequestApproved> or <invitationRequestDeclined>Invitation request declined</invitationRequestDeclined>.',
    points: [
      'That places are limited, and that each request is read.',
      'Where the request stands, on a short track.',
      'The day by which an answer comes, whatever it is.',
    ],
    subjects: [
      'Request received: {{eventName}}',
      'You will hear from {{hostName}} by {{decisionBy}}',
      'We have your request for {{eventName}} on {{eventDate}}',
    ],
    leaveOut:
      'A hint at the answer. "We hope to see you there" will be taken for a yes, and the no that follows hurts twice.',
  },
  'invitation-request-approved': {
    when: 'When you grant a request for a place at an event. It goes to one person and carries a code that works for nobody else. For a product with a queue there is <waitlistInvite>Waitlist invitation</waitlistInvite>.',
    points: [
      'The yes, in the headline.',
      'The access code on a line of its own.',
      'The day to confirm by, and where the place goes after that.',
    ],
    subjects: [
      'Approved: your place at {{eventName}}',
      'Please confirm by {{confirmBy}}: {{eventName}}',
      'Your access code for {{eventName}}',
    ],
    leaveOut:
      'A line about bringing friends. The code works once, and two people at the door with one code is a scene nobody enjoys.',
  },
  'invitation-request-declined': {
    when: 'By the day you promised in <invitationRequestReceived>Invitation request received</invitationRequestReceived>, to everybody you have no room for. Silence is worse, because people keep the evening free. The approvals go out on the same day, since those who asked talk to each other.',
    points: [
      'The reason, which is the number of requests and not the person.',
      'The waitlist, and that it moves in the order people joined.',
      'That those who would rather not wait need do nothing.',
    ],
    subjects: [
      'Your request for {{eventName}}',
      '{{eventName}}: the guest list is full',
      'An answer from {{hostName}}',
    ],
    leaveOut:
      'Long regrets. One clear sentence is kinder, because the reader can make other plans for that day.',
  },
}
