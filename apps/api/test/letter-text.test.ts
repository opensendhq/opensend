import { letterTextOf, withWrittenText } from '#api/lib/dashboard/letter-text'
import type { DashboardOutgoing } from '#api/types/interfaces/dashboard'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { describe, expect, test } from 'bun:test'

const letterOf = (html: string | null, text: string | null) =>
  ({ email: { id: 'em_1', workspaceId: 'ws_1', html, text } }) as unknown as DashboardOutgoing

describe('the plain text of an email that has only HTML', () => {
  test('says what the HTML says, line by line, without what nobody sees', () => {
    const html = `<html><head><title>Not shown</title><style>p { color: red }</style></head><body>
      <h1>Your order is on its way</h1><!-- a note --><p>Hi&nbsp;Ada &amp; Bob,</p>
      <table><tr><td>Lamp</td><td>20</td></tr><tr><td>Desk</td><td>90</td></tr></table></body></html>`
    expect(letterTextOf(html)).toBe(
      'Your order is on its way\n\nHi Ada & Bob,\n\nLamp 20\n\nDesk 90',
    )
  })

  test('puts the address of a link behind its words, and never twice', () => {
    const cases: [string, string][] = [
      [
        '<p><a href="https://acme.test/a?b=1&amp;c=2">Track it</a> now</p>',
        'Track it [https://acme.test/a?b=1&c=2] now',
      ],
      ['<a href="https://www.acme.test/">acme.test</a>', 'acme.test'],
      ['<a href="https://acme.test/a">https://acme.test/a</a>', 'https://acme.test/a'],
      ['<a href="https://acme.test/a"><img src="x.png" alt=""></a>', 'https://acme.test/a'],
      ['Write to <a href="mailto:ada@acme.test">ada@acme.test</a>', 'Write to ada@acme.test'],
      ['<a href="#top">Up</a> <a href="{{ link }}">Here</a> <a>There</a>', 'Up Here There'],
      ['<a href="https://a.test">One <a href="https://b.test">Two</a>', 'One Two [https://b.test]'],
      ['<a href="https://a.test/?q=<b>x</b>">Odd</a>', 'x">Odd'],
      ['<a href="https://a.test">Left open', 'Left open'],
    ]
    for (const [html, text] of cases) expect([html, letterTextOf(html)]).toEqual([html, text])
  })

  test('is written only for a service that writes none, and only where the email has none', () => {
    const silent = { ...dashboardPorts(), writesText: false }
    const given = [
      letterOf('<p>Hi</p>', null),
      letterOf('<p>Hi</p>', ' '),
      letterOf('<p>Hi</p>', 'Mine'),
      letterOf(null, 'Mine'),
      letterOf('<img src="x.png">', null),
    ]
    expect(withWrittenText(silent, given).map(({ email }) => email.text)).toEqual([
      'Hi',
      'Hi',
      'Mine',
      'Mine',
      null,
    ])
    expect(given.map(({ email }) => email.text)).toEqual([null, ' ', 'Mine', 'Mine', null])
    expect(withWrittenText(dashboardPorts(), given)).toBe(given)
  })
})
