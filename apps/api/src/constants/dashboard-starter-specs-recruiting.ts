import {
  DASHBOARD_STARTER_AUDIENCES,
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_LAYOUTS,
  DASHBOARD_STARTER_PART_KINDS,
  DASHBOARD_STARTER_STYLES,
  DASHBOARD_STARTER_TONES,
  DASHBOARD_STARTER_VARIABLE_KINDS,
} from '#api/constants/dashboard-starter-kit'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'

const DASHBOARD_STARTER_APPLICATION_RECEIVED_SPEC: DashboardStarterSpec = {
  slug: 'application-received',
  name: 'Application received',
  description:
    'Confirms an application arrived, with a status track and each next step and roughly when it happens.',
  category: DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'We received your application for {{jobTitle}}',
  preview: 'Here is what happens next, and when you will hear from us.',
  brand: '{{companyName}}',
  headline: 'Thank you for applying',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your application for {{jobTitle}} reached us on {{receivedDate}}. Here is what happens next.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.STATUS,
      id: 'stage',
      steps: ['Received', 'Review', 'Interviews', 'Decision'],
      current: 0,
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ITEMS,
      id: 'next-steps',
      items: [
        {
          title: 'Review',
          text: 'Someone on the hiring team reads every application. Expect to hear from us within {{reviewPeriod}}.',
        },
        {
          title: 'Interviews',
          text: 'If we would like to talk, we will email you a link to choose a time.',
        },
        {
          title: 'Decision',
          text: 'We tell everyone how it went, including when the answer is no.',
        },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'questions',
      text: 'Questions in the meantime? Reply to this email and it will reach the hiring team.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'sign-off',
      text: 'The hiring team at {{companyName}}',
    },
  ],
  footer: 'You are receiving this because you applied for a role at {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'jobTitle',
      label: 'Job title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'receivedDate',
      label: 'Date received',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'reviewPeriod',
      label: 'How long the review takes',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'two weeks',
    },
  ],
}

const DASHBOARD_STARTER_INTERVIEW_INVITATION_SPEC: DashboardStarterSpec = {
  slug: 'interview-invitation',
  name: 'Interview invitation',
  description:
    'Invites a candidate to interview, says what it involves and links to a page to choose a time.',
  category: DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Interview invitation: {{jobTitle}} at {{companyName}}',
  preview: 'Choose a time that suits you by {{chooseBy}}.',
  brand: '{{companyName}}',
  headline: 'We would like to meet you',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for applying for the {{jobTitle}} role. We would like to invite you to an interview.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'interview',
      rows: [
        { label: 'Format', value: '{{interviewFormat}}' },
        { label: 'Length', value: '{{duration}}' },
        { label: 'You will meet', value: '{{interviewers}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.CALLOUT,
      id: 'expect',
      title: 'What to expect',
      text: 'A conversation about the role and your experience, with time at the end for your questions.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'choose',
      primary: { text: 'Choose a time', href: '{{schedulingUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'deadline',
      text: 'Please choose a time by {{chooseBy}}. If none of the slots suit you, reply to this email and we will offer others.',
    },
  ],
  footer: 'You are receiving this because you applied for a role at {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'jobTitle',
      label: 'Job title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewFormat',
      label: 'Format',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Video call',
    },
    {
      name: 'duration',
      label: 'Length',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '45 minutes',
    },
    {
      name: 'interviewers',
      label: 'Who they will meet, with roles',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'schedulingUrl',
      label: 'Scheduling link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'chooseBy',
      label: 'Choose a time by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_INTERVIEW_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'interview-confirmed',
  name: 'Interview confirmed',
  description:
    'Confirms an interview with the date and time, the format, who the candidate will meet and a link to join.',
  category: DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Your interview on {{interviewDate}} is confirmed',
  preview: '{{interviewTime}}, {{timeZone}}. You will meet {{interviewers}}.',
  brand: '{{companyName}}',
  headline: 'Your interview is confirmed',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for choosing a time. Here is everything you need for your {{jobTitle}} interview.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{interviewMonth}}',
      day: '{{interviewDay}}',
      title: '{{interviewTime}}, {{timeZone}}',
      text: '{{interviewFormat}}, {{duration}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'panel',
      text: 'You will meet {{interviewers}}. Use the button below to join a few minutes before the start.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'join',
      primary: { text: 'Join the interview', href: '{{joinUrl}}' },
      secondary: { text: 'Need to reschedule?', href: '{{rescheduleUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'adjustments',
      text: 'If you need any adjustments to take part, such as captions or extra time, reply to this email and we will arrange them.',
    },
  ],
  footer: 'You are receiving this because you have an interview with {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'jobTitle',
      label: 'Job title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewDate',
      label: 'Interview date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewTime',
      label: 'Start time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'timeZone',
      label: 'Time zone',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'interviewFormat',
      label: 'Format',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Video call',
    },
    {
      name: 'duration',
      label: 'Length',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '45 minutes',
    },
    {
      name: 'interviewers',
      label: 'Who they will meet, with roles',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'joinUrl',
      label: 'Join link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'rescheduleUrl',
      label: 'Reschedule link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_APPLICATION_UPDATE_SPEC: DashboardStarterSpec = {
  slug: 'application-update',
  name: 'Application update',
  description:
    'A respectful decline that thanks the candidate, gives the decision plainly and offers feedback.',
  category: DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'Your application for {{jobTitle}} at {{companyName}}',
  preview: 'Thank you for your time and your interest in {{companyName}}.',
  brand: '{{companyName}}',
  headline: 'An update on your application',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Thank you for applying for the {{jobTitle}} role, and for the time you put into it.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'decision',
      text: 'We have decided not to move forward with your application. We know this is not the answer you hoped for, and we wanted to tell you clearly rather than leave you waiting.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'feedback',
      text: 'If you would like feedback, reply to this email and we will share what we can.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'closing',
      text: 'With best wishes,',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.SIGN_OFF,
      id: 'signature',
      text: '{{recruiterName}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'your-details',
      text: 'We would like to keep your details for {{retentionPeriod}} in case a role comes up that suits you better. If you would rather we deleted them now, reply and say so.',
    },
  ],
  footer: 'You are receiving this because you applied for a role at {{companyName}}.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'jobTitle',
      label: 'Job title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'recruiterName',
      label: 'Recruiter name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'retentionPeriod',
      label: 'How long you keep their details',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '12 months',
    },
  ],
}

const DASHBOARD_STARTER_OFFER_READY_SPEC: DashboardStarterSpec = {
  slug: 'offer-ready',
  name: 'Offer ready to sign',
  description:
    'An offer ready to review and sign, with the start date, the manager and the date to sign by.',
  category: DASHBOARD_STARTER_CATEGORIES.RECRUITING,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.CLASSIC,
  subject: 'Your offer from {{companyName}}',
  preview: 'Read your offer for {{jobTitle}} and sign it by {{signBy}}.',
  brand: '{{companyName}}',
  headline: 'Congratulations, {{firstName}}',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'We are pleased to offer you the role of {{jobTitle}}. Your offer letter and contract are ready for you to read and sign.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'terms',
      rows: [
        { label: 'Start date', value: '{{startDate}}' },
        { label: 'Reporting to', value: '{{managerName}}' },
        { label: 'Sign by', value: '{{signBy}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'sign',
      primary: { text: 'Review and sign', href: '{{offerUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'questions',
      text: 'Take the time you need to read it. If anything is unclear, reply to this email and {{recruiterName}} will talk it through with you.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'deadline',
      text: 'The offer stays open until {{signBy}}. If you need more time, tell us before then.',
    },
  ],
  footer: 'You are receiving this because {{companyName}} has made you an offer.',
  variables: [
    {
      name: 'companyName',
      label: 'Company name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'firstName',
      label: 'First name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'jobTitle',
      label: 'Job title',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'startDate',
      label: 'Start date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'managerName',
      label: 'Manager, with their role',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'signBy',
      label: 'Sign by',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'offerUrl',
      label: 'Offer link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'recruiterName',
      label: 'Recruiter name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
  ],
}

export const DASHBOARD_STARTER_RECRUITING_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_APPLICATION_RECEIVED_SPEC,
  DASHBOARD_STARTER_INTERVIEW_INVITATION_SPEC,
  DASHBOARD_STARTER_INTERVIEW_CONFIRMED_SPEC,
  DASHBOARD_STARTER_APPLICATION_UPDATE_SPEC,
  DASHBOARD_STARTER_OFFER_READY_SPEC,
]
