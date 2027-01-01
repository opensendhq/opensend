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

const DASHBOARD_STARTER_APPOINTMENT_CONFIRMED_SPEC: DashboardStarterSpec = {
  slug: 'appointment-confirmed',
  name: 'Appointment confirmation',
  description:
    'Confirms an appointment with the clinician, the place or video link, and what to bring.',
  category: DASHBOARD_STARTER_CATEGORIES.HEALTH,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Your appointment on {{appointmentDate}} is confirmed',
  preview: 'You are seeing {{clinicianName}} at {{appointmentTime}}.',
  brand: '{{clinicName}}',
  headline: 'You are booked in',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your appointment with {{clinicianName}} is confirmed. Please keep this email for the day.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{appointmentMonth}}',
      day: '{{appointmentDay}}',
      title: '{{appointmentDate}} at {{appointmentTime}}',
      text: '{{location}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'bring',
      rows: [{ label: 'What to bring', value: '{{whatToBring}}' }],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'arrival',
      text: '{{arrivalNote}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'manage',
      primary: { text: 'View appointment', href: '{{appointmentUrl}}' },
      secondary: { text: 'Reschedule or cancel', href: '{{rescheduleUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'notice',
      text: 'If you cannot come, please tell us at least {{noticeHours}} hours before, so someone else can have the time.',
    },
  ],
  footer: 'You are receiving this because you booked an appointment with {{clinicName}}.',
  variables: [
    {
      name: 'clinicName',
      label: 'Clinic name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'clinicianName',
      label: 'Clinician',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentTime',
      label: 'Time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'location',
      label: 'Where: the address, or Video call',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'whatToBring',
      label: 'What to bring',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Photo ID and any paperwork we sent you',
    },
    {
      name: 'arrivalNote',
      label: 'Arrival note, or how to join a video call',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Please arrive five minutes early so there is time to check in.',
    },
    {
      name: 'appointmentUrl',
      label: 'Appointment link, with directions or the video call',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'rescheduleUrl',
      label: 'Reschedule or cancel link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'noticeHours',
      label: 'Notice needed to cancel (hours)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '24',
    },
  ],
}

const DASHBOARD_STARTER_APPOINTMENT_REMINDER_SPEC: DashboardStarterSpec = {
  slug: 'appointment-reminder',
  name: 'Appointment reminder',
  description:
    'A reminder of an upcoming appointment that asks the patient to confirm or reschedule.',
  category: DASHBOARD_STARTER_CATEGORIES.HEALTH,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MODERN,
  subject: 'Your appointment on {{appointmentDate}} at {{appointmentTime}}',
  preview: 'Please confirm you can make it, or choose another time.',
  brand: '{{clinicName}}',
  headline: 'Can you still make it?',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your appointment with {{clinicianName}} is coming up. Please confirm it, or choose a new time if this one no longer works.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DATE,
      id: 'when',
      month: '{{appointmentMonth}}',
      day: '{{appointmentDay}}',
      title: '{{appointmentDate}} at {{appointmentTime}}',
      text: '{{location}}',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'reply',
      primary: { text: 'Confirm appointment', href: '{{confirmUrl}}' },
      secondary: { text: 'Choose another time', href: '{{rescheduleUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'notice',
      text: 'If you cannot come, please tell us at least {{noticeHours}} hours before, so someone else can have the time.',
    },
  ],
  footer: 'You are receiving this because you have an appointment with {{clinicName}}.',
  variables: [
    {
      name: 'clinicName',
      label: 'Clinic name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'clinicianName',
      label: 'Clinician',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentDate',
      label: 'Date',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentMonth',
      label: 'Month on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentDay',
      label: 'Day on the date tile',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'appointmentTime',
      label: 'Time',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'location',
      label: 'Where: the address, or Video call',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'confirmUrl',
      label: 'Confirm link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'rescheduleUrl',
      label: 'Reschedule link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'noticeHours',
      label: 'Notice needed to cancel (hours)',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '24',
    },
  ],
}

const DASHBOARD_STARTER_SECURE_MESSAGE_SPEC: DashboardStarterSpec = {
  slug: 'secure-message',
  name: 'Patient portal message',
  description:
    'Tells a patient a message is waiting in their account, without putting it in email.',
  category: DASHBOARD_STARTER_CATEGORIES.HEALTH,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.MINIMAL,
  subject: 'You have a new message from {{clinicName}}',
  preview: 'Sign in to read it. For your privacy, it is not in this email.',
  brand: '{{clinicName}}',
  headline: 'You have a new message',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: '{{senderName}} sent you a message.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'privacy',
      text: 'For your privacy, we do not put messages in email. Sign in to read it and reply.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'read',
      primary: { text: 'Sign in to read', href: '{{signInUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'safety',
      text: 'We never ask for your password by email. If you are unsure about this email, sign in the way you usually do instead of using the button.',
    },
  ],
  footer: 'You are receiving this because you have an account with {{clinicName}}.',
  variables: [
    {
      name: 'clinicName',
      label: 'Clinic name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'senderName',
      label: 'Who sent it',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: 'Your care team',
    },
    {
      name: 'signInUrl',
      label: 'Sign-in link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
  ],
}

const DASHBOARD_STARTER_PRESCRIPTION_READY_SPEC: DashboardStarterSpec = {
  slug: 'prescription-ready',
  name: 'Prescription ready',
  description:
    'Tells a patient a prescription is ready to collect, with a reference and pickup hours.',
  category: DASHBOARD_STARTER_CATEGORIES.HEALTH,
  layout: DASHBOARD_STARTER_LAYOUTS.STANDARD,
  audience: DASHBOARD_STARTER_AUDIENCES.TRANSACTIONAL,
  defaultStyle: DASHBOARD_STARTER_STYLES.SOFT,
  subject: 'Your prescription is ready to collect',
  preview: 'Collect it from {{pharmacyName}} with reference {{referenceNumber}}.',
  brand: '{{pharmacyName}}',
  headline: 'Ready to collect',
  parts: [
    {
      part: DASHBOARD_STARTER_PART_KINDS.TEXT,
      id: 'lede',
      tone: DASHBOARD_STARTER_TONES.LEAD,
      text: 'Your prescription is ready at {{pharmacyName}}. Please give the reference below at the counter.',
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.DETAILS,
      id: 'pickup',
      rows: [
        { label: 'Reference', value: '{{referenceNumber}}', mono: true },
        { label: 'Address', value: '{{pharmacyAddress}}' },
        { label: 'Collection hours', value: '{{collectionHours}}' },
      ],
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.ACTION,
      id: 'directions',
      primary: { text: 'Get directions', href: '{{directionsUrl}}' },
    },
    {
      part: DASHBOARD_STARTER_PART_KINDS.NOTE,
      id: 'hold',
      text: 'We keep prescriptions for {{holdDays}} days. After that, please get in touch and we will arrange it again.',
    },
  ],
  footer: 'You are receiving this because you asked {{pharmacyName}} to tell you when a prescription is ready.',
  variables: [
    {
      name: 'pharmacyName',
      label: 'Pharmacy name',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'referenceNumber',
      label: 'Reference number',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'pharmacyAddress',
      label: 'Pharmacy address',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'collectionHours',
      label: 'Collection hours',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: null,
    },
    {
      name: 'directionsUrl',
      label: 'Directions link',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.URL,
      default: null,
    },
    {
      name: 'holdDays',
      label: 'Days a prescription is kept',
      kind: DASHBOARD_STARTER_VARIABLE_KINDS.TEXT,
      default: '14',
    },
  ],
}

export const DASHBOARD_STARTER_HEALTH_SPECS: DashboardStarterSpec[] = [
  DASHBOARD_STARTER_APPOINTMENT_CONFIRMED_SPEC,
  DASHBOARD_STARTER_APPOINTMENT_REMINDER_SPEC,
  DASHBOARD_STARTER_SECURE_MESSAGE_SPEC,
  DASHBOARD_STARTER_PRESCRIPTION_READY_SPEC,
]
