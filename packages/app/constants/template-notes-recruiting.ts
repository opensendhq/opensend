import type { TemplateNotesBook } from '@/types/types/templates'

export const TEMPLATE_NOTES_RECRUITING: TemplateNotesBook = {
  'application-received': {
    when: 'The minute somebody applies, without anybody having to press a button, so that no one has to ask whether it arrived. It promises an answer and nothing more. That answer is <interviewInvitation>Interview invitation</interviewInvitation> or <applicationUpdate>Job application rejection</applicationUpdate>.',
    points: [
      'The job by its name, since people apply for several.',
      'Each step from here, and how long the first one takes.',
      'That a person reads it, and that everybody hears back, even with a no.',
    ],
    subjects: [
      'We received your application for {{jobTitle}}',
      '{{companyName}}: what happens next',
      'You will hear from us within {{reviewPeriod}}',
    ],
    leaveOut:
      '"We cannot answer everyone". It tells people that the evening they spent on their application may have been for nothing.',
  },
  'interview-invitation': {
    when: 'When you want to meet a candidate and no time is set yet. They pick a slot themselves, and <interviewConfirmed>Interview confirmation</interviewConfirmed> follows as soon as they have.',
    points: [
      'The format, the length and the names of those who will be there.',
      'What the talk is about, so that they can prepare.',
      'The last day to choose, and a way to ask for other times.',
    ],
    subjects: [
      'Interview invitation: {{jobTitle}} at {{companyName}}',
      'Choose a time to talk about {{jobTitle}}',
      '{{companyName}} would like to meet you',
    ],
    leaveOut:
      'A second request for the CV. You have it, and asking again says that nobody read it.',
  },
  'interview-confirmed': {
    when: 'When the time is agreed. It is what a candidate opens five minutes before the start. As long as they still have to pick a slot, <interviewInvitation>Interview invitation</interviewInvitation> is the one.',
    points: [
      'The day and the hour, with the time zone.',
      'The link to join, and who will be on the other side.',
      'How to ask for captions, extra time or another day.',
    ],
    subjects: [
      'Your interview on {{interviewDate}} is confirmed',
      '{{jobTitle}} interview: {{interviewTime}} {{timeZone}}',
      'You will meet {{interviewers}}',
    ],
    leaveOut:
      'Another portrait of the company. A nervous candidate is looking for a link, and you can talk about yourselves when you meet.',
  },
  'application-update': {
    when: 'As soon as the decision is made, to those you turned down on paper. Somebody you have interviewed should hear it from a person first. A yes goes out as <offerReady>Job offer</offerReady>.',
    points: [
      'The no, in one clear sentence.',
      'An offer of feedback that you mean to keep.',
      'How long you would like to hold on to their details, and how to say no to that.',
    ],
    subjects: [
      'Your application for {{jobTitle}} at {{companyName}}',
      'An answer to your {{jobTitle}} application',
      'Our decision about {{jobTitle}}',
    ],
    leaveOut:
      'A reason that says nothing. "Not the right fit" leaves people guessing, and they guess at worse.',
  },
  'offer-ready': {
    when: 'Once the offer has been talked through and the papers can be signed. It must not be the first the person hears of it, so somebody calls before it goes out. A candidate you still want to meet gets <interviewInvitation>Interview invitation</interviewInvitation>.',
    points: [
      'The job, the first day and the name of the manager.',
      'One button to the letter and the contract.',
      'Until when the offer stands, and whom to ask for more time.',
    ],
    subjects: [
      'Your offer from {{companyName}}',
      '{{firstName}}, your offer for {{jobTitle}} is ready',
      'Please read and sign by {{signBy}}',
    ],
    leaveOut:
      'The salary. It stands in the letter, and an email may be opened where others can see the screen.',
  },
}
