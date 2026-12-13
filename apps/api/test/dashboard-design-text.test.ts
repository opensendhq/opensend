import { DASHBOARD_DESIGN_KINDS } from '#api/constants/dashboard-design'
import { compileDesign } from '#api/lib/dashboard/design-render'
import type { DashboardDesign } from '#api/types/interfaces/dashboard-design'
import { describe, expect, test } from 'bun:test'

const design: DashboardDesign = {
  body: [
    {
      kind: DASHBOARD_DESIGN_KINDS.SECTION,
      id: 'top',
      children: [
        { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'intro', text: 'Your order shipped.' },
        {
          kind: DASHBOARD_DESIGN_KINDS.BUTTON,
          id: 'track',
          text: 'Track it',
          href: 'https://shop.example.com/track',
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.LINK,
          id: 'help',
          text: 'Help',
          href: 'https://shop.example.com/help',
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.LINK,
          id: 'returns',
          text: 'Returns',
          href: '{{RETURNS_URL}}',
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.MARKDOWN,
          id: 'note',
          text: 'Read [the terms](https://shop.example.com/terms) before you send it back.',
        },
      ],
    },
  ],
}

describe('the plain text of a design', () => {
  test('puts every button and link on a line of its own', async () => {
    const { text } = await compileDesign(design)
    const lines = text.split('\n')

    expect(lines).toContain('Track it https://shop.example.com/track')
    expect(lines).toContain('Help https://shop.example.com/help')
    expect(lines).toContain('Returns {{RETURNS_URL}}')
    expect(text).not.toContain('trackHelp')
    expect(text).not.toContain('helpReturns')
  })

  test('keeps a link inside a sentence of markdown in its sentence', async () => {
    const { text } = await compileDesign(design)

    expect(text).toContain(
      'Read the terms https://shop.example.com/terms before you send it back.',
    )
  })

  test('adds nothing to the HTML', async () => {
    const { html } = await compileDesign(design)

    expect(html).not.toContain('<p><a')
    expect(html).toContain('href="https://shop.example.com/track"')
  })

  test('keeps every line and every space of a code block', async () => {
    const code = ['function add(a, b) {', '  if (a) {', '    return a + b', '  }', '}'].join('\n')
    const { html, text } = await compileDesign({
      body: [
        { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'lead', text: 'Run this:' },
        { kind: DASHBOARD_DESIGN_KINDS.CODE_BLOCK, id: 'code', text: code },
        { kind: DASHBOARD_DESIGN_KINDS.CODE_BLOCK, id: 'slot', text: 'key = {{API_KEY}}' },
      ],
    })

    expect(text).toBe(`Run this:\n\n${code}\n\nkey = {{API_KEY}}`)
    expect(text).not.toMatch(/[\u00a0\u200b-\u200f\ufeff]/)
    expect(html).toContain('<span>function\u00a0\u200d\u200badd(a,\u00a0\u200d\u200bb)\u00a0\u200d\u200b{</span><br/>')
  })

  test('prints an address once when a link shows its own address', async () => {
    const { text } = await compileDesign({
      body: [
        {
          kind: DASHBOARD_DESIGN_KINDS.LINK,
          id: 'bare',
          text: 'https://shop.example.com/orders',
          href: 'https://shop.example.com/orders',
        },
      ],
    })

    expect(text).toBe('https://shop.example.com/orders')
  })

  test('puts each cell of a table in custom code on a line of its own', async () => {
    const { text } = await compileDesign({
      body: [
        {
          kind: DASHBOARD_DESIGN_KINDS.HTML,
          id: 'table',
          text: '<table><tr><th>Plan</th><td>Pro</td></tr><tr><th>Price</th><td>$20</td></tr></table>',
        },
      ],
    })

    expect(text.split('\n')).toEqual(['Plan', 'Pro', 'Price', '$20'])
  })

  test('leaves the preview line and the page title out', async () => {
    const { html, text } = await compileDesign({
      preview: 'A line for the inbox only',
      body: [
        { kind: DASHBOARD_DESIGN_KINDS.HTML, id: 'head', text: '<title>Order 12</title>' },
        { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'intro', text: 'Your order shipped.' },
      ],
    })

    expect(html).toContain('A line for the inbox only')
    expect(text).toBe('Your order shipped.')
  })
})
