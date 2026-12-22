export interface Provider {
  allowed: (request: Request, body: Record<string, any>) => boolean
  answers: Record<string, (query: URLSearchParams, body: Record<string, any>) => unknown>
}

export const MOVE_ENV = {
  SENDGRID_API_KEY: 'SG.key',
  MAILGUN_API_KEY: 'mailgun-key',
  MAILGUN_DOMAIN: 'mail.example.com',
  POSTMARK_SERVER_TOKEN: 'postmark-token',
  MAILCHIMP_API_KEY: 'mailchimp-key',
  MAILCHIMP_AUDIENCE_ID: 'abc123',
  MAILCHIMP_TRANSACTIONAL_KEY: 'mandrill-key',
  CUSTOMER_IO_API_KEY: 'sk_us_key',
}

const bearer = (key: string) => (request: Request) => request.headers.get('authorization') === `Bearer ${key}`

const slice = <Item>(items: Item[], query: URLSearchParams, skip: string, most: number): Item[] => {
  const limit = Number(query.get('limit') ?? query.get('count'))
  if (!limit || limit > most) throw new Error(`a page of ${limit}, where ${most} is the most`)
  return items.slice(Number(query.get(skip) ?? 0), Number(query.get(skip) ?? 0) + limit)
}

const many = <Item>(count: number, item: Item): Item[] => Array.from({ length: count }, () => item)

const bounced = (email: string) => ({ created: 1250337600, email, reason: '550 5.1.1 User unknown', status: '5.1.1' })

const sendgridTemplate = (id: string, name: string, active: Record<string, unknown>) => ({
  id,
  name,
  generation: 'dynamic',
  updated_at: '2026-11-12 12:00:09',
  versions: [
    { id: `${id}-old`, template_id: id, active: 0, name: 'Old', subject: 'Old', html_content: '<p>Old</p>', plain_content: 'Old' },
    { id: `${id}-new`, template_id: id, active: 1, name: 'New', generate_plain_content: true, ...active },
  ],
})

const SENDGRID_TEMPLATES = [
  sendgridTemplate('d-1', 'Welcome', {
    subject: 'Welcome, {{user.firstName}}',
    html_content: '<p>Hello {{ user.firstName }}, thank you for writing about {{insert businessName "default=your shop"}}.</p>',
    plain_content: 'Hello {{user.firstName}}, thank you for writing about {{insert businessName "default=your shop"}}.',
  }),
  sendgridTemplate('d-2', 'Invoice', {
    subject: 'Invoice {{number}}',
    html_content: '{{#each lines}}<p>{{this.name}}</p>{{/each}}<p>{{{footer}}}</p>',
    plain_content: 'Invoice {{number}}',
  }),
]

const mailgunPage = (list: string, pages: unknown[][]) => (query: URLSearchParams) => {
  if (Number(query.get('limit')) > 1000) throw new Error('Mailgun answers 1000 at most')
  const at = Number(query.get('p') ?? 0)
  const to = (page: number) => `https://api.mailgun.net/v3/mail.example.com/${list}?limit=1000&page=next&p=${page}`
  return { items: pages[at] ?? [], paging: { previous: to(at - 1), first: to(0), next: to(at + 1), last: to(pages.length - 1) } }
}

const mailchimpMember = (email: string, status: string, more: Record<string, unknown> = {}) => ({
  id: email,
  email_address: email,
  status,
  merge_fields: { FNAME: '', LNAME: '', PHONE: '', ADDRESS: '' },
  interests: {},
  tags: [],
  ...more,
})

const MAILCHIMP_MEMBERS = [
  mailchimpMember('grace@example.com', 'subscribed', {
    merge_fields: { FNAME: 'Grace', LNAME: 'Hopper', PLAN: 'team', SEATS: 12, ADDRESS: { city: 'New York' } },
    tags: [{ id: 1, name: 'Customers' }, { id: 2, name: 'Beta testers' }],
  }),
  mailchimpMember('left@example.com', 'unsubscribed', { merge_fields: { FNAME: 'Lee', LNAME: '' } }),
  mailchimpMember('waiting@example.com', 'pending'),
  mailchimpMember('buyer@example.com', 'transactional'),
  mailchimpMember('old@example.com', 'archived'),
  ...many(1000, mailchimpMember('cleaned@example.com', 'cleaned')),
  mailchimpMember('cleaned-too@example.com', 'cleaned'),
]

const customerIoPerson = (id: string, attributes: Record<string, string>, unsubscribed: boolean, preferences?: unknown) => ({
  customer: {
    id,
    identifiers: { cio_id: id, email: attributes.email, id },
    attributes: {
      cio_id: id,
      created_at: '1716899490',
      ...attributes,
      ...(preferences ? { _cio_subscription_preferences_computed: JSON.stringify(preferences) } : {}),
    },
    timestamps: { created_at: 1716899490 },
    unsubscribed,
    devices: [],
  },
})

const CUSTOMER_IO_PEOPLE = [
  customerIoPerson('c1', { email: 'grace@example.com', first_name: 'Grace', last_name: 'Hopper', plan: 'team', last_seen: '1716899490' }, false, {
    topics: { topic_1: true, topic_2: false },
    channels: { email: true, sms: true },
  }),
  customerIoPerson('c2', { email: 'left@example.com' }, true),
  customerIoPerson('c3', { email: 'gmail-button@example.com' }, false, { topics: { topic_1: true, topic_2: true }, channels: { email: false } }),
]

export const PROVIDERS: Record<string, Provider> = {
  'api.sendgrid.com': {
    allowed: bearer(MOVE_ENV.SENDGRID_API_KEY),
    answers: {
      'GET /v3/suppression/bounces': (query) =>
        slice([...many(500, bounced('gone@example.com')), bounced('gone-too@example.com')], query, 'offset', 500),
      'GET /v3/suppression/invalid_emails': (query) =>
        slice([{ created: 1449953655, email: 'ada@@example.com', reason: 'Mail domain mentioned in email address is unknown' }], query, 'offset', 500),
      'GET /v3/suppression/spam_reports': (query) =>
        slice([{ created: 1443651141, email: 'Spam@Example.com', ip: '10.63.202.100' }], query, 'offset', 500),
      'GET /v3/suppression/unsubscribes': (query) => slice([{ created: 1443651141, email: 'left@example.com' }], query, 'offset', 500),
      'GET /v3/asm/groups': () => [
        { id: 1, name: 'Weekly news', description: 'Every Monday', is_default: true, unsubscribes: 1 },
        { id: 2, name: 'Offers', description: '', is_default: false, unsubscribes: 2 },
      ],
      'GET /v3/asm/suppressions': () => [
        { email: 'test1@example.com', group_id: 1, group_name: 'Weekly news', created_at: 1410986704 },
        { email: 'test1@example.com', group_id: 2, group_name: 'Offers', created_at: 1411493671 },
        { email: 'test2@example.com', group_id: 2, group_name: 'Offers', created_at: 1411493671 },
      ],
      'GET /v3/templates': (query) => {
        if (query.get('generations') !== 'dynamic' || query.get('page_size') !== '200') throw new Error('legacy templates')
        const second = query.get('page_token') === 'two'
        const listed = (second ? SENDGRID_TEMPLATES.slice(1) : SENDGRID_TEMPLATES.slice(0, 1)).map((template) => ({ ...template, versions: [] }))
        const self = 'https://api.sendgrid.com/v3/templates?generations=dynamic&page_size=200'
        return { result: listed, _metadata: second ? { self, count: 2 } : { self, next: `${self}&page_token=two`, count: 2 } }
      },
      ...Object.fromEntries(SENDGRID_TEMPLATES.map((template) => [`GET /v3/templates/${template.id}`, () => template])),
    },
  },
  'api.mailgun.net': {
    allowed: (request) => request.headers.get('authorization') === `Basic ${btoa(`api:${MOVE_ENV.MAILGUN_API_KEY}`)}`,
    answers: {
      'GET /v3/mail.example.com/bounces': mailgunPage('bounces', [
        [{ address: 'gone@example.com', code: '550', error: 'No such mailbox', created_at: 'Thu, 11 Dec 2025 01:49:40 UTC' }],
        [{ address: 'gone-too@example.com', code: '550', error: 'No such mailbox', created_at: 'Thu, 11 Dec 2025 01:49:40 UTC' }],
      ]),
      'GET /v3/mail.example.com/complaints': mailgunPage('complaints', [[{ address: 'spam@example.com', created_at: 'Thu, 11 Dec 2025 01:49:40 UTC' }]]),
      'GET /v3/mail.example.com/unsubscribes': mailgunPage('unsubscribes', [
        [
          { address: 'left@example.com', tags: ['*'], created_at: 'Thu, 11 Dec 2025 01:49:40 UTC' },
          { address: 'one-tag@example.com', tags: ['newsletter'], created_at: 'Thu, 11 Dec 2025 01:49:40 UTC' },
        ],
      ]),
      'GET /v3/lists': (query) => ({
        total_count: 2,
        items: slice(
          [
            { address: 'news@mail.example.com', name: 'News', description: '', access_level: 'readonly', members_count: 102 },
            { address: 'beta@mail.example.com', name: '', description: '', access_level: 'readonly', members_count: 1 },
          ],
          query,
          'skip',
          100,
        ),
      }),
      'GET /v3/lists/news@mail.example.com/members': (query) => ({
        total_count: 102,
        items: slice(
          [
            { address: 'grace@example.com', name: 'Grace Brewster Hopper', vars: { Plan: 'team', age: 85, 'favourite colour': 'navy', notes: { a: 1 } }, subscribed: true },
            ...many(100, { address: 'left@example.com', name: '', vars: {}, subscribed: false }),
            { address: 'last@example.com', name: '', vars: {}, subscribed: true },
          ],
          query,
          'skip',
          100,
        ),
      }),
      'GET /v3/lists/beta@mail.example.com/members': (query) => ({
        total_count: 1,
        items: slice([{ address: 'grace@example.com', name: 'Grace Hopper', vars: {}, subscribed: true }], query, 'skip', 100),
      }),
      'GET /v3/mail.example.com/templates': mailgunPage('templates', [[{ name: 'welcome mail', description: '', id: '1' }], [{ name: 'invoice', description: '', id: '2' }]]),
      'GET /v3/mail.example.com/templates/welcome mail': (query) => {
        if (query.get('active') !== 'yes') throw new Error('no active version asked for')
        return { template: { name: 'welcome mail', id: '1', version: { tag: 'initial', active: true, engine: 'handlebars', template: '<p>Hello {{name}}</p>', headers: { Subject: 'Hello {{name}}' } } } }
      },
      'GET /v3/mail.example.com/templates/invoice': () => ({
        template: { name: 'invoice', id: '2', version: { tag: 'initial', active: true, engine: 'handlebars', template: '{{#if paid}}<p>Paid</p>{{else}}<p>Due</p>{{/if}}' } },
      }),
    },
  },
  'api.postmarkapp.com': {
    allowed: (request) => request.headers.get('x-postmark-server-token') === MOVE_ENV.POSTMARK_SERVER_TOKEN,
    answers: {
      'GET /message-streams': () => ({
        MessageStreams: [
          { ID: 'outbound', ServerID: 1, Name: 'Transactional', Description: '', MessageStreamType: 'Transactional', ArchivedAt: null },
          { ID: 'inbound', ServerID: 1, Name: 'Inbound', Description: '', MessageStreamType: 'Inbound', ArchivedAt: null },
          { ID: 'news', ServerID: 1, Name: 'Newsletter', Description: 'Every Monday', MessageStreamType: 'Broadcasts', ArchivedAt: null },
        ],
        TotalCount: 3,
      }),
      'GET /message-streams/outbound/suppressions/dump': () => ({
        Suppressions: [
          { EmailAddress: 'gone@example.com', SuppressionReason: 'HardBounce', Origin: 'Recipient', CreatedAt: '2026-12-10T08:58:33-05:00' },
          { EmailAddress: 'no-mail@example.com', SuppressionReason: 'ManualSuppression', Origin: 'Customer', CreatedAt: '2026-12-10T08:58:33-05:00' },
        ],
      }),
      'GET /message-streams/news/suppressions/dump': () => ({
        Suppressions: [
          { EmailAddress: 'spam@example.com', SuppressionReason: 'SpamComplaint', Origin: 'Recipient', CreatedAt: '2026-12-10T08:58:33-05:00' },
          { EmailAddress: 'left@example.com', SuppressionReason: 'ManualSuppression', Origin: 'Recipient', CreatedAt: '2026-12-10T08:58:33-05:00' },
        ],
      }),
      'GET /templates': () => ({
        TotalCount: 2,
        Templates: [
          { Active: true, TemplateId: 1234, Name: 'Reset link', Alias: 'reset-link', TemplateType: 'Standard', LayoutTemplate: 'my-layout' },
          { Active: true, TemplateId: 5678, Name: 'Order lines', Alias: null, TemplateType: 'Standard', LayoutTemplate: null },
        ],
      }),
      'GET /templates/1234': () => ({
        TemplateId: 1234,
        Name: 'Reset link',
        Subject: 'Reset it, {{name}}',
        HtmlBody: '<p>Hi {{ name }}, <a href="{{action_url}}">reset it</a>.</p>',
        TextBody: 'Hi {{ name }}: {{action_url}}',
        LayoutTemplate: 'my-layout',
      }),
      'GET /templates/my-layout': () => ({
        TemplateId: 9,
        Name: 'My layout',
        TemplateType: 'Layout',
        HtmlBody: '<html><body>{{{ @content }}}<p>Acme</p></body></html>',
        TextBody: '{{{ @content }}}\nAcme',
      }),
      'GET /templates/5678': () => ({
        TemplateId: 5678,
        Name: 'Order lines',
        Subject: 'Your receipt',
        HtmlBody: '{{#each lines}}<p>{{description}}</p>{{/each}}{{^lines}}<p>Nothing</p>{{/lines}}',
        TextBody: '',
        LayoutTemplate: null,
      }),
    },
  },
  'api.mailchimp.com': {
    allowed: bearer(MOVE_ENV.MAILCHIMP_API_KEY),
    answers: {
      'GET /3.0/lists/abc123': () => ({ id: 'abc123', name: 'Acme customers', stats: { member_count: 1 } }),
      'GET /3.0/lists/abc123/members': (query) => {
        const wanted = MAILCHIMP_MEMBERS.filter((member) => member.status === query.get('status'))
        return { members: slice(wanted, query, 'offset', 1000), list_id: 'abc123', total_items: wanted.length }
      },
    },
  },
  'mandrillapp.com': {
    allowed: (request, body) => request.method === 'POST' && body.key === MOVE_ENV.MAILCHIMP_TRANSACTIONAL_KEY,
    answers: {
      'POST /api/1.4/rejects/list': (query, body) => [
        { email: 'gone@example.com', reason: 'hard-bounce', detail: '550', expired: false, sender: null },
        { email: 'full@example.com', reason: 'soft-bounce', detail: '452', expired: false, sender: null },
        { email: 'one-sender@example.com', reason: 'custom', detail: '', expired: false, sender: 'news@mail.example.com' },
        ...(body.include_expired ? [{ email: 'left@example.com', reason: 'unsub', detail: '', expired: true, sender: null }] : []),
      ],
      'POST /api/1.4/templates/list': () => [
        {
          slug: 'welcome',
          name: 'Welcome',
          code: '<p>A draft</p>',
          subject: 'A draft',
          text: 'A draft',
          publish_name: 'Welcome',
          publish_code: '<p>Hello *|FNAME|*</p>*|IF:PLAN|*<p>Your plan: *|PLAN|*</p>*|END:IF|*',
          publish_subject: 'Hello *|FNAME|*',
          publish_text: null,
        },
        { slug: 'draft', name: 'Never published', code: '<p>Only a draft</p>', subject: 'Draft', text: 'Only a draft', publish_code: null, publish_subject: null, publish_text: null },
      ],
    },
  },
  'api.customer.io': {
    allowed: bearer(MOVE_ENV.CUSTOMER_IO_API_KEY),
    answers: {
      'GET /v1/esp/suppression/bounces': (query) => ({ category: 'bounces', suppressions: slice([{ created: 1716899490, email: 'gone@example.com', reason: '550', status: '5.1.1' }], query, 'offset', 1000) }),
      'GET /v1/esp/suppression/spam_reports': () => ({ category: 'spam_reports', suppressions: null }),
      'GET /v1/subscription_topics': () => ({
        topics: [
          { id: 1, identifier: 'topic_1', name: 'Product news', description: 'What is new', subscribed_by_default: true },
          { id: 2, identifier: 'topic_2', name: 'Offers', description: '', subscribed_by_default: false },
        ],
      }),
      'POST /v1/customers': (query, body) => {
        if (JSON.stringify(body.filter) !== '{"and":[{"attribute":{"field":"email","operator":"exists"}}]}') throw new Error('another filter')
        const second = query.get('start') === 'two'
        const page = second ? CUSTOMER_IO_PEOPLE.slice(2) : CUSTOMER_IO_PEOPLE.slice(0, 2)
        return { identifiers: page.map((entry) => entry.customer.identifiers), ids: page.map((entry) => entry.customer.id), next: second ? '' : 'two' }
      },
      'POST /v1/customers/attributes': (query, body) => {
        if (query.get('id_type') !== 'cio_id' || body.ids.length > 100) throw new Error('100 ids at most')
        return { customers: CUSTOMER_IO_PEOPLE.filter((entry) => body.ids.includes(entry.customer.id)) }
      },
      'GET /v1/transactional': () => ({ messages: [{ id: 7, name: 'Receipt', description: '', send_to_unsubscribed: true }] }),
      'GET /v1/transactional/7/contents': () => ({
        contents: [
          { id: 1, name: 'Receipt', type: 'email', language: '', subject: 'Order {{trigger.order}}', body: '<p>Hi {{customer.first_name}}, order {{ trigger.order }}.</p>', from: 'Acme <billing@mail.example.com>' },
          { id: 2, name: 'Receipt', type: 'email', language: 'fr', subject: 'Commande {{trigger.order}}', body: '{% if trigger.paid %}<p>Merci</p>{% endif %}', from: 'Acme <billing@mail.example.com>' },
        ],
      }),
    },
  },
}
