import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_EDUCATION: TemplateNotesBook = {
  'enrolment-confirmed': {
    when: 'When a student has a place on a course, paid or free. It looks ahead to the first lesson. In the hour before a live lesson, <classStartingSoon>Online class reminder</classStartingSoon> brings the link.',
    points: [
      'The day it starts and how long the course runs.',
      'Where the first lesson is, and who teaches it.',
      'What to bring, and what to do when they have to miss it.',
    ],
    subjects: [
      'You are enrolled in {{courseName}}',
      '{{courseName}} starts on {{startDate}}',
      'Your place at {{schoolName}}: {{courseName}}',
    ],
    leaveOut:
      'The full programme of lessons. It belongs on the course page, where you can change it without writing to everybody again.',
  },
  'class-starting-soon': {
    when: 'Within the hour before a live class, to everybody enrolled. At that point one thing matters, the link that opens the room. A student who has only just joined needs <enrolmentConfirmed>Course enrolment confirmation</enrolmentConfirmed>.',
    points: [
      'One button that joins the class.',
      'When it starts and how long it runs, so nobody plans a call on top of it.',
      'What to have ready, and a nudge to test sound and camera.',
    ],
    subjects: [
      '{{className}} starts at {{classTime}}',
      'Your link for {{className}}',
      '{{courseName}}: class with {{instructorName}} at {{classTime}}',
    ],
    leaveOut:
      'Homework and notices. With the clock running, students look for a link and read nothing else.',
  },
  'assignment-due': {
    when: 'A day or two before a deadline, best of all only to students who have not handed in their work. It is about something to submit. For a live class there is <classStartingSoon>Online class reminder</classStartingSoon>.',
    points: [
      'The assignment and the course, by name.',
      'The day and the hour, since "by Friday" can mean morning or midnight.',
      'Whom to ask for more time, and that before is better than after.',
    ],
    subjects: [
      '{{assignmentName}} is due on {{dueDate}}',
      '{{courseName}}: hand in {{assignmentName}} by {{dueTime}}',
      'Still to do: {{assignmentName}}',
    ],
    leaveOut:
      'The price of being late. A student who is behind needs the link, and the name of somebody who can help.',
  },
  'certificate-earned': {
    when: 'When a student has finished a course and the certificate can be downloaded. It goes out once, and people come back to it when they apply for something.',
    points: [
      'The name of the student, as it stands on the certificate.',
      'The certificate number, which somebody may ask you to check one day.',
      'Two links: one for the file, one for sharing it with an employer or a friend.',
    ],
    subjects: [
      'Your certificate for {{courseName}}',
      '{{studentName}}, you have completed {{courseName}}',
      '{{schoolName}} certificate {{certificateNumber}}',
    ],
    leaveOut:
      'An advert for the next course. This email is about what the student did, and the next course can have one of its own.',
  },
}
