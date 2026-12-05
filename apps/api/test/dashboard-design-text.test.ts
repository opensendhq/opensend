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
})
