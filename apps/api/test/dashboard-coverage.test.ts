import { describe, expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app')
const CALL = /\b(?:api\.(\w+)\.(\w+)\.(?:queryOptions|mutationOptions|infiniteQueryOptions)|client\.(\w+)\.(\w+)\.(?:query|mutate))\b/g
const FOR_PROGRAMS = [
  'broadcasts.edit',
  'emails.batch',
  'templates.edit',
  'threads.forward',
  'threads.reply',
]
const FOR_PEOPLE = [
  'account.decline',
  'account.edit',
  'account.inspect',
  'account.join',
  'account.remove',
  'account.verify',
  'workspace.create',
  'account.update',
  'members.inspect',
  'members.edit',
  'billing.inspect',
  'billing.edit',
  'billing.update',
  'workspace.close',
  'workspace.inspect',
  'workspace.edit',
  'server.update',
  'domains.claim',
  'drafts.write',
  'ask.send',
  'ask.chats',
  'ask.chat',
  'ask.save',
  'ask.forget',
]

const screens = new Map<string, string[]>()
for await (const file of new Glob('{components,hooks,lib,app}/**/*.{ts,tsx}').scan(WEB)) {
  for (const [, ...parts] of readFileSync(resolve(WEB, file), 'utf8').matchAll(CALL)) {
    const name = parts.filter(Boolean).join('.')
    screens.set(name, [...(screens.get(name) ?? []), file])
  }
}

describe('what the dashboard is connected to', () => {
  test('every method is behind a screen, apart from the ones that are for programs', () => {
    const names = dashboardMethods().map((method) => method.name)
    expect(names.filter((name) => !screens.has(name)).sort()).toEqual(FOR_PROGRAMS)
  })

  test('a screen calls nothing that is not a method', () => {
    const names = new Set(dashboardMethods().map((method) => method.name))
    expect([...screens.keys()].filter((name) => !names.has(name))).toEqual([])
  })

  test('everything a screen does is also a tool, apart from what only a person may do', () => {
    const tools = new Set(dashboardToolMethods().map((method) => method.name))
    expect([...screens.keys()].filter((name) => !tools.has(name)).sort()).toEqual([...FOR_PEOPLE].sort())
  })
})
