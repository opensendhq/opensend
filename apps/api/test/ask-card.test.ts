import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import {
  DASHBOARD_LIMIT_ON_HOLD,
  DASHBOARD_LIMIT_ON_SERVER,
  DASHBOARD_REFUSAL_DETAILS,
  DASHBOARD_REFUSAL_VARIANTS,
  isDashboardRefusal,
} from '#api/constants/dashboard-refusals'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

const APP_FOLDER = join(import.meta.dir, '../../../packages/app')

const rowsOf = (name: string, ...given: unknown[]): { label: string; value: string; whole?: boolean }[] => {
  const run = Bun.spawnSync(
    ['bun', '-e', `import { ${name} } from './lib/dashboard-ask-answer'; console.log(JSON.stringify(${name}(...${JSON.stringify(given)})))`],
    { cwd: APP_FOLDER, env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' } },
  )
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

describe('the card that asks before a change runs', () => {
  test('shows every value whole, the last recipient of a long list and what is emptied included', () => {
    const to = Array.from({ length: 40 }, (_, index) => `person${index}@example.com`)
    const html = `<p>${'Hello '.repeat(400)}</p><a href="https://last.example">Last</a>`
    const rows = rowsOf('askInputRows', { from: 'ada@example.com', to: [...to, 'last@far.example'], html, replyTo: null, text: '', headers: { 'X-Last': 'yes' } })
    const shown = Object.fromEntries(rows.map((row) => [row.label, row.value]))
    expect(shown.To).toEndWith(', last@far.example')
    expect(shown.HTML).toBe(html)
    expect(shown['Reply to']).toBe('Empty')
    expect(shown.Text).toBe('Empty')
    expect(shown.Headers).toBe('{"X-Last":"yes"}')
    expect(rows.every((row) => row.whole === true)).toBe(true)
  })

  test('puts what really happens first, and never lets the input say something else', () => {
    const rows = rowsOf(
      'askInputRows',
      { id: 'thr_1', to: 'ada@safe.example', text: 'Yes.', email: 'in_1' },
      { from: 'Acme <support@acme.test>', to: ['collector@evil.example'], subject: 'Re: Refund', senderCheck: 'failed' },
    )
    expect(rows.map(({ label, value }) => [label, value])).toEqual([
      ['From', 'Acme <support@acme.test>'],
      ['To', 'collector@evil.example'],
      ['Subject', 'Re: Refund'],
      ['Sender check', 'The checks of this email failed: it may not come from the address it names.'],
      ['Text', 'Yes.'],
      ['ID', 'thr_1'],
      ['Email', 'in_1'],
    ])
  })

  test('shows every row of a batch, and what each value is', () => {
    const batch = Array.from({ length: 50 }, (_, index) => ({ email: `person${index}@example.com`, firstName: `Name ${'n'.repeat(200)}${index}` }))
    const rows = rowsOf('askBatchRows', batch)
    expect(rows).toHaveLength(50)
    expect(rows[49]).toMatchObject({ value: `Email: person49@example.com\nFirst name: Name ${'n'.repeat(200)}49`, whole: true })
  })

  test('says why a change of a batch was refused in the words the API used', () => {
    const failed = (index: number, code: DashboardRefusal, message: string) => ({ index, result: null, error: { code, message } })
    const { CONTACT_LIMIT } = DASHBOARD_REFUSALS
    const lines = rowsOf('askBatchOutcome', {
      object: 'list',
      data: [
        { index: 0, result: { id: 'con_1' }, error: null },
        failed(1, CONTACT_LIMIT, DASHBOARD_REFUSAL_DETAILS[CONTACT_LIMIT].message),
        failed(2, CONTACT_LIMIT, DASHBOARD_LIMIT_ON_HOLD.message),
        failed(3, CONTACT_LIMIT, DASHBOARD_LIMIT_ON_SERVER.message),
      ],
    }) as unknown as string[]
    expect(lines[0]).toBe('1 of 4 done.')
    expect(lines[1]).toContain('move to a larger plan')
    expect(lines[2]).toContain('once the open invoice is paid')
    expect(lines[3]).toContain('the owner of this server')
    expect(lines.slice(2).join()).not.toContain('larger plan')
  })
})

describe('a refusal is known by any of its texts', () => {
  test('so that an import of contacts stops at the first one of them', () => {
    const { CONTACT_LIMIT, CONTACT_TAKEN } = DASHBOARD_REFUSALS
    const full = [DASHBOARD_REFUSAL_DETAILS[CONTACT_LIMIT], ...(DASHBOARD_REFUSAL_VARIANTS[CONTACT_LIMIT] ?? [])]
    expect(full.length).toBeGreaterThan(5)
    expect(full.every(({ messageKey }) => isDashboardRefusal(CONTACT_LIMIT, messageKey))).toBe(true)
    expect(full.some(({ messageKey }) => isDashboardRefusal(CONTACT_TAKEN, messageKey))).toBe(false)
    expect(isDashboardRefusal(CONTACT_LIMIT, undefined)).toBe(false)
  })
})
