import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_TRAVEL: TemplateNotesBook = {
  'trip-itinerary': {
    when: 'When the whole trip is booked, and again whenever a leg of it changes. Travellers show it at counters. For the days before they leave, <tripStartsSoon>Trip reminder</tripStartsSoon> checks that they have their papers.',
    points: [
      'Every leg in date order, up to four of them, with its hour and its place.',
      'The references that hotels and carriers ask for.',
      'That all times are local ones.',
    ],
    subjects: [
      'Your itinerary for {{destination}}',
      '{{destination}}, {{tripDates}}: every leg of your trip',
      'Booking {{bookingReference}}: your trip to {{destination}}',
    ],
    leaveOut:
      'Sights and restaurants. Somebody in a queue scrolls for a number, and tips stand in the way.',
  },
  'check-in-open': {
    when: 'The hour online check-in opens for a flight. It serves that one purpose, and the rest of the trip stays in <tripItinerary>Travel itinerary</tripItinerary>.',
    points: [
      'The flight, the booking reference and when it departs.',
      'When check-in closes, and when the bag drop does.',
      'What may come on board, and a link for one more bag.',
    ],
    subjects: [
      'Check-in is open for your flight to {{arrivalCity}}',
      'Flight {{flightNumber}}: choose your seat',
      '{{departureCity}} to {{arrivalCity}} on {{departureDate}}: check in now',
    ],
    leaveOut:
      'Car hire and hotels. Check-in has a closing time, and an offer next to the button is a way to miss it.',
  },
  'booking-changed': {
    when: 'As soon as you know that a departure has moved, to everybody booked on it. It asks for an answer. When you only need to inform, send a new <tripItinerary>travel itinerary</tripItinerary>.',
    points: [
      'The old time and the new one next to each other, with the reason.',
      'That everything else on the booking stays as it was.',
      'Two ways to answer, accept it or ask for something else, and the last day to do so.',
    ],
    subjects: [
      'Your {{journeyName}} has a new time',
      '{{journeyName}}: now {{newTime}}',
      'Please answer by {{respondBy}}: {{journeyName}}',
    ],
    leaveOut:
      'A long apology before the facts. Travellers want to know when they leave before they hear how sorry you are.',
  },
  'trip-starts-soon': {
    when: 'About a week before departure, when there is still time to find a passport or buy insurance. The plan of the trip is in <tripItinerary>Travel itinerary</tripItinerary>. This one makes sure that the traveller can board.',
    points: [
      'The day, the hour and the place where it begins.',
      'The papers to have at hand, with the passport first.',
      'A phone number for when something goes wrong on the way.',
    ],
    subjects: [
      'Before you leave for {{destination}}',
      'You leave on {{departureDate}} at {{departureTime}}',
      'Your documents for {{destination}}',
    ],
    leaveOut:
      'Visa rules written as if they held for everybody. They depend on the passport, so say where to look them up.',
  },
}
