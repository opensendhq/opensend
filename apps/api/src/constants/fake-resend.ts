import { DASHBOARD_KEY_ACCESS } from '#api/constants/dashboard-sets'
import type { FakeResendAccount } from '#api/types/interfaces/fake-resend'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

export const FAKE_RESEND_FULL_KEY: string = 're_full_access_sample_key'

export const FAKE_RESEND_SENDING_KEY: string = 're_sending_only_sample_key'

export const FAKE_RESEND_OK: number = 200

export const FAKE_RESEND_RESTRICTED_STATUS: number = 401

export const FAKE_RESEND_INVALID_STATUS: number = 403

export const FAKE_RESEND_MISSING_STATUS: number = 404

export const FAKE_RESEND_RESTRICTED_MESSAGE: string =
  'This API key is restricted to only send emails'

export const FAKE_RESEND_INVALID_KEY: string = 'invalid_api_key'

export const FAKE_RESEND_INVALID_MESSAGE: string = 'API key is invalid'

export const FAKE_RESEND_MISSING: string = 'not_found'

export const FAKE_RESEND_MISSING_MESSAGE: string = 'The requested endpoint does not exist'

export const FAKE_RESEND_KEYS: Record<string, DashboardKeyAccessLevel> = {
  [FAKE_RESEND_FULL_KEY]: DASHBOARD_KEY_ACCESS.FULL,
  [FAKE_RESEND_SENDING_KEY]: DASHBOARD_KEY_ACCESS.SENDING,
}

export const FAKE_RESEND_BUSY_STATUS: number = 429

export const FAKE_RESEND_BUSY: string = 'rate_limit_exceeded'

export const FAKE_RESEND_BUSY_MESSAGE: string = 'Too many requests'

export const FAKE_RESEND_PAGE: number = 20

export const FAKE_RESEND_PAGE_MAX: number = 100

export const FAKE_RESEND_HOOK_SECRET: string = 'whsec_YSBzYW1wbGUgc2lnbmluZyBzZWNyZXT//iBvbmx5IGZvciB0ZXN0c/vv'

export const FAKE_RESEND_ACCOUNT: FakeResendAccount = {
  apiKeys: [
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-359bbd97381e',
      name: 'Production',
      last_used_at: '2026-11-27T18:04:11.000Z',
    },
    { id: '91f3c1d2-7d0a-4a55-9c1e-4b2b9a0f6f10', name: 'Staging', last_used_at: null },
  ],
  domains: [
    {
      id: 'd91cd9bd-1176-453e-8fc1-35364d380206',
      name: 'mail.example.com',
      region: 'us-east-1',
      open_tracking: true,
      click_tracking: false,
    },
    {
      id: '4dd369bc-aa82-4ff3-97de-514ae3000ee0',
      name: 'acme.dev',
      region: 'eu-west-1',
      open_tracking: true,
      click_tracking: true,
    },
    { id: '0c1f3a55-0a34-4b6e-9d0e-6a6f5e2f9b77', name: 'loja.example.com.br', region: 'sa-east-1' },
  ],
  segments: [
    { id: '78261eea-8f8b-4381-83c6-79fa7120f1cf', name: 'Customers' },
    { id: 'b6d24b8e-af0b-4c3c-be0c-000000000002', name: 'Newsletter' },
  ],
  contacts: [
    {
      id: 'e169aa45-1ecf-4183-9955-b1499d5701d3',
      email: 'ada@example.com',
      first_name: 'Ada',
      last_name: 'Lovelace',
      unsubscribed: false,
      segments: ['78261eea-8f8b-4381-83c6-79fa7120f1cf'],
      properties: { plan: { type: 'string', value: 'pro' } },
    },
    {
      id: '520784e2-887d-4c25-b53c-4ad46ad38100',
      email: 'grace@example.com',
      first_name: 'Grace',
      last_name: 'Hopper',
      unsubscribed: false,
      segments: ['78261eea-8f8b-4381-83c6-79fa7120f1cf', 'b6d24b8e-af0b-4c3c-be0c-000000000002'],
      topics: { 'b6d24b8e-af0b-4c3c-be0c-0000000000t1': 'opt_out' },
    },
    {
      id: '3deaccfb-f47f-440a-8875-ea14b1716b43',
      email: 'linus@example.com',
      first_name: 'Linus',
      last_name: null,
      unsubscribed: true,
      segments: ['b6d24b8e-af0b-4c3c-be0c-000000000002'],
    },
    {
      id: '9a3d1c6e-2f4b-4c8a-8d2e-7f1a5b6c9d01',
      email: 'margaret@example.com',
      first_name: 'Margaret',
      last_name: 'Hamilton',
      unsubscribed: false,
      segments: [],
    },
    {
      id: '9a3d1c6e-2f4b-4c8a-8d2e-7f1a5b6c9d02',
      email: 'alan@example.com',
      first_name: null,
      last_name: null,
      unsubscribed: true,
      segments: [],
    },
  ],
  templates: [
    {
      id: '34a080c9-b17d-4187-ad80-5af20266e535',
      name: 'Order shipped',
      alias: 'order-shipped',
      status: 'published',
      subject: 'Your order {{{ORDER}}} is on its way',
      html: '<p>Hi {{{NAME|there}}}, order {{{ORDER}}} left the warehouse.</p>',
      text: 'Hi {{{NAME|there}}}, order {{{ORDER}}} left the warehouse.',
      from: 'Acme <orders@mail.example.com>',
      reply_to: ['help@mail.example.com'],
      variables: [
        { key: 'NAME', fallback_value: 'there' },
        { key: 'ORDER', fallback_value: null },
      ],
    },
    {
      id: 'e169aa45-1ecf-4183-9955-000000000002',
      name: 'Password reset',
      alias: 'password-reset',
      status: 'draft',
      subject: 'Reset your password',
      html: '<p>Use this link within {{{MINUTES}}} minutes: {{{user.link}}}</p>',
      text: null,
      from: null,
      reply_to: null,
      variables: [{ key: 'MINUTES', fallback_value: 30 }],
    },
  ],
  broadcasts: [
    {
      id: '559ac32e-9ef5-46fb-82a1-b76b840c0f7b',
      name: 'Winter update',
      segment_id: '78261eea-8f8b-4381-83c6-79fa7120f1cf',
      audience_id: '78261eea-8f8b-4381-83c6-79fa7120f1cf',
      topic_id: 'b6d24b8e-af0b-4c3c-be0c-0000000000t1',
      status: 'draft',
      subject: 'News for {{{FIRST_NAME|you}}}',
      html: '<p>Hi {{{FIRST_NAME|there}}}</p><p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a></p>',
      text: null,
      from: 'Acme <news@mail.example.com>',
      reply_to: null,
    },
    {
      id: '559ac32e-9ef5-46fb-82a1-000000000002',
      name: 'Autumn update',
      segment_id: 'b6d24b8e-af0b-4c3c-be0c-000000000002',
      audience_id: 'b6d24b8e-af0b-4c3c-be0c-000000000002',
      status: 'sent',
      subject: 'Autumn',
      html: '<p>Autumn</p>',
      text: null,
      from: 'Acme <news@mail.example.com>',
      reply_to: null,
    },
  ],
  webhooks: [
    {
      id: '4dd369bc-aa82-4ff3-97de-000000000001',
      endpoint: 'https://hooks.example.com/resend',
      status: 'enabled',
      events: [
        'email.sent',
        'email.bounced',
        'contact.created',
        'inbox.email.received',
        'inbox.painted',
      ],
      signing_secret: FAKE_RESEND_HOOK_SECRET,
    },
    {
      id: '4dd369bc-aa82-4ff3-97de-000000000002',
      endpoint: 'https://hooks.example.com/contacts',
      status: 'enabled',
      events: ['contact.created', 'contact.deleted'],
      signing_secret: 'whsec_YW5vdGhlciBzYW1wbGUgc2VjcmV0//4gZm9yIG9uZSB0ZXN0++8h',
    },
  ],
  suppressions: [
    { id: 'e169aa45-1ecf-4183-9955-0000000000a1', email: 'bounced@example.com', origin: 'bounce' },
    { id: 'e169aa45-1ecf-4183-9955-0000000000a2', email: 'angry@example.com', origin: 'complaint' },
    { id: 'e169aa45-1ecf-4183-9955-0000000000a3', email: 'left@example.com', origin: 'manual' },
  ],
  topics: [
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000t1',
      name: 'Product news',
      description: 'What we shipped.',
      default_subscription: 'opt_in',
      visibility: 'public',
    },
  ],
  contactProperties: [
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000p1',
      key: 'plan',
      type: 'string',
      fallback_value: 'free',
    },
  ],
  automations: [
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000m1',
      name: 'Order follow-up',
      status: 'enabled',
      created_at: '2026-10-01 12:00:00.000000+00',
      updated_at: '2026-11-20 09:30:00.000000+00',
      steps: [
        { key: 'start', type: 'trigger', config: { event_name: 'order.paid' } },
        {
          key: 'confirm',
          type: 'send_email',
          config: {
            template: {
              id: '34a080c9-b17d-4187-ad80-5af20266e535',
              variables: {
                ORDER: { var: 'event.order_id' },
                NAME: { var: 'contact.first_name' },
              },
            },
            from: 'Acme <orders@mail.example.com>',
            subject: 'Order {{{ORDER}}} is confirmed',
            reply_to: 'help@mail.example.com',
            topic_id: 'b6d24b8e-af0b-4c3c-be0c-0000000000t1',
          },
        },
        {
          key: 'wait-for-shipping',
          type: 'wait_for_event',
          config: {
            event_name: 'order.shipped',
            timeout: '3 days',
            filter_rule: {
              type: 'rule',
              field: 'event.order_id',
              operator: 'eq',
              value: { var: 'event.order_id' },
            },
          },
        },
        {
          key: 'big_order',
          type: 'condition',
          config: {
            type: 'and',
            rules: [
              { type: 'rule', field: 'event.total', operator: 'gte', value: 100 },
              { type: 'rule', field: 'wait_events.order.shipped.carrier', operator: 'exists' },
            ],
          },
        },
        {
          key: 'vip',
          type: 'add_to_segment',
          config: { segment_id: '78261eea-8f8b-4381-83c6-79fa7120f1cf' },
        },
        {
          key: 'mark',
          type: 'contact_update',
          config: {
            first_name: { var: 'event.given_name' },
            unsubscribed: false,
            properties: { plan: 'pro', last_order: { var: 'event.order_id' } },
          },
        },
        {
          key: 'tracking',
          type: 'send_email',
          config: {
            template: {
              id: 'order-shipped',
              variables: { ORDER: { var: 'wait_events.order.shipped.order_id' } },
            },
          },
        },
        { key: 'late', type: 'delay', config: { duration: '1 day' } },
        {
          key: 'sorry',
          type: 'send_email',
          config: {
            template: {
              id: '34a080c9-b17d-4187-ad80-5af20266e535',
              variables: { ORDER: { var: 'event.order_id' } },
            },
            subject: 'Order {{{ORDER|you placed}}} is running late',
          },
        },
      ],
      connections: [
        { from: 'start', to: 'confirm', type: 'default' },
        { from: 'confirm', to: 'wait-for-shipping', type: 'default' },
        { from: 'wait-for-shipping', to: 'big_order', type: 'event_received' },
        { from: 'wait-for-shipping', to: 'late', type: 'timeout' },
        { from: 'big_order', to: 'vip', type: 'condition_met' },
        { from: 'big_order', to: 'tracking', type: 'condition_not_met' },
        { from: 'vip', to: 'mark', type: 'default' },
        { from: 'mark', to: 'tracking', type: 'default' },
        { from: 'late', to: 'sorry', type: 'default' },
      ],
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000m2',
      name: 'Data removal',
      status: 'disabled',
      created_at: '2026-10-14 08:00:00.000000+00',
      updated_at: '2026-10-14 08:00:00.000000+00',
      steps: [
        { key: 'start', type: 'trigger', config: { event_name: 'user.deleted' } },
        { key: 'grace', type: 'delay', config: { duration: '30 minutes' } },
        {
          key: 'choose',
          type: 'condition',
          config: {
            type: 'or',
            rules: [
              { type: 'rule', field: 'contact.unsubscribed', operator: 'eq', value: true },
              { type: 'rule', field: 'event.reason', operator: 'eq', value: 'gdpr' },
            ],
          },
        },
        { key: 'forget', type: 'contact_delete', config: {} },
        {
          key: 'farewell',
          type: 'send_email',
          config: {
            template: { id: 'f3b1c2d4-5e6f-4a7b-8c9d-00000000dead' },
            from: 'Acme <hello@mail.example.com>',
          },
        },
      ],
      connections: [
        { from: 'start', to: 'grace', type: 'default' },
        { from: 'grace', to: 'choose', type: 'default' },
        { from: 'choose', to: 'forget', type: 'condition_met' },
        { from: 'choose', to: 'farewell', type: 'condition_not_met' },
      ],
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000m3',
      name: 'Win back',
      status: 'draining',
      created_at: '2026-09-02 15:45:00.000000+00',
      updated_at: '2026-11-30 10:00:00.000000+00',
      steps: [
        { key: 'start', type: 'trigger', config: { event_name: 'subscription.canceled' } },
        { key: 'pause', type: 'delay', config: { duration: '2 weeks' } },
        {
          key: 'still_free',
          type: 'condition',
          config: { type: 'rule', field: 'contact.properties.plan', operator: 'eq', value: 'free' },
        },
        {
          key: 'offer',
          type: 'send_email',
          config: {
            template: { id: 'e169aa45-1ecf-4183-9955-000000000002' },
            topic_id: 'b6d24b8e-af0b-4c3c-be0c-0000000000t9',
          },
        },
        {
          key: 'rejoin',
          type: 'add_to_segment',
          config: { segment_id: 'b6d24b8e-af0b-4c3c-be0c-0000000000s9' },
        },
      ],
      connections: [
        { from: 'start', to: 'pause', type: 'default' },
        { from: 'pause', to: 'still_free', type: 'default' },
        { from: 'still_free', to: 'offer', type: 'condition_met' },
        { from: 'offer', to: 'rejoin', type: 'default' },
      ],
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000m4',
      name: 'Cart reminder',
      status: 'enabled',
      created_at: '2026-11-05 18:20:00.000000+00',
      updated_at: '2026-11-05 18:20:00.000000+00',
      steps: [
        { key: 'start', type: 'trigger', config: { event_name: 'cart.updated' } },
        { key: 'wait', type: 'delay', config: { duration: '4 hours' } },
        {
          key: 'worth_it',
          type: 'condition',
          config: {
            type: 'or',
            rules: [
              {
                type: 'and',
                rules: [
                  {
                    type: 'or',
                    rules: [
                      { type: 'rule', field: 'event.items', operator: 'gte', value: 3 },
                      { type: 'rule', field: 'event.total', operator: 'gte', value: 50 },
                    ],
                  },
                  { type: 'rule', field: 'contact.unsubscribed', operator: 'eq', value: false },
                ],
              },
              { type: 'rule', field: 'contact.properties.plan', operator: 'eq', value: 'pro' },
            ],
          },
        },
        {
          key: 'remind',
          type: 'send_email',
          config: { template: { id: '34a080c9-b17d-4187-ad80-5af20266e535' } },
        },
      ],
      connections: [
        { from: 'start', to: 'wait', type: 'default' },
        { from: 'wait', to: 'worth_it', type: 'default' },
        { from: 'worth_it', to: 'remind', type: 'condition_met' },
      ],
    },
  ],
  events: [
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000e1',
      name: 'order.paid',
      schema: { order_id: 'string', total: 'number', paid_at: 'date' },
      created_at: '2026-10-01 11:58:00.000000+00',
      updated_at: '2026-10-01 11:58:00.000000+00',
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000e2',
      name: 'order.shipped',
      schema: { order_id: 'string', carrier: 'string' },
      created_at: '2026-10-01 11:59:00.000000+00',
      updated_at: '2026-10-01 11:59:00.000000+00',
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000e3',
      name: 'user.deleted',
      schema: null,
      created_at: '2026-10-14 07:55:00.000000+00',
      updated_at: '2026-10-14 07:55:00.000000+00',
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000e4',
      name: 'subscription.canceled',
      schema: { plan: 'string', 'cancel-reason': 'string', churned: 'boolean' },
      created_at: '2026-09-02 15:40:00.000000+00',
      updated_at: '2026-09-02 15:40:00.000000+00',
    },
    {
      id: 'b6d24b8e-af0b-4c3c-be0c-0000000000e5',
      name: 'contact.upgraded',
      schema: { plan: 'string' },
      created_at: '2026-11-11 13:00:00.000000+00',
      updated_at: '2026-11-11 13:00:00.000000+00',
    },
  ],
  inboxes: [
    {
      id: 'b3e2b2b6-3f0e-4c8e-9ad3-2f43a1e2c7f1',
      name: 'Customer Support',
      email_address: 'support@mail.example.com',
      from_name: 'Acme Support',
      labels: [
        { id: '7c9e6679-7425-40de-944b-e07fc1f90ae7', name: 'Billing', color: '#2563eb' },
        { id: '7c9e6679-7425-40de-944b-e07fc1f90ae8', name: 'Bug', color: '#DC2626' },
      ],
      agent: {
        id: 'b3e2b2b6-3f0e-4c8e-9ad3-2f43a1e2c7f1',
        instructions: 'Label every question about an invoice Billing and draft a short answer.',
        tone: 'concise_casual',
        actions: ['add_labels', 'draft_reply'],
      },
    },
    {
      id: 'b3e2b2b6-3f0e-4c8e-9ad3-2f43a1e2c7f2',
      name: null,
      email_address: 'Hello@acme.dev',
      from_name: null,
      labels: [],
      agent: {
        id: 'b3e2b2b6-3f0e-4c8e-9ad3-2f43a1e2c7f2',
        instructions: null,
        tone: null,
        actions: [],
      },
    },
  ],
}

export const FAKE_RESEND_ID: string = '([^/]+)'
