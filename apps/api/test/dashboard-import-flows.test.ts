import { describe, expect, test } from 'bun:test'
import { durationOf, resendFlowOf } from '#api/lib/dashboard/import-flow'
import type {
  DashboardImportFlowRefs,
  DashboardSourceAutomation,
} from '#api/types/interfaces/dashboard-imports'

const HERE: any = { id: 'tpl_here', name: 'Here', status: 'published' }
const DRAFT: any = { id: 'tpl_draft', name: 'Still a draft', status: 'draft' }

const refs: DashboardImportFlowRefs = {
  template: async (ref) => (ref === 'known' ? HERE : ref === 'drafted' ? DRAFT : null),
  audience: async (segment) => (segment === 'seg' ? 'aud_here' : null),
  topic: async (topic) => (topic === 'top' ? 'topic_here' : null),
}

const automation = (steps: any[], connections: string[][]): DashboardSourceAutomation => ({
  id: 'auto_1',
  name: 'Flow',
  status: 'enabled',
  steps: steps.map((step) => ({ key: step.key, type: step.type, config: step.config ?? {} })),
  connections: connections.map(([from = '', to = '', type = 'default']) => ({ from, to, type })),
})

const start = (event = 'thing.done') => ({ key: 'start', type: 'trigger', config: { event_name: event } })

const flowOf = (steps: any[], connections: string[][]) => resendFlowOf(automation(steps, connections), refs)

const problemOf = async (steps: any[], connections: string[][]) => (await flowOf(steps, connections)).problem

const checked = (config: any) => problemOf([start(), { key: 'check', type: 'condition', config }], [['start', 'check']])

describe('one automation from Resend, step by step', () => {
  test('reads the lengths Resend writes in words', () => {
    expect(durationOf('1 hour')).toEqual({ amount: 1, unit: 'hours' })
    expect(durationOf('3 days')).toEqual({ amount: 3, unit: 'days' })
    expect(durationOf('7 days')).toEqual({ amount: 7, unit: 'days' })
    expect(durationOf('2 weeks')).toEqual({ amount: 2, unit: 'weeks' })
    expect(durationOf('90 min')).toEqual({ amount: 90, unit: 'minutes' })
    expect(durationOf('1.5 hours')).toEqual({ amount: 90, unit: 'minutes' })
    expect(durationOf('1 day 2 hours')).toEqual({ amount: 26, unit: 'hours' })
    expect(durationOf('1 day and 12 hours')).toEqual({ amount: 36, unit: 'hours' })
    expect(durationOf('2 Hours')).toEqual({ amount: 2, unit: 'hours' })
    expect(durationOf('120 seconds')).toEqual({ amount: 2, unit: 'minutes' })
    expect(durationOf('30 seconds')).toBeNull()
    expect(durationOf('soon')).toBeNull()
    expect(durationOf('1 month')).toBeNull()
    expect(durationOf('400 days')).toBeNull()
    expect(durationOf('')).toBeNull()
  })

  test('starts on the event of the trigger, and leaves out one this product cannot take the same way', async () => {
    expect(await flowOf([start('user.signed_up')], [])).toEqual({
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [],
      notes: [],
      problem: null,
    })
    expect(await problemOf([start('contact.created')], [])).toBe(
      'Left out: step start names the event contact.created, which is a built-in event here that a program cannot send. Build it again here by hand.',
    )
    expect(await problemOf([start('resend:contact.created')], [])).toContain("one of Resend's own")
    expect(await problemOf([start('signed up')], [])).toContain('not a name an event can have here')
    expect(await problemOf([start('')], [])).toContain('step start names no event')
    expect(await problemOf([{ key: 'wait', type: 'delay', config: { duration: '1 hour' } }], [])).toBe(
      'Left out: it has no trigger. Build it again here by hand.',
    )
    expect(await problemOf([start(), { ...start(), key: 'again' }], [])).toContain('more than one trigger')
    expect(
      await problemOf([start(), { key: 'sms', type: 'send_sms', config: {} }], [['start', 'sms']]),
    ).toContain('step sms is a send_sms step, which this product does not have')
    expect(
      await problemOf([start(), { key: 'wait', type: 'delay', config: { duration: '1 hour' } }], []),
    ).toContain('step start leads to no step')
  })

  test('keeps every operator Resend has, the contact, the waited event and one level of groups', async () => {
    const operators: Record<string, string> = {
      eq: 'equals',
      neq: 'not_equals',
      gt: 'greater_than',
      gte: 'greater_or_equal',
      lt: 'less_than',
      lte: 'less_or_equal',
      contains: 'contains',
      starts_with: 'starts_with',
      ends_with: 'ends_with',
    }
    for (const [theirs, ours] of Object.entries(operators)) {
      const flow = await flowOf(
        [start(), { key: 'check', type: 'condition', config: { type: 'rule', field: 'event.total', operator: theirs, value: 5 } }],
        [['start', 'check']],
      )
      const conditions: any = flow.steps[0]?.conditions
      expect(conditions).toEqual([{ kind: 'data', field: 'total', operator: ours, value: 5 }])
    }
    for (const operator of ['exists', 'is_empty']) {
      const flow = await flowOf(
        [start(), { key: 'check', type: 'condition', config: { type: 'rule', field: 'event.coupon', operator } }],
        [['start', 'check']],
      )
      const conditions: any = flow.steps[0]?.conditions
      expect(conditions).toEqual([{ kind: 'data', field: 'coupon', operator }])
    }
    const flow = await flowOf(
      [
        start(),
        { key: 'wait', type: 'wait_for_event', config: { event_name: 'order.shipped' } },
        {
          key: 'check',
          type: 'condition',
          config: {
            type: 'or',
            rules: [
              {
                type: 'and',
                rules: [
                  { type: 'rule', field: 'event.total', operator: 'lt', value: 10 },
                  { type: 'rule', field: 'contact.email', operator: 'ends_with', value: '@example.com' },
                ],
              },
              { type: 'rule', field: 'contact.unsubscribed', operator: 'neq', value: true },
              { type: 'rule', field: 'contact.unsubscribed', operator: 'eq', value: true },
              { type: 'rule', field: 'event.plan', operator: 'neq', value: { var: 'contact.properties.plan' } },
              { type: 'rule', field: 'wait_events.order.shipped.box.size', operator: 'eq', value: 'large' },
            ],
          },
        },
      ],
      [
        ['start', 'wait'],
        ['wait', 'check', 'event_received'],
      ],
    )
    expect(flow.problem).toBeNull()
    expect(flow.steps).toEqual([
      { id: 'wait', kind: 'wait_for_event', event: 'order.shipped', yes: 'check', no: null },
      {
        id: 'check',
        kind: 'condition',
        match: 'any',
        conditions: [
          {
            kind: 'group',
            match: 'all',
            conditions: [
              { kind: 'data', field: 'total', operator: 'less_than', value: 10 },
              { kind: 'contact', field: 'email', operator: 'ends_with', value: '@example.com' },
            ],
          },
          { kind: 'subscribed' },
          { kind: 'subscribed', not: true },
          { kind: 'data', field: 'plan', operator: 'not_equals', value: '{{plan}}' },
          { kind: 'waited', event: 'order.shipped', field: 'box.size', operator: 'equals', value: 'large' },
        ],
        yes: null,
        no: null,
      },
    ])
  })

  test('leaves out an automation whose condition cannot be tested the same way here, and names the step', async () => {
    expect(await checked({ type: 'rule', field: 'event.coupon', operator: 'eq', value: null })).toBe(
      'Left out: step check compares event.coupon with a value a condition here cannot hold. Build it again here by hand.',
    )
    expect(await checked({ type: 'rule', field: 'metadata.source', operator: 'eq', value: 'ads' })).toContain(
      'step check tests metadata.source, which a condition here cannot read the same way',
    )
    expect(
      await checked({ type: 'rule', field: 'contact.properties.status', operator: 'eq', value: 'vip' }),
    ).toContain('tests contact.properties.status')
    expect(await checked({ type: 'rule', field: 'contact.created_at', operator: 'exists' })).toContain(
      'tests contact.created_at',
    )
    expect(await checked({ type: 'rule', field: 'contact.unsubscribed', operator: 'exists' })).toContain(
      'tests contact.unsubscribed',
    )
    expect(await checked({ type: 'rule', field: 'contact.unsubscribed', operator: 'eq', value: 'yes' })).toContain(
      'compares contact.unsubscribed',
    )
    expect(await checked({ type: 'rule', field: 'event.plan', operator: 'matches', value: 'p.*' })).toContain(
      'compares with "matches"',
    )
    expect(
      await checked({ type: 'rule', field: 'event.total', operator: 'gt', value: { var: 'event.cart.total' } }),
    ).toContain('compares event.total')
    expect(
      await checked({ type: 'rule', field: 'wait_events.order.shipped.carrier', operator: 'exists' }),
    ).toContain('tests wait_events.order.shipped.carrier')
    expect(await checked({ type: 'and', rules: [] })).toContain('no rule in it')
    expect(
      await checked({
        type: 'and',
        rules: Array.from({ length: 11 }, () => ({ type: 'rule', field: 'event.a', operator: 'exists' })),
      }),
    ).toContain('more than 10 rules in one group')
    expect(await checked({ type: 'xor', rules: [] })).toContain('the type "xor"')
    expect(
      await checked({
        type: 'and',
        rules: [{ type: 'or', rules: [{ type: 'and', rules: [{ type: 'rule', field: 'event.a', operator: 'exists' }] }] }],
      }),
    ).toContain('nests its rules deeper than a condition here can')
  })

  test('turns variables into slots, and leaves out the ones no slot holds the same way', async () => {
    const send = (config: any) => flowOf([start(), { key: 'mail', type: 'send_email', config }], [['start', 'mail']])
    const fine = await send({
      template: {
        id: 'known',
        variables: {
          A: 'text',
          B: 3,
          C: true,
          D: { var: 'event.order_id' },
          E: { var: 'contact.first_name' },
          F: { var: 'contact.properties.plan' },
          G: { var: 'contact.email' },
        },
      },
      from: ' Acme <hello@mail.example.com> ',
      subject: 'Hi {{{NAME}}} and {{{user.link}}}',
      reply_to: ['one@mail.example.com', 'two@mail.example.com'],
      topic_id: 'top',
    })
    expect(fine.problem).toBeNull()
    expect(fine.steps).toEqual([
      {
        id: 'mail',
        kind: 'send_email',
        template: 'tpl_here',
        variables: {
          A: 'text',
          B: '3',
          C: 'true',
          D: '{{order_id}}',
          E: '{{first_name}}',
          F: '{{plan}}',
          G: '{{email}}',
        },
        from: 'Acme <hello@mail.example.com>',
        subject: 'Hi {{NAME}} and {{{user.link}}}',
        replyTo: 'one@mail.example.com',
        topicId: 'topic_here',
        next: null,
      },
    ])
    expect(fine.notes).toEqual([
      'Step mail: It had more than one reply address. The first one was kept.',
      'Step mail: {{{user.link}}} has no equivalent here and was left as written.',
    ])
    const drafted = await send({ template: { id: 'drafted' }, topic_id: 'elsewhere' })
    expect(drafted.steps[0]).toMatchObject({ template: 'tpl_draft' })
    expect(drafted.steps[0]?.topicId).toBeUndefined()
    expect(drafted.notes).toEqual([
      'Step mail: its template Still a draft is a draft here. Publish the template before the automation.',
      'Step mail: its topic was not brought over, so it would send to everyone. Choose a topic before you publish.',
    ])
    const missing = await send({ template: { id: 'welcome-email' } })
    expect(missing.steps[0]).toMatchObject({ template: 'welcome-email' })
    expect(missing.notes[0]).toContain('its template welcome-email was not brought over')
    expect((await send({ template: { id: 'known', variables: { G: { var: 'event.first_name' } } } })).problem).toBe(
      'Left out: step mail uses event.first_name, which no slot here holds the same way. Build it again here by hand.',
    )
    expect((await send({ template: { id: 'known', variables: { H: { var: 'event.cart.total' } } } })).problem).toContain(
      'uses event.cart.total',
    )
    expect((await send({ template: { id: 'known', variables: { I: { nested: true } } } })).problem).toContain(
      'fills I with a value an email here cannot take',
    )
    expect((await send({ template: { id: 'known', variables: { J: null } } })).problem).toContain('fills J')
    expect((await send({ template: {} })).problem).toContain('step mail sends no template')
  })

  test('updates, adds and deletes a contact as Resend does', async () => {
    const update = (config: any) =>
      flowOf([start(), { key: 'who', type: 'contact_update', config }], [['start', 'who']])
    const fine = await update({
      first_name: 'Ada',
      last_name: { var: 'event.surname' },
      unsubscribed: true,
      properties: { score: 5, gone: null, tier: { var: 'event.tier' }, note: 'kept' },
    })
    expect(fine.steps).toEqual([
      {
        id: 'who',
        kind: 'update_contact',
        firstName: 'Ada',
        lastName: '{{surname}}',
        subscription: 'unsubscribed',
        properties: { score: 5, gone: null, tier: '{{tier}}', note: 'kept' },
        next: null,
      },
    ])
    expect((await update({ first_name: null, unsubscribed: false })).steps[0]).toEqual({
      id: 'who',
      kind: 'update_contact',
      subscription: 'subscribed',
      next: null,
    })
    expect((await update({ unsubscribed: { var: 'event.opted_out' } })).problem).toContain(
      'step who uses event.opted_out',
    )
    expect((await update({ unsubscribed: 'yes' })).problem).toContain('sets unsubscribed to a value')
    expect((await update({ properties: { 'first-name': 'Ada' } })).problem).toContain(
      'sets the property first-name, a name a property cannot have here',
    )
    expect((await update({ first_name: { var: 'contact.properties.nickname' } })).steps[0]).toMatchObject({
      firstName: '{{nickname}}',
    })
    const joined = await flowOf(
      [
        start(),
        { key: 'join', type: 'add_to_segment', config: { segment_id: 'seg' } },
        { key: 'other', type: 'add_to_segment', config: { segment_id: 'missing' } },
        { key: 'gone', type: 'contact_delete', config: {} },
      ],
      [
        ['start', 'join'],
        ['join', 'other'],
        ['other', 'gone'],
      ],
    )
    expect(joined.steps).toEqual([
      { id: 'join', kind: 'add_to_audience', audienceId: 'aud_here', next: 'other' },
      { id: 'other', kind: 'add_to_audience', next: 'gone' },
      { id: 'gone', kind: 'delete_contact' },
    ])
    expect(joined.notes).toEqual([
      'Step other: its segment was not brought over, so it has no audience. Choose one before you publish.',
    ])
  })

  test('waits as Resend waits, with its timeout and its filter', async () => {
    const flow = await flowOf(
      [
        start('order.paid'),
        {
          key: 'wait',
          type: 'wait_for_event',
          config: {
            event_name: 'order.shipped',
            timeout: '2 days',
            filter_rule: { type: 'rule', field: 'event.order_id', operator: 'eq', value: { var: 'event.order_id' } },
          },
        },
        { key: 'pause', type: 'delay', config: { duration: '1 hour' } },
      ],
      [
        ['start', 'wait'],
        ['wait', 'pause', 'timeout'],
      ],
    )
    expect(flow.steps).toEqual([
      {
        id: 'wait',
        kind: 'wait_for_event',
        event: 'order.shipped',
        amount: 2,
        unit: 'days',
        match: 'all',
        conditions: [{ kind: 'data', field: 'order_id', operator: 'equals', value: '{{order_id}}' }],
        yes: null,
        no: 'pause',
      },
      { id: 'pause', kind: 'delay', amount: 1, unit: 'hours', next: null },
    ])
    expect(
      await problemOf(
        [start(), { key: 'wait', type: 'wait_for_event', config: { event_name: 'order.shipped', timeout: 'a while' } }],
        [['start', 'wait']],
      ),
    ).toContain('step wait waits "a while"')
    expect(
      await problemOf(
        [start(), { key: 'wait', type: 'wait_for_event', config: { event_name: 'email.opened' } }],
        [['start', 'wait']],
      ),
    ).toContain('step wait names the event email.opened, which is a built-in event here')
    expect(
      await problemOf([start(), { key: 'pause', type: 'delay', config: {} }], [['start', 'pause']]),
    ).toContain('step pause names no time to wait')
  })

  test('turns the keys of Resend into step ids, and keeps the graph', async () => {
    const flow = await flowOf(
      [
        start(),
        { key: 'last', type: 'delay', config: { duration: '1 hour' } },
        { key: '1st-step', type: 'delay', config: { duration: '2 hours' } },
        { key: 'a-b', type: 'delay', config: { duration: '3 hours' } },
        { key: 'a_b', type: 'delay', config: { duration: '4 hours' } },
      ],
      [
        ['start', '1st-step'],
        ['1st-step', 'a-b'],
        ['a-b', 'a_b'],
        ['a_b', 'last'],
      ],
    )
    expect(flow.steps.map((step) => [step.id, step.next])).toEqual([
      ['step_1st_step', 'a_b'],
      ['a_b', 'a_b_2'],
      ['a_b_2', 'last'],
      ['last', null],
    ])
  })

  test('leaves out a graph a run here cannot follow, and names the step', async () => {
    const delay = (key: string) => ({ key, type: 'delay', config: { duration: '1 hour' } })
    expect(
      await problemOf(
        [start(), { key: 'gone', type: 'contact_delete', config: {} }, delay('after')],
        [
          ['start', 'gone'],
          ['gone', 'after'],
        ],
      ),
    ).toContain('step gone deletes the contact and goes on')
    expect(
      await problemOf(
        [start(), delay('a'), delay('b'), delay('c')],
        [
          ['start', 'a'],
          ['a', 'b'],
          ['a', 'c'],
        ],
      ),
    ).toContain('step a goes two ways at once')
    expect(
      await problemOf(
        [start(), delay('a'), delay('b')],
        [
          ['start', 'a'],
          ['a', 'b', 'condition_met'],
        ],
      ),
    ).toContain('step a has a condition_met connection, which that kind of step does not have')
    expect(
      await problemOf(
        [start(), delay('a')],
        [
          ['start', 'a'],
          ['a', 'ghost'],
        ],
      ),
    ).toContain('step a leads to ghost, a step the automation does not have')
    expect(
      await problemOf(
        [
          start(),
          delay('a'),
          { key: 'b', type: 'condition', config: { type: 'rule', field: 'event.again', operator: 'exists' } },
        ],
        [
          ['start', 'a'],
          ['a', 'b'],
          ['b', 'a', 'condition_met'],
        ],
      ),
    ).toBe(
      'Left out: step a leads back to an earlier step, which a flow here does only through a loop step. Build it again here by hand.',
    )
    expect(await problemOf([start(), delay('a'), delay('a')], [['start', 'a']])).toContain(
      'two of its steps have the key a',
    )
  })
})
