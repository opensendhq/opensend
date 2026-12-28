import { describe, expect, test } from 'bun:test'
import { CLI_VERSION } from '@open-send/cli/constants/cli'
import { OPENSEND_VERSION } from '@open-send/sdk/constants/client'
import { DASHBOARD_SURFACE_PARTS } from '#api/constants/dashboard-surfaces'
import {
  dashboardSurface,
  minorRaised,
  publishedSurface,
  sdkPartRecorded,
  surfaceAdditions,
  surfaceBreaks,
  surfaceWithPart,
} from '#api/testing/surface'
import type {
  DashboardSurface,
  DashboardSurfaceField,
  DashboardSurfaceMethod,
} from '#api/types/interfaces/dashboard-surfaces'

const published = publishedSurface()
const current = dashboardSurface()

const recorded = (): DashboardSurface => {
  if (!sdkPartRecorded(published)) {
    throw new Error(
      'There is no recorded surface of the published SDK. Record it with bun run sdk:surface sdk in apps/api.',
    )
  }
  return published
}

const methodIn = (surface: DashboardSurface, name: string): DashboardSurfaceMethod =>
  surface.methods.find((method) => method.name === name)!

const fieldIn = (method: DashboardSurfaceMethod, name: string): DashboardSurfaceField =>
  method.fields.find((field) => field.name === name)!

describe('the 1.x promise', () => {
  test('holds the recorded surface of the published SDK', () => {
    expect(sdkPartRecorded(published)).toBe(true)
  })

  test('still offers everything the published packages call', () => {
    expect(surfaceBreaks(recorded(), current)).toEqual([])
  })

  test('moves the SDK to a new minor version when it adds to what the published one offers', () => {
    const added = surfaceAdditions(recorded(), current).sdk
    if (added.length > 0) console.log(`Added since the SDK ${recorded().sdk}:\n${added.join('\n')}`)
    expect(minorRaised(recorded().sdk, OPENSEND_VERSION) ? [] : added).toEqual([])
  })

  test.skipIf(!published?.commandLine)(
    'moves the command line to a new minor version when it adds to the published one',
    () => {
      const added = surfaceAdditions(recorded(), current).cli
      if (added.length > 0) {
        console.log(`Added since the CLI ${recorded().cli}:\n${added.join('\n')}`)
      }
      expect(minorRaised(recorded().cli ?? '', CLI_VERSION) ? [] : added).toEqual([])
    },
  )

  test('tells a change that breaks an installed package from one that only adds', () => {
    const before = structuredClone(current)
    const after = structuredClone(current)
    expect(surfaceBreaks(before, after)).toEqual([])
    expect(surfaceAdditions(before, after)).toEqual({ sdk: [], cli: [] })

    const send = methodIn(after, 'emails.send')
    send.tool = 'emails_send_now'
    fieldIn(send, 'subject').required = true
    fieldIn(send, 'subject').limits.maxLength = 400
    fieldIn(send, 'html').limits.pattern = '^<'
    send.fields = send.fields.filter((field) => field.name !== 'attachments[].path')
    send.fields.push(
      { name: 'priority', kind: 'text', required: false, limits: {} },
      { name: 'attachments[].cid', kind: 'text', required: true, limits: {} },
      { name: 'labels', kind: 'json', required: false, limits: {} },
      { name: 'labels[]', kind: 'json', required: false, limits: {} },
      { name: 'labels[].name', kind: 'text', required: true, limits: {} },
    )
    const list = methodIn(after, 'emails.list')
    fieldIn(list, 'limit').limits.maximum = 50
    fieldIn(list, 'limit').limits.minimum = 2
    delete fieldIn(list, 'offset').limits.minimum
    fieldIn(methodIn(after, 'emails.batch'), 'validation').limits.values = ['strict']
    delete fieldIn(methodIn(after, 'broadcasts.create'), 'replyTo').limits.extraValues
    const get = methodIn(after, 'emails.get')
    get.scope = 'emails:write'
    get.alsoNeeds = 'contacts:read'
    get.idOnly = false
    get.fields.push({ name: 'expand', kind: 'list', required: false, limits: {} })
    get.answers = [...get.answers.filter((answer) => answer !== 'events[].detail'), 'events[].note']
    methodIn(after, 'ask.send').tool = 'ask_send'
    after.methods = after.methods.filter((method) => method.name !== 'domains.verify')
    after.methods.push({
      ...structuredClone(methodIn(after, 'emails.cancel')),
      name: 'emails.archive',
      tool: 'emails_archive',
    })
    after.commandLine!.commands = after.commandLine!.commands.filter(
      (command) => !command.endsWith('domains verify'),
    )
    after.commandLine!.exits = after.commandLine!.exits.map((exit) =>
      exit.code === 4 ? { ...exit, error: 'missing' } : exit,
    )
    after.sdkCodes = after.sdkCodes.filter((code) => code !== 'timeout')
    after.apiCodes = [
      ...after.apiCodes
        .filter((code) => code.code !== 'domain_taken')
        .map((code) => (code.code === 'not_found' ? { ...code, status: 410 } : code)),
      { code: 'domain_parked', type: 'conflict_error', status: 409 },
    ]

    const breaks = [
      'emails.send is the tool emails_send_now, not emails_send',
      'emails.send no longer takes attachments[].path',
      'emails.send needs subject now',
      'emails.send limits subject to maxLength 400, not 500',
      'emails.send limits html to the pattern ^< now',
      'emails.send needs the new field attachments[].cid',
      'emails.get needs the scope emails:write, not emails:read',
      'emails.get needs the scope contacts:read too',
      'emails.get takes more than the id now, which breaks a call (id, options)',
      'emails.get no longer answers events[].detail',
      'emails.list limits limit to minimum 2, not 1',
      'emails.list limits limit to maximum 50, not 100',
      'emails.batch no longer takes "permissive" as validation',
      'broadcasts.create no longer takes "" as replyTo',
      'domains.verify is gone',
    ]
    const commandLineBreaks = [
      'the command opensend domains verify is gone',
      'exit 4 says missing, not not_found',
    ]
    const codeBreaks = [
      'the SDK no longer throws timeout',
      'the API no longer answers with the code domain_taken',
      'the API answers not_found with 410 not_found_error, not 404 not_found_error',
    ]
    expect([...surfaceBreaks(before, after)].sort()).toEqual(
      [...breaks, ...commandLineBreaks, ...codeBreaks].sort(),
    )
    expect(surfaceAdditions(before, after).sdk.sort()).toEqual(
      [
        'emails.send takes priority',
        'emails.send takes attachments[].cid',
        'emails.send takes labels',
        'emails.get takes expand',
        'emails.get answers events[].note',
        'the tool ask_send',
        'the method emails.archive',
        'the API code domain_parked',
      ].sort(),
    )

    const sdkOnly = { ...before, cli: null, commandLine: null }
    expect([...surfaceBreaks(sdkOnly, after)].sort()).toEqual([...breaks, ...codeBreaks].sort())
    expect(surfaceAdditions(sdkOnly, after).cli).toEqual([])
  })

  test('lists what the command line adds once its part is recorded', () => {
    const before = structuredClone(current)
    const after = structuredClone(current)
    after.commandLine!.commands.push('opensend emails archive')
    after.commandLine!.globalValues.push('region')
    after.commandLine!.builtIns[0]!.switches.push('quiet')
    after.commandLine!.exits.push({ code: 8, error: 'gone' })
    expect(surfaceAdditions(before, after).cli).toEqual([
      'the command opensend emails archive',
      `${before.commandLine!.builtIns[0]!.command} takes quiet`,
      'every command takes region',
      'exit 8',
    ])
    expect(surfaceAdditions({ ...before, cli: null, commandLine: null }, after).cli).toEqual([])
  })

  test('takes a new minor or a new major version as moved, and a patch as not', () => {
    expect(minorRaised('1.0.0', '1.1.0')).toBe(true)
    expect(minorRaised('1.0.0', '2.0.0')).toBe(true)
    expect(minorRaised('1.0.0', '1.0.4')).toBe(false)
    expect(minorRaised('1.2.0', '1.2.0')).toBe(false)
    expect(minorRaised('1.2.0', '1.10.0')).toBe(true)
  })

  test('records the part of one package and keeps the part of the other', () => {
    const base = structuredClone(current)
    base.sdk = '0.9.0'
    base.cli = '0.8.0'
    base.methods = base.methods.slice(1)
    base.commandLine!.commands = base.commandLine!.commands.slice(1)
    const sdk = surfaceWithPart(DASHBOARD_SURFACE_PARTS.SDK, '1.0.0', current, base)!
    expect({
      sdk: sdk.sdk,
      methods: sdk.methods,
      cli: sdk.cli,
      commandLine: sdk.commandLine,
    }).toEqual({
      sdk: '1.0.0',
      methods: current.methods,
      cli: base.cli,
      commandLine: base.commandLine,
    })
    const cli = surfaceWithPart(DASHBOARD_SURFACE_PARTS.CLI, '1.0.0', current, base)!
    expect({
      sdk: cli.sdk,
      methods: cli.methods,
      cli: cli.cli,
      commandLine: cli.commandLine,
    }).toEqual({
      sdk: base.sdk,
      methods: base.methods,
      cli: '1.0.0',
      commandLine: current.commandLine,
    })
    expect(surfaceWithPart(DASHBOARD_SURFACE_PARTS.SDK, '1.0.0', current, null)).toEqual({
      ...current,
      sdk: '1.0.0',
      cli: null,
      commandLine: null,
    })
    expect(surfaceWithPart(DASHBOARD_SURFACE_PARTS.CLI, '1.0.0', current, null)).toBeNull()
  })
})
