import { describe, expect, test } from 'bun:test'
import { holdsOneAddress } from '#api/lib/dashboard/mail-address'
import { senderDomainName } from '#api/lib/dashboard/sender'

const ONE: string[] = [
  'n@mail.example.com',
  '<n@mail.example.com>',
  'N <n@mail.example.com>',
  '  N  < n@mail.example.com > ',
  'Acme, Inc. <n@mail.example.com>',
  '"Acme, Inc." <n@mail.example.com>',
  'Acme (sales) <n@mail.example.com>',
  'Zoë & Söhne: Berlin <n@mail.example.com>',
  'I <3 mail, a lot <n@mail.example.com>',
  'Ben @ Acme, Inc. <n@mail.example.com>',
  'Ben @ Acme; Berlin <n@mail.example.com>',
  'n@mail.example.com <n@mail.example.com>',
  '"n@mail.example.com, the team" <n@mail.example.com>',
  '"Jane <jane@visitor.example>" <n@mail.example.com>',
  '"Jane \\"JJ\\" <jane@visitor.example>, Inc." <n@mail.example.com>',
]

const MORE: string[] = [
  '',
  'N',
  'N <>',
  'a@evil.example, n@mail.example.com',
  'a@evil.example, <n@mail.example.com>',
  'a@evil.example; <n@mail.example.com>',
  'A a@evil.example, N <n@mail.example.com>',
  'A a @evil.example, N <n@mail.example.com>',
  'A a@ evil.example, N <n@mail.example.com>',
  'A @ B, <a @ evil.example>, N <n@mail.example.com>',
  '<a@evil.example> <n@mail.example.com>',
  '<a@evil.example>, N <n@mail.example.com>',
  'N (<a@evil.example>) <n@mail.example.com>',
  '"A" "<a@evil.example>" <n@mail.example.com>',
  '"A <a@evil.example>, N <n@mail.example.com>',
  '"A\\" <a@evil.example>, N <n@mail.example.com>',
  '"A" <a@evil.example>, "N" <n@mail.example.com>',
  '<@evil.example:n@mail.example.com>',
  'N <n@mail.example.com> a@evil.example',
  'N <a@evil.example@mail.example.com>',
  'N\r\nBcc: a@evil.example <n@mail.example.com>',
  'N <n@mail.example.com>\r\nBcc: a@evil.example',
  'N <n@mail.example.com\n>',
]

describe('a sender', () => {
  test.each(ONE)('is one address: %j', (from) => {
    expect(holdsOneAddress(from)).toBe(true)
    expect(senderDomainName(from)).toBe('mail.example.com')
  })

  test.each(MORE)('is refused with none or more than one: %j', (from) => {
    expect(holdsOneAddress(from)).toBe(false)
    expect(senderDomainName(from)).toBe('')
  })

  test('is read in time that grows with its length', () => {
    const long = 200_000
    const shapes = [
      '<'.repeat(long),
      `${'a'.repeat(long)}@`,
      `"${'a'.repeat(long)}`,
      `"${' '.repeat(long)}" x`,
      `"${'\\'.repeat(long)}`,
      `"${'\\"'.repeat(long / 2)}`,
      `<${' '.repeat(long)}`,
      `<${'a@'.repeat(long / 2)}`,
      `<a@${'b'.repeat(long)}`,
      `N <a@b${' '.repeat(long)}`,
      `${'<a '.repeat(long / 3)}@`,
      `${'< '.repeat(long / 2)}a@b`,
      `N, ${' @ '.repeat(long / 3)}`,
      `N, ${' @'.repeat(long / 2)} <`,
    ]
    for (const shape of shapes) {
      const started = performance.now()
      expect(holdsOneAddress(shape)).toBe(false)
      expect(performance.now() - started).toBeLessThan(200)
    }
  })
})
