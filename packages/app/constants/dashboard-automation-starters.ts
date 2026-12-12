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
import { m } from '@repo/messages/paraglide/messages'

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

export const DASHBOARD_AUTOMATION_BLANK = (): DashboardAutomationStarter => ({
  id: DASHBOARD_AUTOMATION_STARTER_IDS.BLANK,
  label: m['dashboard.automationStarters.automationBlank.label'](),
  description: m['dashboard.automationStarters.automationBlank.description'](),
  name: m['dashboard.automationStarters.automationBlank.name'](),
  draft: {
    trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT },
    steps: [],
  },
})

export const DASHBOARD_AUTOMATION_STARTERS = (): DashboardAutomationStarter[] => [
  DASHBOARD_AUTOMATION_BLANK(),
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
    label: m['dashboard.automationStarters.automationStarters.1.label'](),
    description: m['dashboard.automationStarters.automationStarters.1.description'](),
    name: m['dashboard.automationStarters.automationStarters.1.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'user.signed_up' },
      steps: [
        {
          id: 'welcome',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.1.draft.steps.welcome.name'](),
          next: 'wait_open',
          subject:
            m['dashboard.automationStarters.automationStarters.1.draft.steps.welcome.subject'](),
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
          name: m['dashboard.automationStarters.automationStarters.1.draft.steps.opened.name'](),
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
          name: m['dashboard.automationStarters.automationStarters.1.draft.steps.guide.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.1.draft.steps.guide.subject'](),
          html: '<p>Here are three things worth trying in your first week.</p>',
        },
        {
          id: 'nudge',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.1.draft.steps.nudge.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.1.draft.steps.nudge.subject'](),
          html: '<p>Your account is ready whenever you are.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.RECEIPT,
    label: m['dashboard.automationStarters.automationStarters.2.label'](),
    description: m['dashboard.automationStarters.automationStarters.2.description'](),
    name: m['dashboard.automationStarters.automationStarters.2.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'order.paid' },
      settings: { respectUnsubscribes: false },
      steps: [
        {
          id: 'receipt',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.2.draft.steps.receipt.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.2.draft.steps.receipt.subject'](),
          html: '<p>Thanks for your order. Total: {{total}}</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK,
    label: m['dashboard.automationStarters.automationStarters.3.label'](),
    description: m['dashboard.automationStarters.automationStarters.3.description'](),
    name: m['dashboard.automationStarters.automationStarters.3.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'customer.quiet' },
      steps: [
        {
          id: 'offer',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.3.draft.steps.offer.name'](),
          next: 'wait_order',
          subject:
            m['dashboard.automationStarters.automationStarters.3.draft.steps.offer.subject'](),
          html: '<p>Hello {{first_name}}, here is an offer for your next order.</p>',
        },
        {
          id: 'wait_order',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: m['dashboard.automationStarters.automationStarters.3.draft.steps.waitOrder.name'](),
          yes: null,
          no: 'last_call',
          event: 'order.paid',
          amount: 7,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'last_call',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.3.draft.steps.lastCall.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.3.draft.steps.lastCall.subject'](),
          html: '<p>The offer is gone at midnight.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST,
    label: m['dashboard.automationStarters.automationStarters.4.label'](),
    description: m['dashboard.automationStarters.automationStarters.4.description'](),
    name: m['dashboard.automationStarters.automationStarters.4.name'](),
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
          name: m['dashboard.automationStarters.automationStarters.4.draft.steps.digest.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.4.draft.steps.digest.subject'](),
          html: '<p>Hello {{first_name}}, here is what happened this week.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.DATE_REMINDER,
    label: m['dashboard.automationStarters.automationStarters.5.label'](),
    description: m['dashboard.automationStarters.automationStarters.5.description'](),
    name: m['dashboard.automationStarters.automationStarters.5.name'](),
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
          name: m['dashboard.automationStarters.automationStarters.5.draft.steps.remind.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.5.draft.steps.remind.subject'](),
          html: '<p>Hello {{first_name}}, pick a plan to keep sending.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.BOUNCE_CLEANUP,
    label: m['dashboard.automationStarters.automationStarters.6.label'](),
    description: m['dashboard.automationStarters.automationStarters.6.description'](),
    name: m['dashboard.automationStarters.automationStarters.6.name'](),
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
          name: m['dashboard.automationStarters.automationStarters.6.draft.steps.stopMail.name'](),
          next: null,
          subscription: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
    label: m['dashboard.automationStarters.automationStarters.7.label'](),
    description: m['dashboard.automationStarters.automationStarters.7.description'](),
    name: m['dashboard.automationStarters.automationStarters.7.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'payment.failed' },
      settings: { respectUnsubscribes: false, exitOn: ['payment.succeeded'] },
      steps: [
        {
          id: 'first_notice',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m[
            'dashboard.automationStarters.automationStarters.7.draft.steps.firstNotice.name'
          ](),
          next: 'wait_first',
          subject:
            m[
              'dashboard.automationStarters.automationStarters.7.draft.steps.firstNotice.subject'
            ](),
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
          name: m[
            'dashboard.automationStarters.automationStarters.7.draft.steps.secondNotice.name'
          ](),
          next: 'wait_second',
          subject:
            m[
              'dashboard.automationStarters.automationStarters.7.draft.steps.secondNotice.subject'
            ](),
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
          name: m[
            'dashboard.automationStarters.automationStarters.7.draft.steps.lastNotice.name'
          ](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.7.draft.steps.lastNotice.subject'](),
          html: '<p>This is the last notice. Without a payment your account is paused.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.ABANDONED_CHECKOUT,
    label: m['dashboard.automationStarters.automationStarters.8.label'](),
    description: m['dashboard.automationStarters.automationStarters.8.description'](),
    name: m['dashboard.automationStarters.automationStarters.8.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'checkout.started' },
      steps: [
        {
          id: 'paid_soon',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: m['dashboard.automationStarters.automationStarters.8.draft.steps.paidSoon.name'](),
          yes: null,
          no: 'reminder',
          event: 'order.paid',
          amount: 1,
          unit: DASHBOARD_DURATION_UNITS.HOURS,
        },
        {
          id: 'reminder',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.8.draft.steps.reminder.name'](),
          next: 'paid_later',
          subject:
            m['dashboard.automationStarters.automationStarters.8.draft.steps.reminder.subject'](),
          html: '<p>Hello {{first_name}}, your order is saved and waiting for you.</p>',
        },
        {
          id: 'paid_later',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
          name: m['dashboard.automationStarters.automationStarters.8.draft.steps.paidLater.name'](),
          yes: null,
          no: 'last_reminder',
          event: 'order.paid',
          amount: 1,
          unit: DASHBOARD_DURATION_UNITS.DAYS,
        },
        {
          id: 'last_reminder',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m[
            'dashboard.automationStarters.automationStarters.8.draft.steps.lastReminder.name'
          ](),
          next: null,
          subject:
            m[
              'dashboard.automationStarters.automationStarters.8.draft.steps.lastReminder.subject'
            ](),
          html: '<p>We hold your order for one more day.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.RENEWAL_REMINDER,
    label: m['dashboard.automationStarters.automationStarters.9.label'](),
    description: m['dashboard.automationStarters.automationStarters.9.description'](),
    name: m['dashboard.automationStarters.automationStarters.9.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'invoice.upcoming' },
      settings: { respectUnsubscribes: false },
      steps: [
        {
          id: 'renewal',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.9.draft.steps.renewal.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.9.draft.steps.renewal.subject'](),
          html: '<p>Hello {{first_name}}, your subscription renews in a few days. There is nothing to do if your card is up to date.</p>',
        },
      ],
    },
  },
  {
    id: DASHBOARD_AUTOMATION_STARTER_IDS.CANCELLATION,
    label: m['dashboard.automationStarters.automationStarters.10.label'](),
    description: m['dashboard.automationStarters.automationStarters.10.description'](),
    name: m['dashboard.automationStarters.automationStarters.10.name'](),
    draft: {
      trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'subscription.canceled' },
      settings: { exitOn: ['subscription.started'] },
      steps: [
        {
          id: 'goodbye',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: m['dashboard.automationStarters.automationStarters.10.draft.steps.goodbye.name'](),
          next: 'wait_month',
          subject:
            m['dashboard.automationStarters.automationStarters.10.draft.steps.goodbye.subject'](),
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
          name: m['dashboard.automationStarters.automationStarters.10.draft.steps.comeBack.name'](),
          next: null,
          subject:
            m['dashboard.automationStarters.automationStarters.10.draft.steps.comeBack.subject'](),
          html: '<p>Here is what is new. Your account is as you left it.</p>',
        },
      ],
    },
  },
]

export const DASHBOARD_AUTOMATION_STARTER_OPTIONS = (): DesignSystemOption[] =>
  DASHBOARD_AUTOMATION_STARTERS().map((starter) => ({
    value: starter.id,
    label: starter.label,
    description: starter.description,
  }))

export const dashboardAutomationStarter = (id: string | undefined): DashboardAutomationStarter =>
  DASHBOARD_AUTOMATION_STARTERS().find((starter) => starter.id === id) ??
  DASHBOARD_AUTOMATION_BLANK()
