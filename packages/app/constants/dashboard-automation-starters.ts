import type {
  DashboardAutomationStarter,
  DashboardAutomationStarterIds,
} from '@/types/interfaces/dashboard-automations'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_WEEKDAYS,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'

export const DASHBOARD_AUTOMATION_STARTER_IDS: DashboardAutomationStarterIds = {
  BLANK: 'blank',
  WELCOME: 'welcome',
  RECEIPT: 'receipt',
  WIN_BACK: 'win_back',
  WEEKLY_DIGEST: 'weekly_digest',
  DATE_REMINDER: 'date_reminder',
  BOUNCE_CLEANUP: 'bounce_cleanup',
  FAILED_PAYMENT: 'failed_payment',
  ABANDONED_CHECKOUT: 'abandoned_checkout',
  RENEWAL_REMINDER: 'renewal_reminder',
  CANCELLATION: 'cancellation',
}

export const DASHBOARD_AUTOMATION_STARTER_TIME: string = '09:00'

export const DASHBOARD_AUTOMATION_BLANK: DashboardAutomationStarter = {
  id: DASHBOARD_AUTOMATION_STARTER_IDS.BLANK,
  label: 'Blank',
  description: 'An event of your own and no steps.',
  name: 'Untitled automation',
  draft: {
    trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT },
    steps: [],
  },
}

export const DASHBOARD_AUTOMATION_STARTERS: DashboardAutomationStarter[] = [
  DASHBOARD_AUTOMATION_BLANK,
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
    label: 'Welcome series',
    description: 'A welcome, then a follow-up by whether it was opened.',
    name: 'Welcome series',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'user.signed_up' },
      steps: [
        {
          id: 'welcome',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Welcome',
          next: 'wait_open',
          subject: 'Welcome, {{first_name}}',
          html: '<h1>Welcome, {{first_name}}</h1><p>Here is how to get started.</p>',
        },
        {
          id: 'wait_open',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          next: 'opened',
          amount: 2,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'opened',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
          name: 'Opened the welcome?',
          yes: 'guide',
          no: 'nudge',
          conditions: [
            {
              kind: DASHBOARD_CONDITION_KINDS.EMAIL,
              step: 'welcome',
              status: DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED,
            },
          ],
        },
        {
          id: 'guide',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Getting started',
          next: null,
          subject: 'Three things to try first',
          html: '<p>Here are three things worth trying in your first week.</p>',
        },
        {
          id: 'nudge',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'A short reminder',
          next: null,
          subject: 'Did you miss this, {{first_name}}?',
          html: '<p>Your account is ready whenever you are.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.RECEIPT,
    label: 'Receipt',
    description: 'A receipt each time an order is paid.',
    name: 'Receipt',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'order.paid' },
      settings: { respectUnsubscribes: false },
      steps: [
        {
          id: 'receipt',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Receipt',
          next: null,
          subject: 'Your receipt for order {{order_id}}',
          html: '<p>Thanks for your order. Total: {{total}}</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK,
    label: 'Win back',
    description: 'An offer, a week to order, then a last call.',
    name: 'Win back',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'customer.quiet' },
      steps: [
        {
          id: 'offer',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'We miss you',
          next: 'wait_order',
          subject: 'Something to come back to',
          html: '<p>Hello {{first_name}}, here is an offer for your next order.</p>',
        },
        {
          id: 'wait_order',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: 'Ordered within a week?',
          yes: null,
          no: 'last_call',
          event: 'order.paid',
          amount: 7,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'last_call',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Last call',
          next: null,
          subject: 'Your offer ends tonight',
          html: '<p>The offer is gone at midnight.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST,
    label: 'Weekly digest',
    description: 'One email to an audience every Monday.',
    name: 'Weekly digest',
    draft: {
      trigger: {
        kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE,
        every: DASHBOARD_SCHEDULE_INTERVALS.WEEK,
        days: [DASHBOARD_WEEKDAYS.MON],
        time: DASHBOARD_AUTOMATION_STARTER_TIME,
      },
      steps: [
        {
          id: 'digest',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Digest',
          next: null,
          subject: 'Your week at a glance',
          html: '<p>Hello {{first_name}}, here is what happened this week.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.DATE_REMINDER,
    label: 'Date reminder',
    description: 'A reminder a week before a date on the contact.',
    name: 'Trial ending reminder',
    draft: {
      trigger: {
        kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE,
        property: 'trial_ends_at',
        offsetDays: -7,
        time: DASHBOARD_AUTOMATION_STARTER_TIME,
      },
      steps: [
        {
          id: 'remind',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Reminder',
          next: null,
          subject: 'Your trial ends in 7 days',
          html: '<p>Hello {{first_name}}, pick a plan to keep sending.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.BOUNCE_CLEANUP,
    label: 'Bounce cleanup',
    description: 'Unsubscribes a contact once an email to them bounces.',
    name: 'Bounce cleanup',
    draft: {
      trigger: {
        kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
        event: DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED,
      },
      settings: { respectUnsubscribes: false },
      steps: [
        {
          id: 'stop_mail',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
          name: 'Stop writing to them',
          next: null,
          subscription: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
    label: 'Failed payment',
    description: 'Three notices that stop once the payment goes through.',
    name: 'Failed payment',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'payment.failed' },
      settings: { respectUnsubscribes: false, exitOn: ['payment.succeeded'] },
      steps: [
        {
          id: 'first_notice',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'First notice',
          next: 'wait_first',
          subject: 'Your payment did not go through',
          html: '<p>Hello {{first_name}}, we could not take your last payment. Please check your card.</p>',
        },
        {
          id: 'wait_first',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          next: 'second_notice',
          amount: 3,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'second_notice',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Second notice',
          next: 'wait_second',
          subject: 'Your payment is still open',
          html: '<p>Your payment is still open. Update your card to keep your account.</p>',
        },
        {
          id: 'wait_second',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          next: 'last_notice',
          amount: 4,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'last_notice',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Last notice',
          next: null,
          subject: 'Last notice before your account is paused',
          html: '<p>This is the last notice. Without a payment your account is paused.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.ABANDONED_CHECKOUT,
    label: 'Abandoned checkout',
    description: 'A reminder when a checkout stays unpaid for an hour.',
    name: 'Abandoned checkout',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'checkout.started' },
      steps: [
        {
          id: 'paid_soon',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: 'Paid within an hour?',
          yes: null,
          no: 'reminder',
          event: 'order.paid',
          amount: 1,
          unit: DASHBOARD_DURATION_UNITS.HOURS,
        },
        {
          id: 'reminder',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Reminder',
          next: 'paid_later',
          subject: 'You left something behind',
          html: '<p>Hello {{first_name}}, your order is saved and waiting for you.</p>',
        },
        {
          id: 'paid_later',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: 'Paid within a day?',
          yes: null,
          no: 'last_reminder',
          event: 'order.paid',
          amount: 1,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'last_reminder',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Last reminder',
          next: null,
          subject: 'Your order is about to expire',
          html: '<p>We hold your order for one more day.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.RENEWAL_REMINDER,
    label: 'Renewal reminder',
    description: 'A note before a subscription renews.',
    name: 'Renewal reminder',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'invoice.upcoming' },
      settings: { respectUnsubscribes: false },
      steps: [
        {
          id: 'renewal',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Renewal',
          next: null,
          subject: 'Your subscription renews soon',
          html: '<p>Hello {{first_name}}, your subscription renews in a few days. There is nothing to do if your card is up to date.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.CANCELLATION,
    label: 'Cancellation',
    description: 'A goodbye, then one invitation to come back.',
    name: 'Cancellation',
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'subscription.canceled' },
      settings: { exitOn: ['subscription.started'] },
      steps: [
        {
          id: 'goodbye',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Goodbye',
          next: 'wait_month',
          subject: 'Your subscription has ended',
          html: '<p>Hello {{first_name}}, your subscription has ended. Answer this email to tell us what we could have done better.</p>',
        },
        {
          id: 'wait_month',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          next: 'come_back',
          amount: 30,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'come_back',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Come back',
          next: null,
          subject: 'A lot has changed since you left',
          html: '<p>Here is what is new. Your account is as you left it.</p>',
        },
      ],
    },
  },
]

export const DASHBOARD_AUTOMATION_STARTER_OPTIONS: DesignSystemOption[] =
  DASHBOARD_AUTOMATION_STARTERS.map((starter) => ({
    value: starter.id,
    label: starter.label,
    description: starter.description,
  }))

export const dashboardAutomationStarter = (id: string | undefined): DashboardAutomationStarter =>
  DASHBOARD_AUTOMATION_STARTERS.find((starter) => starter.id === id) ?? DASHBOARD_AUTOMATION_BLANK
