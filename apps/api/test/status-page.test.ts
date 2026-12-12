import { afterAll, describe, expect, test } from 'bun:test'
import { join } from 'node:path'

const APP_FOLDER = join(import.meta.dir, '../../../packages/app')
const STATUS_FILE = join(APP_FOLDER, 'lib/status-page.ts')
const HOMEPAGE_STATUS_FILE = join(APP_FOLDER, 'lib/homepage-status.ts')

const incident = (name: string, impact: string) => ({
  id: `inc_${name.length}`,
  name,
  status: 'investigating',
  url: `https://status.example.com/incidents/${name.length}`,
  current_worst_impact: impact,
  affected_components: [],
})

const SUMMARIES: Record<string, unknown> = {
  '/all': {
    page_title: 'Example',
    ongoing_incidents: [
      incident('Slow sending', 'degraded_performance'),
      incident('Sending is down', 'full_outage'),
      { ...incident('A trap', 'full_outage'), url: 'javascript:alert(1)' },
      { ...incident('', 'full_outage') },
    ],
    in_progress_maintenances: [{ id: 'mnt_1', name: 'Database upgrade', status: 'maintenance_in_progress', url: 'https://status.example.com/maintenance/1' }],
    scheduled_maintenances: [{ id: 'mnt_2', name: 'Network work', status: 'maintenance_scheduled', url: 'https://status.example.com/maintenance/2', starts_at: '2026-12-20T02:00:00Z' }],
  },
  '/degraded': { ongoing_incidents: [incident('Slow sending', 'degraded_performance')], in_progress_maintenances: [], scheduled_maintenances: [] },
  '/maintenance': { ongoing_incidents: [], in_progress_maintenances: [{ id: 'mnt_1', name: 'Database upgrade', url: 'https://status.example.com/maintenance/1' }], scheduled_maintenances: [] },
  '/quiet': { ongoing_incidents: [], in_progress_maintenances: [], scheduled_maintenances: [], notices: [] },
  '/monitoring': { ongoing_incidents: [incident('Recovered, watching', 'operational')], in_progress_maintenances: [], scheduled_maintenances: [] },
}

const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  fetch(request) {
    const { pathname } = new URL(request.url)
    const page = pathname.replace('/api/v1/summary', '')
    if (page === '/broken') return new Response('<html>not json</html>', { headers: { 'content-type': 'text/html' } })
    const summary = SUMMARIES[page]
    return summary ? Response.json(summary) : new Response('not found', { status: 404 })
  },
})

afterAll(() => {
  server.stop(true)
})

const BASE = `http://127.0.0.1:${server.port}`

const run = async (script: string): Promise<unknown> => {
  const child = Bun.spawn(['bun', '-e', script], {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
    cwd: APP_FOLDER,
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const [out, err, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  if (code !== 0 || out.trim() === '') throw new Error(err)
  return JSON.parse(out.trim())
}

const summaryOf = (page: string): Promise<unknown> =>
  run(`import { statusPageSummary } from ${JSON.stringify(STATUS_FILE)}
console.log(JSON.stringify(await statusPageSummary(${JSON.stringify(`${BASE}${page}`)})))`)

const reportedOf = (page: string): Promise<unknown> =>
  run(`import { statusPageSummary, statusPageRows } from ${JSON.stringify(STATUS_FILE)}
import { homepageReportedStatus } from ${JSON.stringify(HOMEPAGE_STATUS_FILE)}
const summary = await statusPageSummary(${JSON.stringify(`${BASE}${page}`)})
const reported = homepageReportedStatus(summary)
console.log(JSON.stringify({
  kind: reported ? reported.kind : null,
  label: reported ? reported.label() : null,
  note: reported && reported.note ? reported.note.word() : null,
  rows: statusPageRows(summary).map((row) => [row.entry.name, row.word(), row.state.kind]),
}))`)

describe('what the status page reports, read from its widget API', () => {
  test('keeps the incidents, the maintenance and what is scheduled, and drops an entry with no name or no https link', async () => {
    const summary = (await summaryOf('/all')) as Record<string, { name: string; url: string; impact: string | null; startsAt: string | null }[]>
    expect(summary.incidents.map((entry) => entry.name)).toEqual(['Slow sending', 'Sending is down'])
    expect(summary.incidents.every((entry) => entry.url.startsWith('https://'))).toBe(true)
    expect(summary.maintenances.map((entry) => entry.name)).toEqual(['Database upgrade'])
    expect(summary.scheduled.map((entry) => [entry.name, entry.startsAt])).toEqual([
      ['Network work', '2026-12-20T02:00:00Z'],
    ])
  })

  test('an outage outranks a slowdown, which outranks maintenance, and the light names what is reported', async () => {
    expect(await reportedOf('/all')).toMatchObject({ kind: 'outage', label: 'Sending is down', note: 'Incident' })
    expect(await reportedOf('/degraded')).toMatchObject({ kind: 'degraded', label: 'Slow sending', note: 'Incident' })
    expect(await reportedOf('/maintenance')).toMatchObject({ kind: 'maintenance', label: 'Database upgrade', note: 'Maintenance' })
  })

  test('nothing open, or an incident that only needs watching, leaves the light to the browser check', async () => {
    expect(await reportedOf('/quiet')).toEqual({ kind: null, label: null, note: null, rows: [] })
    expect(await reportedOf('/monitoring')).toMatchObject({
      kind: null,
      rows: [['Recovered, watching', 'Incident', 'operational']],
    })
  })

  test('the status page lists every open report with its kind', async () => {
    expect(((await reportedOf('/all')) as { rows: string[][] }).rows).toEqual([
      ['Slow sending', 'Incident', 'degraded'],
      ['Sending is down', 'Incident', 'outage'],
      ['Database upgrade', 'Maintenance', 'maintenance'],
      ['Network work', 'Scheduled maintenance', 'scheduled'],
    ])
  })

  test('a widget that is off, an answer that is not JSON and no status page at all read as nothing', async () => {
    expect(await summaryOf('/off')).toBeNull()
    expect(await summaryOf('/broken')).toBeNull()
    expect(
      await run(`import { statusPageSummary, statusPageSummaryUrl } from ${JSON.stringify(STATUS_FILE)}
console.log(JSON.stringify([await statusPageSummary(''), statusPageSummaryUrl('https://status.example.com/'), statusPageSummaryUrl('https://status.example.com/europe')]))`),
    ).toEqual([null, 'https://status.example.com/api/v1/summary', 'https://status.example.com/europe/api/v1/summary'])
  })
})
