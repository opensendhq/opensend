import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_COMMUNITY: TemplateNotesBook = {
  'community-welcome': {
    when: 'When somebody joins a forum, a club or a chat. It is about people and how they treat each other. For the account of a product, take <welcome>Welcome</welcome>.',
    points: [
      'The two rules that matter most, in your own words, with a link to the rest.',
      'Two small first steps: say hello and fill in a profile.',
      'The name of a person who looks after the place.',
    ],
    subjects: [
      'Welcome to {{communityName}}',
      '{{firstName}}, come and say hello in {{communityName}}',
      '{{hostName}} welcomes you to {{communityName}}',
    ],
    leaveOut:
      'Every channel and every group. A newcomer needs one place to begin, and finds the others alone.',
  },
  'meetup-announcement': {
    when: 'When a meetup has a date, a place and a programme, to your whole mailing list. Nobody on it has to reply. Guests you pick by name should get <eventInvitation>Event invitation</eventInvitation>.',
    points: [
      'What is on, item by item, with a sentence for each.',
      'The day, the hour and the address.',
      'How to book a seat, and why to cancel one you do not need.',
    ],
    subjects: [
      '{{meetupName}} on {{meetupDate}}',
      '{{meetupDate}}: {{programmeTitle1}} and {{programmeTitle2}}',
      'Book a seat for {{meetupName}}',
    ],
    leaveOut:
      'The life stories of the speakers. A title and a sentence show whether the evening is worth it, and the rest fits on the event page.',
  },
  'community-digest': {
    when: 'On the same day each week, to the members of a forum, so they can step into a conversation they missed. It shows what people talked about. <digest>Digest</digest> is for the news of a product.',
    points: [
      'The four threads with the most replies.',
      'A sentence on each about what is being discussed.',
      'A link for getting it less often, which keeps people who would leave otherwise.',
    ],
    subjects: [
      'This week in {{communityName}}: {{threadTitle1}}',
      '{{threadTitle1}}, and three more threads',
      '{{communityName}}, {{weekLabel}}',
    ],
    leaveOut:
      'Numbers, such as how many posts there were. Members come back for a conversation, and a count is not one.',
  },
  'membership-renewal': {
    when: 'Two or three weeks before a membership runs out that does not renew by itself. For a plan that charges the card on its own, take <subscriptionRenewal>Subscription renewal</subscriptionRenewal>.',
    points: [
      'The last day, the price and the kind of membership.',
      'Three things it includes, as a reminder of why they joined.',
      'What happens to those who do nothing: access stops, and they may come back.',
    ],
    subjects: [
      'Your {{communityName}} membership ends on {{expiryDate}}',
      'Renew {{membershipType}} for {{renewalPrice}}',
      'Stay a member of {{communityName}}',
    ],
    leaveOut:
      'Guilt. "Do not leave us" says nothing about what the money pays for, and the three benefits do.',
  },
}
