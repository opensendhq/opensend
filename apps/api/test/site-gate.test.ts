import { beforeAll, describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RENDERER = join(REPO, 'apps/web/node_modules/react-dom/server.browser.js')
const TIMEOUT_MS = 30_000

const SCRIPT = `
import { SiteGate } from '@/components/site/site-gate'
import { SiteMethods } from '@/components/site/site-methods'
import { SiteSamples } from '@/components/site/site-samples'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import { TooltipProvider } from '@repo/ui/components/tooltip'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router'
import { renderToReadableStream } from ${JSON.stringify(RENDERER)}
const built = async (view) => {
  const page = createElement(MemoryRouter, null, createElement(TooltipProvider, null, view))
  const stream = await renderToReadableStream(page, { progressiveChunkSize: Infinity })
  await stream.allReady
  return new Response(stream).text()
}
const [sample, methods, held] = await Promise.all([
  built(createElement(SiteSamples, { sample: DOCS_SAMPLE_EMAILS_SEND })),
  built(createElement(SiteMethods, { resources: ['emails'] })),
  built(createElement(SiteGate, null, createElement('p', null, 'a heavy figure'))),
])
process.stdout.write(JSON.stringify({ sample, methods, held }))
process.exit(0)
`

interface Built {
  sample: string
  methods: string
  held: string
}

const WAITING = 'role="status"'

let site: Built

beforeAll(async () => {
  const run = Bun.spawn(['bun', '-e', SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', SSR: '1' },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: TIMEOUT_MS,
  })
  const [printed, problems] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
  ])
  if ((await run.exited) !== 0) throw new Error(problems)
  site = JSON.parse(printed)
}, TIMEOUT_MS)

describe('a figure of the site whose code loads late', () => {
  test('is in the page as it is built: a sample with its answer', () => {
    expect(site.sample).toContain('curl')
    expect(site.sample).toContain('Acme &lt;hello@mail.example.com&gt;')
    expect(site.sample).toContain('queued')
    expect(site.sample).not.toContain(WAITING)
  })

  test('is in the page as it is built: the methods with the links to them', () => {
    expect(site.methods).toContain('href="/docs/api/emails/send"')
    expect(site.methods).toContain('href="/docs/mcp/emails/send"')
    expect(site.methods).not.toContain(WAITING)
  })

  test('is left out when nothing asks for it to be there', () => {
    expect(site.held).toContain(WAITING)
    expect(site.held).not.toContain('a heavy figure')
  })
})
