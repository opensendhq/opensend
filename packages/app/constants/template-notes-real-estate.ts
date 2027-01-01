import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_REAL_ESTATE: TemplateNotesBook = {
  'new-listing-match': {
    when: 'When a home comes on the market that fits a search somebody saved. One home makes one email, as soon as it is listed. For a day when anybody can walk in, take <openHouseInvitation>Open house invitation</openHouseInvitation>.',
    points: [
      'A photo, the asking price and the rooms.',
      'The name of the saved search, so the reader knows why it came.',
      'Two links: the full listing, and a viewing.',
    ],
    subjects: [
      'New match for your search: {{listingAddress}}',
      '{{listingAddress}}: {{rooms}}, {{listingPrice}}',
      'One new home for "{{searchName}}"',
    ],
    leaveOut:
      'Homes that nearly fit. People saved the search to keep those out, and two misses teach them to stop opening.',
  },
  'viewing-booked': {
    when: 'When a buyer books a time to see a home. It is for one visit with one agent. Where many buyers come in the same hours, <openHouseInvitation>Open house invitation</openHouseInvitation> fits.',
    points: [
      'The full address, because buyers see several homes in a week.',
      'The name of the agent, and a number to call from the road.',
      'Two links, one for the calendar and one for another time.',
    ],
    subjects: [
      'Your viewing of {{propertyAddress}} on {{viewingDate}}',
      '{{agentName}} will meet you at {{viewingTime}}',
      'Viewing booked: {{propertyAddress}}',
    ],
    leaveOut:
      'Questions about money or a mortgage. They are for the agent to ask, after the buyer has seen the home.',
  },
  'offer-update': {
    when: 'After you have told the buyer by phone that the seller said yes. It puts the news in writing and says what comes next. The two steps in it are worded for a purchase with a solicitor, so change them where homes are sold another way.',
    points: [
      'The address and the amount that was agreed.',
      'Where the purchase stands, on a track from the offer to moving day.',
      'What the buyer does now: choose a solicitor and tell the lender.',
    ],
    subjects: [
      'Your offer on {{propertyAddress}} has been accepted',
      'Accepted: {{offerAmount}} for {{propertyAddress}}',
      '{{propertyAddress}}: what happens next',
    ],
    leaveOut:
      '"The home is yours". The legal work is still to come, and a buyer who has celebrated too early takes a problem twice as hard.',
  },
  'open-house-invitation': {
    when: 'About a week ahead, to buyers who asked to hear about homes. Many visitors come within the same few hours. For a single buyer with an appointment, take <viewingBooked>Property viewing confirmation</viewingBooked>.',
    points: [
      'From when until when the door is open.',
      'The asking price, and a sentence or two about the home.',
      'That nobody needs an appointment, and what to do when that day does not suit.',
    ],
    subjects: [
      'Open house on {{openHouseDate}}: {{propertyAddress}}',
      'Drop in between {{startTime}} and {{endTime}}',
      'Come and see {{propertyAddress}}',
    ],
    leaveOut:
      'A long form for signing up. People come because it is easy, and a name at the door is enough.',
  },
}
