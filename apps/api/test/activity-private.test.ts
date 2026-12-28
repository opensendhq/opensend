import { beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RENDERER = join(REPO, 'apps/web/node_modules/react-dom/server.browser.js')
const TIMEOUT_MS = 20_000
const SECRET = 'the code is 482913'
const SUBJECT = 'Your order'

const SCRIPT = `
import { DashboardMailEditor } from '@/components/dashboard/dashboard-mail-editor'
import { DashboardThreadEmail } from '@/components/dashboard/dashboard-thread-email'
import { DashboardThreadSubject } from '@/components/dashboard/dashboard-thread-subject'
import { DASHBOARD_DRAFT_COLUMNS } from '@/constants/dashboard-thread-lists'
import { ACTIVITY_CLICKABLE } from '@/constants/activity-tracker'
import { openTextOf } from '@/lib/activity-label'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router'
import { renderToStaticMarkup } from ${JSON.stringify(RENDERER)}
const SECRET = ${JSON.stringify(SECRET)}
const SUBJECT = ${JSON.stringify(SUBJECT)}
const drawn = (view) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(TooltipProvider, null, view)))
const email = {
  id: 'in_1', threadId: 'thr_1', from: 'Ada <ada@example.com>', to: ['support@acme.test'], cc: [], bcc: [], replyTo: [],
  text: SECRET, html: null, attachments: [], bodyReason: null, status: null, source: null, direction: 'inbound',
  senderCheck: 'failed', newcomer: true, createdAt: '2026-12-01T10:00:00.000Z',
}
const mail = (open) =>
  createElement(DashboardThreadEmail, { email, subject: SUBJECT, open, marked: false, when: 'Now', actions: [], onToggle: () => undefined })
const thread = { labels: [], subject: SUBJECT, snippet: SECRET, unread: true, filed: false }
const cells = DASHBOARD_DRAFT_COLUMNS().map((column) =>
  createElement('div', { key: column.id }, column.cell({
    id: 'dft_1', to: 'ada@example.com', subject: SUBJECT, snippet: SECRET, kind: 'reply', author: 'Ada', updated: 'Now',
  })),
)
const text = (value) => ({ nodeType: 3, nodeValue: value, childNodes: [], matches: () => false })
const element = (childNodes, hidden = false) => ({ nodeType: 1, nodeValue: null, childNodes, matches: () => hidden })
process.stdout.write(JSON.stringify({
  clickable: ACTIVITY_CLICKABLE,
  closed: drawn(mail(false)),
  open: drawn(mail(true)),
  row: drawn(createElement('a', { href: '/x' }, createElement(DashboardThreadSubject, { thread }))),
  drafts: drawn(createElement('a', { href: '/x' }, cells)),
  writing: drawn(createElement(DashboardMailEditor, { value: SECRET, placeholder: 'Write', label: 'Text' })),
  read: openTextOf(element([text(SUBJECT), element([element([text(SECRET)], true), text('Reply')]), text('')])),
  hidden: openTextOf(element([text(SECRET)], true)),
}))
process.exit(0)
`

const CLICK_SCRIPT = `
import { DASHBOARD_SIGNED_IN_COOKIE } from '@repo/api/constants/dashboard-auth'
const SECRET = ${JSON.stringify(SECRET)}
class Element {
  constructor(tag, attributes, parent, text) {
    this.tagName = tag.toUpperCase()
    this.attributes = attributes
    this.parent = parent
    this.innerText = text
    this.textContent = text
    this.id = ''
  }
  matches(selector) {
    if (selector === '[data-private]') return 'data-private' in this.attributes
    return selector.split(', ').includes(this.tagName.toLowerCase() + ('href' in this.attributes ? '[href]' : ''))
  }
  closest(selector) {
    if (this.matches(selector)) return this
    return this.parent ? this.parent.closest(selector) : null
  }
  querySelector() {
    return null
  }
  getAttribute(name) {
    return this.attributes[name] ?? null
  }
}
class HTMLElement extends Element {}
class HTMLInputElement extends HTMLElement {}
class HTMLFormElement extends HTMLElement {}
class MouseEvent {
  constructor(target) {
    Object.assign(this, { target, clientX: 10, clientY: 20, button: 0 })
  }
}
const heard = {}
const sent = []
const listens = (kind, listener) => {
  heard[kind] = listener
}
const storage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }
Object.assign(globalThis, {
  Element, HTMLElement, HTMLInputElement, HTMLFormElement, MouseEvent,
  sessionStorage: storage,
  localStorage: storage,
  document: {
    cookie: DASHBOARD_SIGNED_IN_COOKIE + '=1', title: 'Thread', visibilityState: 'visible',
    addEventListener: listens, removeEventListener: () => undefined, getElementById: () => null,
  },
  fetch: async (address, options) => {
    sent.push(...JSON.parse(options.body).events)
    return new Response(null, { status: 204 })
  },
})
globalThis.window = {
  location: { pathname: '/inboxes/threads/thr_1', search: '' }, sessionStorage: storage, localStorage: storage,
  setTimeout, clearTimeout, addEventListener: listens, removeEventListener: () => undefined,
}
const { installActivityTracker } = await import('@/lib/activity-tracker')
const stop = installActivityTracker()
const writing = new HTMLElement('div', { 'data-private': '' }, null, SECRET)
const address = 'https://customer.example/' + encodeURIComponent(SECRET)
heard.click(new MouseEvent(new HTMLElement('a', { href: address, title: SECRET }, writing, SECRET)))
heard.click(new MouseEvent(new HTMLElement('a', { href: '/inboxes' }, null, 'Inboxes')))
await new Promise((done) => setTimeout(done, 20))
stop()
process.stdout.write(JSON.stringify(sent))
process.exit(0)
`

interface Click {
  kind: string
  target: { tag: string; label?: string; href?: string }
}

interface Drawn {
  clickable: string
  closed: string
  open: string
  row: string
  drafts: string
  writing: string
  read: string
  hidden: string
}

const readable = async (html: string, clickable: string): Promise<{ all: string; kept: string }> => {
  let all = ''
  let kept = ''
  let inside = 0
  let secret = 0
  await new HTMLRewriter()
    .on(clickable, {
      element: (element) => {
        inside += 1
        element.onEndTag(() => {
          inside -= 1
        })
      },
    })
    .on('[data-private]', {
      element: (element) => {
        secret += 1
        element.onEndTag(() => {
          secret -= 1
        })
      },
    })
    .onDocument({
      text: (chunk) => {
        all += chunk.text
        if (inside > 0 && secret === 0) kept += chunk.text
      },
    })
    .transform(new Response(html))
    .text()
  return { all, kept }
}

const told = async <Told>(script: string): Promise<Told> => {
  const run = Bun.spawn(['bun', '-e', script], {
    cwd: PRODUCT_CODE,
    env: {
      PATH: process.env.PATH ?? '',
      HOME: process.env.HOME ?? '',
      VITE_PUBLIC_BACKEND_URL: 'https://api.example.test',
    },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: TIMEOUT_MS,
  })
  const [said, failed, code] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ])
  if (code !== 0) throw new Error(failed)
  return JSON.parse(said)
}

describe('what a click tells the activity log', () => {
  let drawn: Drawn
  let clicks: Click[]

  beforeAll(async () => {
    ;[drawn, clicks] = await Promise.all([told<Drawn>(SCRIPT), told<Click[]>(CLICK_SCRIPT)])
  }, TIMEOUT_MS)

  test('is what the button or the row says, without the text of an email inside it', () => {
    expect(drawn.read.replace(/\s+/g, ' ').trim()).toBe(`${SUBJECT} Reply`)
    expect(drawn.hidden).toBe('')
  })

  test('never the text of an email in a thread, in a list or among the drafts', async () => {
    for (const html of [drawn.closed, drawn.row, drawn.drafts]) {
      const { all, kept } = await readable(html, drawn.clickable)
      expect(all).toContain(SECRET)
      expect(kept).not.toContain(SECRET)
      expect(kept).toMatch(/Ada|Your order/)
    }
    const { all, kept } = await readable(drawn.open, drawn.clickable)
    expect(all).toContain(SECRET)
    expect(kept).not.toContain(SECRET)
    expect(drawn.open).toMatch(/<p[^>]*data-private[^>]*>the code is/)
  })

  test('neither the words nor the address of a link in a text someone is writing', () => {
    expect(drawn.writing).toMatch(/<div[^>]*data-demo="mail-text"[^>]*data-private/)
    expect(clicks.map(({ kind, target }) => [kind, target.tag, target.label, target.href])).toEqual([
      ['click', 'a', undefined, undefined],
      ['click', 'a', 'Inboxes', '/inboxes'],
    ])
    expect(JSON.stringify(clicks)).not.toContain('482913')
  })
})
