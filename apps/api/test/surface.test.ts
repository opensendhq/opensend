import { describe, expect, test } from 'bun:test'
import {
  dashboardSurface,
  publishedSurface,
  surfaceAdditions,
  surfaceBreaks,
} from '#api/testing/surface'

const published = publishedSurface()

describe('the 1.x promise', () => {
  test.skipIf(published === null)('still offers everything the published packages call', () => {
    const current = dashboardSurface()
    expect(surfaceBreaks(published!, current)).toEqual([])
    const added = surfaceAdditions(published!, current)
    if (added.length > 0) console.log(`Added since ${published!.sdk}:\n${added.join('\n')}`)
  })

  test('tells a change that breaks an installed package from one that only adds', () => {
    const before = dashboardSurface()
    const after = structuredClone(before)
    expect(surfaceBreaks(before, after)).toEqual([])
    const send = after.methods.find((method) => method.name === 'emails.send')!
    send.fields.find((field) => field.name === 'subject')!.required = true
    send.fields.push({ name: 'priority', kind: 'text', required: false })
    after.methods = after.methods.filter((method) => method.name !== 'domains.verify')
    after.commandLine.commands = after.commandLine.commands.filter((command) => !command.endsWith('domains verify'))
    after.methods.push({ name: 'emails.archive', verb: 'POST', path: '/v1/emails/:id/archive', tool: 'emails_archive', fields: [] })
    after.commandLine.exits = after.commandLine.exits.map((exit) =>
      exit.code === 4 ? { ...exit, error: 'missing' } : exit,
    )
    after.sdkCodes = after.sdkCodes.filter((code) => code !== 'timeout')
    expect(surfaceBreaks(before, after)).toEqual([
      'emails.send needs subject now',
      'domains.verify is gone',
      'the command opensend domains verify is gone',
      'exit 4 says missing, not not_found',
      'the SDK no longer throws timeout',
    ])
    expect(surfaceAdditions(before, after)).toEqual(['the method emails.archive', 'emails.send takes priority'])
  })
})
