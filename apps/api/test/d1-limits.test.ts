import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FOLDER = join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations')
const D1_FUNCTION_ARGUMENTS_MAX = 32
const D1_STATEMENT_BYTES_MAX = 100_000

const callsOf = (sql: string): { name: string; args: number }[] => {
  const calls: { name: string; args: number }[] = []
  const frames: { name: string | null; args: number; empty: boolean }[] = []
  let quoted = false
  for (let at = 0; at < sql.length; at += 1) {
    const char = sql[at]
    if (quoted) {
      if (char === "'" && sql[at + 1] === "'") at += 1
      else if (char === "'") quoted = false
      continue
    }
    if (char === "'") {
      quoted = true
      const frame = frames.at(-1)
      if (frame) frame.empty = false
      continue
    }
    if (char === '(') {
      const name = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(sql.slice(0, at))?.[1] ?? null
      frames.push({ name, args: 1, empty: true })
      continue
    }
    if (char === ')') {
      const frame = frames.pop()
      if (frame?.name) calls.push({ name: frame.name, args: frame.empty ? 0 : frame.args })
      const outer = frames.at(-1)
      if (outer) outer.empty = false
      continue
    }
    const frame = frames.at(-1)
    if (!frame) continue
    if (char === ',') frame.args += 1
    else if (!/\s/.test(char ?? '')) frame.empty = false
  }
  return calls
}

const statementsOf = (sql: string): string[] =>
  sql
    .split(/;\s*(?:\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean)

describe('the migrations fit what D1 accepts', () => {
  const files = readdirSync(FOLDER).filter((name) => name.endsWith('.sql')).sort()

  test(`no SQL function is called with more than ${D1_FUNCTION_ARGUMENTS_MAX} arguments, which D1 refuses though SQLite does not`, () => {
    const over = files.flatMap((file) =>
      callsOf(readFileSync(join(FOLDER, file), 'utf8'))
        .filter((call) => call.args > D1_FUNCTION_ARGUMENTS_MAX)
        .map((call) => `${file}: ${call.name} with ${call.args} arguments`),
    )
    expect(over).toEqual([])
  })

  test('no statement is longer than D1 takes', () => {
    const long = files.flatMap((file) =>
      statementsOf(readFileSync(join(FOLDER, file), 'utf8'))
        .filter((statement) => new TextEncoder().encode(statement).length > D1_STATEMENT_BYTES_MAX)
        .map(() => file),
    )
    expect(long).toEqual([])
  })

  test('the counter sees a call too wide for D1, and a list that is not a call', () => {
    const wide = `SELECT json_set(data, ${Array.from({ length: 17 }, (_, at) => `'$.f${at}', 1`).join(', ')}) FROM t WHERE c IN (${Array.from({ length: 40 }, (_, at) => at).join(', ')})`
    const calls = callsOf(wide)
    expect(calls.find((call) => call.name === 'json_set')?.args).toBe(35)
    expect(calls.find((call) => call.name === 'IN')).toBeUndefined()
    expect(callsOf("SELECT count() FROM t WHERE x = 'a, (b'")).toEqual([{ name: 'count', args: 0 }])
  })
})
