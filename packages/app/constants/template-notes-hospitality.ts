import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_HOSPITALITY: TemplateNotesBook = {
  'table-reservation': {
    when: 'When a table is booked, on your site or by phone. A room for the night needs <stayConfirmed>Hotel booking confirmation</stayConfirmed> instead.',
    points: [
      'The name the booking is under, because that is what a guest says at the door.',
      'How many people, on which day and at what hour.',
      'The terms for cancelling beside the link that does it, and a number to call when running late.',
    ],
    subjects: [
      'Your table at {{restaurantName}} on {{reservationDate}}',
      'Table for {{partySize}} at {{reservationTime}}',
      'Booked: {{restaurantName}}, {{reservationDate}}',
    ],
    leaveOut:
      'The menu as an attachment. Guests open this email on the way to you, and a page on your site always has the menu of the day.',
  },
  'stay-confirmed': {
    when: 'As soon as a room is booked. Guests look for it again at the front desk, so it is short and the number stands on top. Directions and parking follow in <beforeYouArrive>Hotel pre-arrival</beforeYouArrive>.',
    points: [
      'The confirmation number, which is all the desk asks for.',
      'Check-in and check-out, each with its day and its hour.',
      'The room and the number of guests, as they were booked.',
    ],
    subjects: [
      'Your stay at {{hotelName}} is confirmed',
      '{{hotelName}}, {{checkInDate}} to {{checkOutDate}}',
      '{{roomType}} at {{hotelName}}: booking {{confirmationNumber}}',
    ],
    leaveOut:
      'Offers for a better room or breakfast. The guest wants to know that the booking is safe, and an offer beside it makes it look unfinished.',
  },
  'before-you-arrive': {
    when: 'Two or three days before check-in. The room is booked, so this one is about the road and the first minutes at the desk. After check-out comes <reviewYourStay>Hotel review request</reviewYourStay>.',
    points: [
      'The address, with a link to directions, and where to park.',
      'The hour from which the room is ready, and what to bring to the desk.',
      'A way to ask for a cot or an early check-in before setting off.',
    ],
    subjects: [
      'Before you arrive on {{checkInDate}}',
      'Your room at {{hotelName}} is ready from {{checkInTime}}',
      'How to find {{hotelName}}, and where to park',
    ],
    leaveOut:
      'The whole booking over again. It stands in the confirmation, and here it pushes the parking out of sight.',
  },
  'review-your-stay': {
    when: 'A day or two after check-out, while the guest still remembers the room. It is written for a hotel and goes out once. <feedbackRequest>Feedback request</feedbackRequest> asks about anything else.',
    points: [
      'Which stay it is about, by its dates.',
      'What makes a review useful: what worked and what did not, in a few lines.',
      'An open ear for complaints, by reply, before they reach the public.',
    ],
    subjects: [
      'How was your stay at {{hotelName}}?',
      '{{guestName}}, a few words about {{hotelName}}?',
      'Your stay, {{stayDates}}',
    ],
    leaveOut:
      'Ten questions with five stars each. People give up halfway, and you never get the sentence that says what to fix.',
  },
}
