import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_HEALTH: TemplateNotesBook = {
  'appointment-confirmed': {
    when: 'The moment an appointment is made. The patient keeps it until the day, so it holds everything they need. <appointmentReminder>Appointment reminder</appointmentReminder> comes later and asks only whether they can still make it.',
    points: [
      'Who they will see, and the place, or the link when it is a video call.',
      'What to bring, and how early to come.',
      'How to move it, and how much notice you need.',
    ],
    subjects: [
      'Your appointment on {{appointmentDate}} is confirmed',
      '{{clinicName}}: {{appointmentDate}} at {{appointmentTime}}',
      'You are seeing {{clinicianName}} on {{appointmentDate}}',
    ],
    leaveOut:
      'The reason for the visit. Somebody else may see the screen, and the patient knows why they are coming.',
  },
  'appointment-reminder': {
    when: 'Two or three days before the visit, while the time can still be given to another patient. It asks one question. <appointmentConfirmed>Appointment confirmation</appointmentConfirmed> is the record to keep, and goes out when the visit is booked.',
    points: [
      'One button for "I will be there" and one for another time.',
      'The day, the hour and the place, and no more than that.',
      'How many hours ahead you have to know.',
    ],
    subjects: [
      'Your appointment on {{appointmentDate}} at {{appointmentTime}}',
      'Can you still come on {{appointmentDate}}?',
      'Please confirm your time with {{clinicianName}}',
    ],
    leaveOut:
      'Forms to fill in and instructions. A reminder that takes five minutes is put off, and you need the answer now.',
  },
  'secure-message': {
    when: 'When somebody in the clinic leaves a message in the account of a patient. It tells them to look, and gives away nothing of what is there. Where the words may be seen by anybody, <notification>Notification</notification> can quote them.',
    points: [
      'Who wrote, such as the care team, but not about what.',
      'Why the message itself is not in the email.',
      'Advice for the wary: sign in the way you always do, not through the button.',
    ],
    subjects: [
      'You have a new message from {{clinicName}}',
      '{{senderName}} wrote to you',
      'A message is waiting in your {{clinicName}} account',
    ],
    leaveOut:
      'Any hint at results, medicine or a diagnosis. An email can light up on a phone that lies on a table.',
  },
  'prescription-ready': {
    when: 'When the medicine is packed and can be handed over, not when the order comes in. It goes to patients who asked the pharmacy to tell them. A question about a medicine is better answered behind a sign-in, with <secureMessage>Patient portal message</secureMessage>.',
    points: [
      'The reference to give at the counter.',
      'The address and the hours for collecting, which may differ from those of the shop.',
      'How many days you keep it, and what happens after that.',
    ],
    subjects: [
      'Your prescription is ready to collect',
      '{{pharmacyName}}: ready to collect, reference {{referenceNumber}}',
      'Collect your prescription within {{holdDays}} days',
    ],
    leaveOut:
      'The name of the medicine. The counter needs the reference and nothing else, and the rest is between the patient and you.',
  },
}
