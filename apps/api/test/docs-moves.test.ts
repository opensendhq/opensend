import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DASHBOARD_DOCS_API_URL } from '#api/constants/dashboard-docs-world'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { PRODUCT_CLASS, PRODUCT_PACKAGE, PRODUCT_SLUG } from '#api/constants/product-config'
import { docsMovesRead } from '#api/testing/docs-reference'
import { docsWorld } from '#api/testing/docs-world'
import type { DashboardDocsWorld } from '#api/types/interfaces/dashboard-docs-world'
import { cloudflareWorld, SUB } from '#api-test/cloudflare-world'
import { MOVE_ENV, PROVIDERS } from '#api-test/moves/providers'

const FOLDER = join(import.meta.dir, 'docs/moves')
const LONG = 60_000

const standIn = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  fetch: async (request) => {
    const url = new URL(request.url)
    const [, host = '', ...rest] = decodeURIComponent(url.pathname).split('/')
    const text = await request.text()
    const body = text ? JSON.parse(text) : {}
    const provider = PROVIDERS[host]
    if (!provider?.allowed(request, body)) return Response.json({ error: 'unauthorized' }, { status: 401 })
    const answer = provider.answers[`${request.method} /${rest.join('/')}`]
    if (!answer) return Response.json({ error: `nothing at ${request.method} ${host}/${rest.join('/')}` }, { status: 404 })
    return Response.json(answer(url.searchParams, body))
  },
})

const folder = mkdtempSync(join(tmpdir(), 'moves-'))

const served = async () => {
  const world = await docsWorld()
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch: async (request) => {
      const { pathname, search } = new URL(request.url)
      return world.through(false)(`${DASHBOARD_DOCS_API_URL}${pathname}${search}`, {
        method: request.method,
        headers: request.headers,
        body: request.method === 'GET' ? undefined : await request.text(),
      })
    },
  })
  return { world, server }
}

const run = async (address: string, { key }: Pick<DashboardDocsWorld, 'key'>, file: string, ...args: string[]) => {
  const child = Bun.spawn(['bun', '--preload', join(import.meta.dir, 'moves/redirect.ts'), join(FOLDER, file), ...args], {
    env: {
      PATH: process.env.PATH ?? '',
      HOME: process.env.HOME ?? '',
      ...MOVE_ENV,
      MOVE_STAND_IN: `http://127.0.0.1:${standIn.port}`,
      OPENSEND_API_KEY: key,
      OPENSEND_API_URL: address,
    },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const [out, err] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()])
  return { code: await child.exited, err, lines: out.trimEnd().split('\n') }
}

const everything = async (address: string, key: string, path: string): Promise<any[]> => {
  const answer = await fetch(`${address}/v1/${path}?limit=100`, { headers: { authorization: `Bearer ${key}` } })
  return ((await answer.json()) as { data: any[] }).data
}

const moved = async (files: string[], ...args: string[]) => {
  const { world, server } = await served()
  const address = `http://127.0.0.1:${server.port}`
  const all = (path: string) => everything(address, world.key, path)
  const kept = async () => ({
    suppressions: await all('suppressions'),
    contacts: await all('contacts'),
    topics: await all('topics'),
    audiences: await all('audiences'),
    templates: await all('templates'),
  })
  const before = await kept()
  const ids = new Set(Object.values(before).flatMap((rows) => rows.map((row) => row.id)))
  const added = async () => {
    const now = await kept()
    const fresh = (rows: any[]) => rows.filter((row) => !ids.has(row.id))
    return {
      suppressions: fresh(now.suppressions).map((row) => row.email).sort(),
      contacts: fresh(now.contacts).sort((a, b) => a.email.localeCompare(b.email)),
      topics: fresh(now.topics),
      audiences: fresh(now.audiences),
      templates: fresh(now.templates),
    }
  }
  const runs = []
  for (const file of files) runs.push(await run(address, world, file, ...args))
  const first = await added()
  const again = []
  for (const file of files) again.push(await run(address, world, file, ...args))
  const second = await added()
  return { address, world, server, first, second, runs, again, added }
}

const settled = ({ first, second, runs, again }: Awaited<ReturnType<typeof moved>>) => {
  for (const ran of [...runs, ...again]) expect({ code: ran.code, err: ran.err }).toEqual({ code: 0, err: '' })
  const plain = (rows: any[]) => rows.map((row) => ({ ...row, updatedAt: '' }))
  expect(second.suppressions).toEqual(first.suppressions)
  expect(plain(second.contacts)).toEqual(plain(first.contacts))
  expect(second.topics.map((topic) => topic.id)).toEqual(first.topics.map((topic) => topic.id))
  expect(second.audiences.map((audience) => audience.id)).toEqual(first.audiences.map((audience) => audience.id))
  expect(second.templates.map((template) => template.id)).toEqual(first.templates.map((template) => template.id))
}

afterAll(() => {
  void standIn.stop(true)
  rmSync(folder, { recursive: true, force: true })
})

describe('the scripts of the migration guides, on the documented answers of each provider', () => {
  test('SendGrid: every list that stops all mail, and never a block', async () => {
    const result = await moved(['sendgrid-suppressions.mjs'])
    settled(result)
    expect(result.first.suppressions).toEqual(['gone-too@example.com', 'gone@example.com', 'left@example.com', 'spam@example.com'])
    expect(result.runs[0]!.lines).toEqual([
      'Left out ada@@example.com: email is not an email address.',
      '5 addresses found, 4 added to the suppression list',
    ])
    expect(result.again[0]!.lines.at(-1)).toBe('5 addresses found, 0 added to the suppression list')
    void result.server.stop(true)
  }, LONG)

  test('SendGrid: groups become topics, and who left one says so', async () => {
    const result = await moved(['sendgrid-groups.mjs'])
    settled(result)
    const { topics, contacts } = result.first
    const named = Object.fromEntries(topics.map((topic) => [topic.name, topic.id]))
    expect(Object.keys(named).sort()).toEqual(['Offers', 'Weekly news'])
    expect(topics.find((topic) => topic.name === 'Weekly news').description).toBe('Every Monday')
    expect(contacts.map((contact) => contact.email)).toEqual(['test1@example.com', 'test2@example.com'])
    expect(contacts.map((contact) => contact.topics)).toEqual([
      { [named['Weekly news']]: 'opt_out', [named.Offers]: 'opt_out' },
      { [named.Offers]: 'opt_out' },
    ])
    void result.server.stop(true)
  }, LONG)

  test('SendGrid: the version in use of every template, on every page of the list', async () => {
    const result = await moved(['sendgrid-templates.mjs'])
    settled(result)
    const [invoice, welcome] = result.first.templates
    expect(welcome).toMatchObject({
      name: 'Welcome',
      status: 'draft',
      subject: 'Welcome, {{user_firstName}}',
      html: '<p>Hello {{user_firstName}}, thank you for writing about {{businessName}}.</p>',
      variables: ['user_firstName', 'businessName'],
      defaults: { businessName: 'your shop' },
    })
    expect(invoice.html).toBe('{{#each lines}}<p>{{this_name}}</p>{{/each}}<p>{{footer}}</p>')
    expect(result.runs[0]!.lines).toEqual(['welcome', 'invoice: look at {{#each lines}} {{/each}} {{{footer}}}'])
    expect(result.again[0]!.lines).toEqual(['Welcome: here already', 'Invoice: here already'])
    void result.server.stop(true)
  }, LONG)

  test('Mailgun: the lists of a domain, and an unsubscribe from one tag becomes a topic', async () => {
    const result = await moved(['mailgun-suppressions.mjs'])
    settled(result)
    expect(result.first.suppressions).toEqual(['gone-too@example.com', 'gone@example.com', 'left@example.com', 'spam@example.com'])
    expect(result.first.topics.map((topic) => topic.name)).toEqual(['newsletter'])
    expect(result.first.contacts.map((contact) => contact.email)).toEqual(['one-tag@example.com'])
    expect(result.first.contacts[0].topics).toEqual({ [result.first.topics[0].id]: 'opt_out' })
    void result.server.stop(true)
  }, LONG)

  test('Mailgun: whoever left a domain of one kind of mail still gets the others', async () => {
    const result = await moved(['mailgun-suppressions.mjs'], 'Product news')
    settled(result)
    expect(result.first.suppressions).toEqual(['gone-too@example.com', 'gone@example.com', 'spam@example.com'])
    const named = Object.fromEntries(result.first.topics.map((topic) => [topic.name, topic.id]))
    expect(Object.keys(named).sort()).toEqual(['Product news', 'newsletter'])
    const people = Object.fromEntries(result.first.contacts.map((contact) => [contact.email, contact]))
    expect(people['left@example.com'].topics).toEqual({ [named['Product news']]: 'opt_out' })
    expect(people['left@example.com'].status).toBe('subscribed')
    void result.server.stop(true)
  }, LONG)

  test('Mailgun: a mailing list becomes an audience with the members who are subscribed', async () => {
    const result = await moved(['mailgun-lists.mjs'])
    settled(result)
    const named = Object.fromEntries(result.first.audiences.map((audience) => [audience.name, audience.id]))
    expect(Object.keys(named).sort()).toEqual(['News', 'beta@mail.example.com'])
    const people = Object.fromEntries((await everything(result.address, result.world.key, 'contacts')).map((contact) => [contact.email, contact]))
    expect(people['grace@example.com']).toMatchObject({
      firstName: 'Grace',
      lastName: 'Hopper',
      properties: { plan: 'team', age: 85, favourite_colour: 'navy' },
      audienceIds: expect.arrayContaining(Object.values(named)),
    })
    expect(people['last@example.com'].audienceIds).toEqual([named.News])
    expect(people['left@example.com']).toBeUndefined()
    void result.server.stop(true)
  }, LONG)

  test('Mailgun: templates', async () => {
    const result = await moved(['mailgun-templates.mjs'])
    settled(result)
    expect(result.first.templates.map(({ name, subject, html }) => [name, subject, html])).toEqual([
      ['invoice', '', '{{#if paid}}<p>Paid</p>{{else}}<p>Due</p>{{/if}}'],
      ['welcome mail', 'Hello {{name}}', '<p>Hello {{name}}</p>'],
    ])
    expect(result.runs[0]!.lines).toEqual(['welcome-mail', 'invoice: look at {{#if paid}} {{else}} {{/if}}'])
    void result.server.stop(true)
  }, LONG)

  test('Postmark: leaving a newsletter stops the newsletter, and nothing else', async () => {
    const result = await moved(['postmark-suppressions.mjs'])
    settled(result)
    const { suppressions, topics, contacts } = result.first
    expect(suppressions).toEqual(['gone@example.com', 'no-mail@example.com', 'spam@example.com'])
    expect(topics.map(({ name, description }) => [name, description])).toEqual([['Newsletter', 'Every Monday']])
    expect(contacts.map(({ email, status, topics: choices }) => [email, status, choices])).toEqual([
      ['left@example.com', 'subscribed', { [topics[0].id]: 'opt_out' }],
    ])
    void result.server.stop(true)
  }, LONG)

  test('Postmark: a template comes over inside its layout', async () => {
    const result = await moved(['postmark-templates.mjs'])
    settled(result)
    const [receipt, reset] = result.first.templates
    expect(reset).toMatchObject({
      name: 'Reset link',
      subject: 'Reset it, {{name}}',
      html: '<html><body><p>Hi {{name}}, <a href="{{action_url}}">reset it</a>.</p><p>Acme</p></body></html>',
      text: 'Hi {{name}}: {{action_url}}\nAcme',
    })
    expect(receipt.name).toBe('Order lines')
    expect(result.runs[0]!.lines).toEqual(['reset-link', 'order-lines: look at {{#each lines}} {{/each}} {{^lines}} {{/lines}}'])
    void result.server.stop(true)
  }, LONG)

  test('Mailchimp: subscribed and unsubscribed people, tags as audiences, cleaned addresses suppressed', async () => {
    const result = await moved(['mailchimp-audience.mjs'])
    settled(result)
    expect(result.first.suppressions).toEqual(['cleaned-too@example.com', 'cleaned@example.com'])
    const audiences = Object.fromEntries(result.first.audiences.map((audience) => [audience.name, audience.id]))
    const people = Object.fromEntries((await everything(result.address, result.world.key, 'contacts')).map((contact) => [contact.email, contact]))
    expect(people['grace@example.com']).toMatchObject({
      firstName: 'Grace',
      lastName: 'Hopper',
      status: 'subscribed',
      properties: { plan: 'team', seats: 12 },
    })
    expect(Object.keys(audiences)).toContain('Acme customers')
    expect(people['grace@example.com'].audienceIds.length).toBe(3)
    expect(people['left@example.com']).toMatchObject({ firstName: 'Lee', status: 'unsubscribed', audienceIds: [audiences['Acme customers']] })
    for (const left of ['waiting', 'buyer', 'old']) expect(people[`${left}@example.com`]).toBeUndefined()
    void result.server.stop(true)
  }, LONG)

  test('Mailchimp Transactional: the denylist without soft bounces, expired entries included', async () => {
    const result = await moved(['mailchimp-rejects.mjs'])
    settled(result)
    expect(result.first.suppressions).toEqual(['gone@example.com', 'left@example.com'])
    expect(result.first.topics.map((topic) => topic.name)).toEqual(['news@mail.example.com'])
    expect(result.first.contacts.map((contact) => [contact.email, contact.topics])).toEqual([
      ['one-sender@example.com', { [result.first.topics[0].id]: 'opt_out' }],
    ])
    void result.server.stop(true)
  }, LONG)

  test('Mailchimp Transactional: the published copy of a template, and merge tags as variables', async () => {
    const result = await moved(['mailchimp-templates.mjs'])
    settled(result)
    const [draft, welcome] = result.first.templates
    expect(welcome).toMatchObject({ name: 'Welcome', subject: 'Hello {{FNAME}}', html: '<p>Hello {{FNAME}}</p>*|IF:PLAN|*<p>Your plan: {{PLAN}}</p>*|END:IF|*' })
    expect(draft).toMatchObject({ name: 'Never published', html: '<p>Only a draft</p>' })
    expect(result.runs[0]!.lines).toEqual(['welcome: look at *|IF:PLAN|* *|END:IF|*', 'never-published'])
    void result.server.stop(true)
  }, LONG)

  test('Customer.io: bounces and complaints', async () => {
    const result = await moved(['customer-io-suppressions.mjs'])
    settled(result)
    expect(result.first.suppressions).toEqual(['gone@example.com'])
    void result.server.stop(true)
  }, LONG)

  test('Customer.io: people with their topics, and whoever left by any road is unsubscribed', async () => {
    const result = await moved(['customer-io-people.mjs'])
    settled(result)
    const topics = Object.fromEntries((await everything(result.address, result.world.key, 'topics')).map((topic) => [topic.name, topic]))
    const people = Object.fromEntries((await everything(result.address, result.world.key, 'contacts')).map((contact) => [contact.email, contact]))
    expect([topics['Product news'].defaultSubscription, topics.Offers.defaultSubscription]).toEqual(['opt_in', 'opt_out'])
    expect(people['grace@example.com']).toMatchObject({
      firstName: 'Grace',
      status: 'subscribed',
      properties: { plan: 'team' },
      topics: { [topics['Product news'].id]: 'opt_in', [topics.Offers.id]: 'opt_out' },
    })
    expect(people['left@example.com'].status).toBe('unsubscribed')
    expect(people['gmail-button@example.com'].status).toBe('unsubscribed')
    void result.server.stop(true)
  }, LONG)

  test('Customer.io: transactional messages, one template for each language', async () => {
    const result = await moved(['customer-io-templates.mjs'])
    settled(result)
    expect(result.first.templates.map(({ name, subject, html }) => [name, subject, html])).toEqual([
      ['Receipt fr', 'Commande {{order}}', '{% if trigger.paid %}<p>Merci</p>{% endif %}'],
      ['Receipt', 'Order {{order}}', '<p>Hi {{first_name}}, order {{order}}.</p>'],
    ])
    expect(result.runs[0]!.lines).toEqual(['receipt', 'receipt-fr: look at {% if trigger.paid %} {% endif %}'])
    void result.server.stop(true)
  }, LONG)

  test('any CSV file: quotes, a mark at the start, and a column that is not there', async () => {
    const file = join(folder, 'rejects.csv')
    writeFileSync(file, '\uFEFFReason,"Email Address",Detail\r\nhard-bounce,GONE@example.com,"550, no such user"\r\nspam,"spam@example.com","said ""stop"""\r\n\r\n')
    const result = await moved(['suppressions-csv.mjs'], file, 'email address')
    settled(result)
    expect(result.first.suppressions).toEqual(['gone@example.com', 'spam@example.com'])
    const wrong = await run(result.address, result.world, 'suppressions-csv.mjs', file)
    expect(wrong.code).toBe(1)
    expect(wrong.err).toContain('No column email. The file has reason, email address, detail')
    void result.server.stop(true)
  }, LONG)

  test('a long file on a server that sends through Cloudflare: the script waits for more requests, and leaves nobody out', async () => {
    const { api, call, clock, receives } = cloudflareWorld('memory')
    await receives(SUB)
    const refusals: string[] = []
    const server = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      fetch: async (request) => {
        const { pathname, search } = new URL(request.url)
        const given = request.method === 'GET' ? undefined : await request.json()
        const { status, body } = await call(request.method, `${pathname}${search}`, given)
        clock.now += status === 200 ? 300 : 20_000
        if (status !== 200) refusals.push(body.error.code)
        return Response.json(body, { status })
      },
    })
    const listed = () => api.state.suppressions.map(({ email }) => email).sort()
    const addresses = Array.from({ length: 1_000 }, (_, index) => `person${index}@example.com`).sort()
    const file = join(folder, 'long.csv')
    writeFileSync(file, ['email', ...addresses].join('\n'))
    const world = { key: 'long_file' }
    const first = await run(`http://127.0.0.1:${server.port}`, world, 'suppressions-csv.mjs', file)
    expect({ code: first.code, err: first.err }).toEqual({ code: 0, err: '' })
    expect(first.lines).toContain('The sending service is busy. This waits and goes on by itself.')
    expect(first.lines.at(-1)).toBe('1000 addresses found, 1000 added to the suppression list')
    expect(listed()).toEqual(addresses)
    expect([...new Set(refusals)]).toEqual([DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE])
    const again = await run(`http://127.0.0.1:${server.port}`, world, 'suppressions-csv.mjs', file)
    expect({ code: again.code, err: again.err }).toEqual({ code: 0, err: '' })
    expect(again.lines.at(-1)).toBe('1000 addresses found, 0 added to the suppression list')
    void server.stop(true)
  }, LONG)

  test('a second run never subscribes somebody who left in between', async () => {
    const result = await moved(['mailchimp-audience.mjs'])
    const headers = { authorization: `Bearer ${result.world.key}`, 'content-type': 'application/json' }
    const left = await fetch(`${result.address}/v1/contacts/grace@example.com`, { method: 'PATCH', headers, body: JSON.stringify({ status: 'unsubscribed' }) })
    expect(left.status).toBe(200)
    await run(result.address, result.world, 'mailchimp-audience.mjs')
    const now = await fetch(`${result.address}/v1/contacts/grace@example.com`, { headers })
    expect(((await now.json()) as any).status).toBe('unsubscribed')
    void result.server.stop(true)
  }, LONG)

  const python = (source: string) =>
    [...source.matchAll(/\.send\(\n?(\s*\{[\s\S]*?\n?\s*\})\n\)/g)].map(([, literal]) =>
      JSON.parse(literal!.replace(/,(\s*[}\]])/g, '$1')),
    )

  const asked = (world: DashboardDocsWorld, path: string) =>
    world.sent.filter((sent) => sent.verb === 'POST' && sent.url.endsWith(path)).map((sent) => JSON.parse(sent.body ?? '{}'))

  test('the email of every guide goes out, and the Python sample sends the same one', async () => {
    const { world, server } = await served()
    const ran = await run(`http://127.0.0.1:${server.port}`, world, 'after.mjs')
    expect({ code: ran.code, err: ran.err }).toEqual({ code: 0, err: '' })
    expect(ran.lines[0]).toStartWith('em_')
    expect(python(docsMovesRead()['after.py']!)).toEqual(asked(world, '/emails'))
    void server.stop(true)
  }, LONG)

  test('Customer.io: a person, an event and an email from a template', async () => {
    const { world, server } = await served()
    const address = `http://127.0.0.1:${server.port}`
    const call = (method: string, path: string, body?: unknown) =>
      fetch(`${address}/v1/${path}`, {
        method,
        headers: { authorization: `Bearer ${world.key}`, 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    await call('DELETE', 'contacts/ada@example.com')
    const taken = (await everything(address, world.key, 'templates')).find((template) => template.alias === 'receipt')
    if (taken) await call('DELETE', `templates/${taken.id}`)
    const made = await call('POST', 'templates', { name: 'Receipt', subject: 'Order {{order}}', html: '<p>Hi {{name}}</p>' })
    expect((await call('POST', `templates/${((await made.json()) as any).id}/publish`, {})).status).toBe(200)
    world.sent.length = 0
    const ran = await run(address, world, 'customer-io-after.mjs')
    expect({ code: ran.code, err: ran.err }).toEqual({ code: 0, err: '' })
    const sample = python(docsMovesRead()['customer-io-after.py']!)
    expect(sample).toEqual([...asked(world, '/events/send'), ...asked(world, '/emails')])
    void server.stop(true)
  }, LONG)

  test('every file names the product as the config does, and holds no other name for a key', () => {
    for (const [file, source] of Object.entries(docsMovesRead())) {
      if (file.includes('-before.')) continue
      const uses = file.endsWith('.py') ? `from ${PRODUCT_SLUG} import ${PRODUCT_CLASS}` : /from '(@open-send\/sdk|\.\/move\.mjs)'/
      if (typeof uses === 'string') expect(source).toContain(uses)
      else expect({ file, found: uses.exec(source)?.[1] }).toEqual({ file, found: file === 'move.mjs' || file.includes('after') ? PRODUCT_PACKAGE : './move.mjs' })
    }
  })

  test('a key the provider refuses stops the script with its answer', async () => {
    const { world, server } = await served()
    const child = Bun.spawn(['bun', '--preload', join(import.meta.dir, 'moves/redirect.ts'), join(FOLDER, 'sendgrid-suppressions.mjs')], {
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', SENDGRID_API_KEY: 'wrong', MOVE_STAND_IN: `http://127.0.0.1:${standIn.port}`, OPENSEND_API_KEY: world.key, OPENSEND_API_URL: `http://127.0.0.1:${server.port}` },
      stderr: 'pipe',
    })
    expect(await new Response(child.stderr).text()).toContain('401 from https://api.sendgrid.com/v3/suppression/bounces')
    expect(await child.exited).toBe(1)
    void server.stop(true)
  }, LONG)
})
