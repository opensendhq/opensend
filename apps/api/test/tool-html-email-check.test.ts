import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const { htmlEmailReport } = await import(join(PRODUCT_CODE, 'lib/html-email-check'))
const { htmlEmailText } = await import(join(PRODUCT_CODE, 'lib/html-email-text'))
const { htmlTokens, htmlTextOf } = await import(join(PRODUCT_CODE, 'lib/html-email-tokens'))
const { cssInline, cssSheet } = await import(join(PRODUCT_CODE, 'lib/html-email-css'))
const { emailColor, emailContrast } = await import(join(PRODUCT_CODE, 'lib/html-email-color'))
const { quotedPrintableSize } = await import(join(PRODUCT_CODE, 'lib/html-email-size'))
const { htmlCheckerCheck, htmlCheckerPlaceLabels, htmlCheckerText } = await import(
  join(PRODUCT_CODE, 'lib/html-checker')
)
const { emailPicturesBlocked } = await import(join(PRODUCT_CODE, 'lib/site-tool-email'))
const { fileText } = await import(join(PRODUCT_CODE, 'lib/text-bytes'))
const { HTML_CHECKER_EXAMPLES } = await import(
  join(PRODUCT_CODE, 'constants/site-tool-html-email-checker')
)
const { HTML_EMAIL_CHECK_TEXTS } = await import(
  join(PRODUCT_CODE, 'constants/html-email-check-texts')
)
const { GMAIL_CLIP_BYTES, GMAIL_CLIP_NEAR_BYTES, GMAIL_STYLE_MOST, HTML_EMAIL_MOST } = await import(
  join(PRODUCT_CODE, 'constants/html-email')
)
const { EMAIL_CLIENT_ORDER, EMAIL_FEATURES } = await import(
  join(PRODUCT_CODE, 'constants/html-email-support')
)
const { GMAIL_PROPERTIES } = await import(join(PRODUCT_CODE, 'constants/gmail-properties'))

interface Place {
  line: number
  column: number
  from: number
  to: number
}

interface Problem {
  id: string
  kind: string
  places: Place[]
  values: Record<string, string>
}

interface Use {
  feature: { id: string; name: string }
  places: Place[]
}

interface Finds {
  properties?: string[]
  values?: string[]
  functions?: string[]
  units?: string[]
  negative?: boolean
  inside?: string[]
  rules?: string[]
  media?: string[]
  selectors?: string[]
  nested?: boolean
  tags?: string[]
  stylesheet?: boolean
  attributes?: string[]
  anchors?: boolean
  pictures?: string[]
}

const problemsOf = (html: string): Problem[] => htmlEmailReport(html).problems

const problem = (html: string, id: string): Problem | undefined =>
  problemsOf(html).find((entry) => entry.id === id)

const has = (html: string, id: string): boolean => problem(html, id) !== undefined

const featuresOf = (html: string): string[] =>
  htmlEmailReport(html).features.map(({ feature }: Use) => feature.id)

const page = (body: string, head = ''): string =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>T</title>${head}</head><body>${body}</body></html>`

const headed = (css: string): string => page('<p>Hello</p>', `<style>${css}</style>`)

const example = (id: string): string =>
  HTML_CHECKER_EXAMPLES.find((entry: { id: string }) => entry.id === id).html()

const sizeOf = (text: string): number => quotedPrintableSize(new TextEncoder().encode(text))

describe('the examples on the page', () => {
  test('the email with mistakes gives the problems its name promises', () => {
    const found = problemsOf(example('mistakes'))
    const idsOf = (kind: string) =>
      found.filter((entry) => entry.kind === kind).map(({ id }) => id)
    expect(idsOf('bad')).toEqual(['style-syntax', 'script', 'link-none', 'picture-address'])
    expect(idsOf('warn')).toEqual([
      'handlers',
      'link-other',
      'link-short',
      'picture-alt',
      'picture-width',
      'picture-http',
      'preview-browser',
      'doctype',
      'lang',
      'contrast',
      'table-role',
    ])
    expect(idsOf('info')).toEqual(['unsubscribe-missing', 'charset', 'viewport', 'title'])
    expect(problem(example('mistakes'), 'script')?.places.map(({ line }) => line)).toEqual([26])
    expect(problem(example('mistakes'), 'picture-width')?.places.map(({ line }) => line)).toEqual([
      15, 18,
    ])
  })

  test('the newsletter is over the size where Gmail cuts and has nothing else wrong', () => {
    const report = htmlEmailReport(example('long'))
    expect(report.bytes).toBeGreaterThan(GMAIL_CLIP_BYTES)
    expect(
      report.problems
        .filter(({ kind }: Problem) => kind === 'bad' || kind === 'warn')
        .map(({ id }: Problem) => id),
    ).toEqual(['size-over'])
  })

  test('the clean email has no problem and no warning', () => {
    const kinds = problemsOf(example('clean')).map(({ kind }) => kind)
    expect(kinds).not.toContain('bad')
    expect(kinds).not.toContain('warn')
    expect(featuresOf(example('clean'))).toEqual(['css-at-media', 'html-style'])
  })

  test('no finding prints a placeholder that was never filled', () => {
    for (const { html } of HTML_CHECKER_EXAMPLES) {
      for (const { id, values } of problemsOf(html())) {
        const { title, line } = HTML_EMAIL_CHECK_TEXTS[id]
        expect(title(values).length).toBeGreaterThan(5)
        expect(`${title(values)}${line?.(values) ?? ''}`).not.toMatch(/\{[a-z]+\}|undefined/)
      }
    }
  })
})

describe('reading the HTML', () => {
  test('reads quotes, bare values, entities and tags that never end', () => {
    const [tag] = htmlTokens(`<IMG SRC = 'a>b.png' alt="5 &lt; 6 &amp; 7" width=600/ hidden>`)
    expect(tag.name).toBe('img')
    expect(tag.attributes.map(({ name, value }: { name: string; value: string }) => [name, value]))
      .toEqual([
        ['src', 'a>b.png'],
        ['alt', '5 < 6 & 7'],
        ['width', '600/'],
        ['hidden', ''],
      ])
    expect(htmlTokens('<a href="x').at(-1).closed).toBe(false)
    expect(htmlTokens('<!-- never').at(-1).closed).toBe(false)
    expect(htmlTokens('1 < 2 and 3 > 2')).toHaveLength(1)
  })

  test('keeps the text of style and script out of the tags', () => {
    const names = htmlTokens('<style>a > b { } </p></style><b>x</b>').map(
      ({ kind, name }: { kind: string; name: string }) => `${kind}:${name}`,
    )
    expect(names).toEqual(['open:style', 'text:style', 'close:style', 'open:b', 'text:', 'close:b'])
  })

  test('reads entities by name and number, and never the names of an object', () => {
    const textOf = (html: string) => htmlTextOf(html, htmlTokens(html)[0])
    expect(textOf('&copy;&nbsp;&#8364;&#x20AC;&eacute;&#150;')).toBe('©\u00A0€€é\u2013')
    expect(textOf('&amp &copyx &valueOf; &constructor;')).toBe('& ©x &valueOf; &constructor;')
    expect(textOf('&hearts &hearts;')).toBe('&hearts \u2665')
    expect(textOf('&#0;&#xD800;&#99999999;')).toBe('\uFFFD\uFFFD\uFFFD')
  })

  test('a link keeps its parameters', () => {
    const { scan } = htmlEmailReport('<a href="https://example.com/?a=1&copy=2&amp;b=3">x</a>')
    expect(scan.links[0].href).toBe('https://example.com/?a=1&copy=2&b=3')
  })

  test('says the line and the column of what it found', () => {
    const html = 'Hi\n\n  <p>a</p><script>1</script>'
    const [place] = problem(html, 'script')?.places ?? []
    expect([place?.line, place?.column]).toEqual([3, 11])
    expect(html.slice(place?.from, place?.to)).toBe('<script>')
  })

  test('names places by line, and by column where a line holds more than one', () => {
    const at = (line: number, column: number) => ({ line, column, from: 0, to: 1 })
    expect(htmlCheckerPlaceLabels([at(3, 5), at(9, 1)])).toEqual(['Line 3', 'Line 9'])
    expect(htmlCheckerPlaceLabels([at(1, 5), at(1, 90)])).toEqual(['1:5', '1:90'])
    expect(htmlCheckerPlaceLabels([at(1, 3046)])).toEqual(['1:3046'])
  })
})

describe('reading the CSS', () => {
  test('reads strings, comments, addresses and rules inside rules', () => {
    const { rules, mistakes } = cssSheet(
      `/* a { */ .x { content: "};"; background: url(data:image/png;base64,AA==) }
       @media (max-width: 600px) { .y { color: red } }`,
    )
    expect(mistakes).toEqual([])
    expect(rules.map(({ prelude }: { prelude: string }) => prelude)).toEqual([
      '.x',
      '@media (max-width: 600px)',
      '.y',
    ])
    expect(rules[0].declarations).toHaveLength(2)
    expect(cssInline('color: red; background: url(a;b.png);; width:10px')).toHaveLength(3)
  })

  test('finds what makes Gmail drop a block', () => {
    for (const css of ['a { color: red', 'a { color: red } }', 'a { color red }', 'a { } /* b']) {
      expect(has(headed(css), 'style-mistake')).toBe(true)
    }
    for (const css of ['a { color: red }', '', '@import url(x.css);', '<!-- a { } -->', 'a{;;}']) {
      expect(has(headed(css), 'style-mistake')).toBe(false)
    }
    expect(has(headed('a { {{styles}} '), 'style-mistake')).toBe(false)
  })

  test('finds the syntax that Google says Gmail cannot read', () => {
    for (const css of [
      ':is(a, b) { color: red }',
      ':where(a) { color: red }',
      'a:not(.b, .c) { color: red }',
      '[class~="b" i] { color: red }',
      '@media (width >= 500px) { a { color: red } }',
      'a { color: rgb(0 0 0) }',
      'a { color: rgb(0 0 0 / 50%) }',
      'a { color: hsl(120deg 75% 25%) }',
      'a { color: oklch(60% 0.15 50) }',
      'a { color: color-mix(in srgb, red, blue) }',
    ]) {
      expect(has(headed(css), 'style-syntax')).toBe(true)
    }
    for (const css of [
      'a:hover { color: rgb(0, 0, 0) }',
      'a:not(.b) { color: rgba(0, 0, 0, 0.5) }',
      '[class~="b"] { color: #000 }',
      '@media only screen and (max-width: 500px) { a { color: red } }',
    ]) {
      expect(has(headed(css), 'style-syntax')).toBe(false)
    }
    expect(has('<p style="color: rgb(0 0 0)">a</p>', 'inline-syntax')).toBe(true)
    expect(has('<p style="color: rgb(0, 0, 0)">a</p>', 'inline-syntax')).toBe(false)
  })

  test('holds all blocks together to the 16,384 characters Gmail reads', () => {
    const rule = 'a { color: red } '
    const filled = rule + ' '.repeat(GMAIL_STYLE_MOST - rule.length)
    expect(GMAIL_STYLE_MOST).toBe(16_384)
    expect(has(headed(filled), 'style-over')).toBe(false)
    expect(has(headed(filled), 'style-fine')).toBe(true)
    expect(has(headed(`${filled} `), 'style-over')).toBe(true)
    const two = page('<p>a</p>', `<style>${filled}</style><style>${rule}</style>`)
    expect(problem(two, 'style-over')?.places).toHaveLength(1)
  })

  test('reports a block outside the head', () => {
    expect(has(page('<style>a { color: red }</style><p>a</p>'), 'style-body')).toBe(true)
    expect(has(headed('a { color: red }'), 'style-body')).toBe(false)
  })

  test('names the properties that are not on the list of Google', () => {
    expect(GMAIL_PROPERTIES.has('border-radius')).toBe(true)
    expect(GMAIL_PROPERTIES.has('position')).toBe(false)
    const html = '<p style="color: red; cursor: move; clip-path: none; mso-line-height-rule: exactly">a</p>'
    expect(problem(html, 'gmail-properties')?.values.names).toContain('clip-path')
    expect(problem(html, 'gmail-properties')?.values.names).not.toContain('mso')
    expect(has('<p style="constructor: 1">a</p>', 'gmail-properties')).toBe(true)
  })
})

describe('the size', () => {
  test('is counted in bytes of UTF-8 against the two limits', () => {
    const sized = (bytes: number) => `<p>${'a'.repeat(bytes - 7)}</p>`
    expect(GMAIL_CLIP_BYTES).toBe(104_448)
    expect(GMAIL_CLIP_NEAR_BYTES).toBe(92_160)
    expect(has(sized(GMAIL_CLIP_NEAR_BYTES), 'size-fine')).toBe(true)
    expect(has(sized(GMAIL_CLIP_NEAR_BYTES + 1), 'size-near')).toBe(true)
    expect(has(sized(GMAIL_CLIP_BYTES), 'size-near')).toBe(true)
    expect(has(sized(GMAIL_CLIP_BYTES + 1), 'size-over')).toBe(true)
    expect(htmlEmailReport('<p>é€</p>').bytes).toBe(12)
  })

  test('in quoted-printable is what Python makes of the same text', () => {
    expect(sizeOf('a'.repeat(100))).toBe(103)
    expect(sizeOf('é'.repeat(40))).toBe(249)
    expect(sizeOf('<p class="x">1 = 1</p>\n<p>end </p> \n')).toBe(44)
    expect(sizeOf(`${'a'.repeat(75)}\n${'a'.repeat(76)}\n${'a'.repeat(77)}`)).toBe(235)
    expect(sizeOf('')).toBe(0)
  })
})

describe('pictures', () => {
  test('need an address, an alt, a width and https', () => {
    const ids = (html: string) =>
      problemsOf(html)
        .map(({ id }) => id)
        .filter((id) => id.startsWith('picture'))
    const fine = 'src="https://example.com/a.png" alt="A" width="10"'
    const words = `<p>${'word '.repeat(30)}</p>`
    expect(ids(`${words}<img ${fine}>`)).toEqual(['pictures-fine'])
    expect(ids(`${words}<img alt="" width="1" src="https://example.com/a.png">`)).toEqual([
      'pictures-fine',
    ])
    expect(ids(`${words}<img alt="A" width="1">`)).toEqual(['picture-address'])
    expect(ids(`${words}<img src="logo.png" alt="A" width="1">`)).toEqual(['picture-address'])
    expect(ids(`${words}<img src="{{logo}}" alt="A" width="1">`)).toEqual(['pictures-fine'])
    expect(ids(`${words}<img src="cid:logo" alt="A" width="1">`)).toEqual(['pictures-fine'])
    expect(ids(`${words}<img src="https://example.com/a.png">`)).toEqual([
      'picture-alt',
      'picture-width',
    ])
    expect(ids(`${words}<img src="http://example.com/a.png" alt="A" width="1">`)).toEqual([
      'picture-http',
    ])
    expect(ids(`<img ${fine}>`)).toEqual(['picture-mostly', 'pictures-fine'])
  })

  test('from outside are counted, in tags, attributes and CSS alike', () => {
    const { scan } = htmlEmailReport(
      page(
        `<img src="https://example.com/a.png"><img src="//example.com/b.png"><img src="cid:c">
         <img src="data:image/png;base64,AA=="><table background="https://example.com/d.png"></table>
         <p style="background: url('https://example.com/e.png')">a</p>`,
        '<style>.f { background-image: url(https://example.com/f.png) }</style>',
      ),
    )
    expect(emailPicturesBlocked(scan)).toBe(5)
  })
})

describe('links', () => {
  const only = (html: string) =>
    problemsOf(html)
      .map(({ id }) => id)
      .filter((id) => id.startsWith('link'))

  test('need an address that leads somewhere', () => {
    expect(only('<a href="https://example.com/">Read</a>')).toEqual(['links-fine'])
    expect(only('<a href="mailto:ada@example.com">Write</a>')).toEqual(['links-fine'])
    expect(only('<a href="{{url}}">Read</a>')).toEqual(['links-fine'])
    expect(only('<a>Read</a>')).toEqual(['link-none'])
    expect(only('<a href="#">Read</a>')).toEqual(['link-none'])
    expect(only('<a href="/pricing">Read</a>')).toEqual(['link-local'])
    expect(only('<a href="java\nscript:alert(1)">Read</a>')).toEqual(['link-script'])
    expect(only('<a href="http://example.com/">Read</a>')).toEqual(['link-http'])
    expect(only('<a href="https://bit.ly/example">Read</a>')).toEqual(['link-short'])
    expect(only('<a href="https://example.com/"></a>')).toEqual(['link-nameless'])
    expect(only('<a href="https://example.com/"><img alt="Shop" src="x:y"></a>')).toEqual([
      'links-fine',
    ])
    expect(only('<a name="top"></a>')).toEqual([])
  })

  test('must not show one domain and open another', () => {
    const shows = (text: string, href: string) => has(`<a href="${href}">${text}</a>`, 'link-other')
    expect(shows('https://example.com/account', 'https://example.net/login')).toBe(true)
    expect(shows('example.com', 'https://example.net/')).toBe(true)
    expect(shows('exam<b>ple</b>.com', 'https://example.net/')).toBe(true)
    expect(shows('www.example.com', 'https://example.com/')).toBe(false)
    expect(shows('example.com', 'https://news.example.com/')).toBe(false)
    expect(shows('Node.js', 'https://example.com/')).toBe(false)
    expect(shows('Version 2.0', 'https://example.com/')).toBe(false)
  })

  test('to unsubscribe are found by their words, their address or a placeholder', () => {
    for (const html of [
      '<a href="https://example.com/x">Unsubscribe</a>',
      '<a href="https://example.com/unsubscribe?u=1">Stop these emails</a>',
      '<a href="https://example.com/x">Vom Newsletter abmelden</a>',
      '<a href="https://example.com/x">Se désabonner</a>',
      '<p>{{unsubscribe_url}}</p>',
      '<p>*|UNSUB|*</p>',
      '<p>{% unsubscribe %}</p>',
    ]) {
      expect(has(html, 'unsubscribe-there')).toBe(true)
    }
    expect(has('<p>Please do not unsubscribe</p>', 'unsubscribe-missing')).toBe(true)
    expect(has('<a href="https://example.com/">Read</a>', 'unsubscribe-missing')).toBe(true)
  })
})

describe('the document', () => {
  test('misses what is not there and nothing else', () => {
    const ids = (html: string) => problemsOf(html).map(({ id }) => id)
    const bare = ids('<html><body><p>Hello</p></body></html>')
    for (const id of ['doctype', 'lang', 'title', 'charset', 'viewport']) {
      expect(bare).toContain(id)
      expect(ids(page('<p>Hello</p>'))).not.toContain(id)
    }
    expect(ids('<p>Hello</p>')).toContain('fragment')
    expect(ids('<p>Hello</p>')).not.toContain('doctype')
  })

  test('reads the charset in both ways it is written', () => {
    const other = '<html><head><meta http-equiv="Content-Type" content="text/html; charset=ISO-8859-1">'
    expect(problem(other, 'charset-other')?.values.charset).toBe('iso-8859-1')
    expect(has(other, 'charset')).toBe(false)
  })

  test('shows the first words as an inbox does', () => {
    const first = (html: string) => {
      const found = problemsOf(html).find(({ id }) => id.startsWith('preview'))
      return [found?.id, found?.values.text]
    }
    expect(first(page('<div style="display:none">Your order&#8202;ships</div><p>Hello</p>'))).toEqual(
      ['preview', 'Your order ships Hello'],
    )
    expect(first(page('<p>Coats from <b>79 euros</b>, now</p>'))).toEqual([
      'preview',
      'Coats from 79 euros, now',
    ])
    expect(first(page('<a href="https://example.com/v">View in browser</a><p>Hi</p>'))[0]).toBe(
      'preview-browser',
    )
    expect(first(page(`<p>${'word '.repeat(60)}</p>`))[1]).toHaveLength(113)
  })

  test('wants a role on layout tables and leaves tables of data alone', () => {
    expect(problem('<table><tr><td>a</td></tr></table>', 'table-role')?.places).toHaveLength(1)
    expect(has('<table role="presentation"><tr><td>a</td></tr></table>', 'table-role')).toBe(false)
    expect(has('<table role="none"><tr><td>a</td></tr></table>', 'table-role')).toBe(false)
    expect(has('<table><tr><th>a</th></tr></table>', 'table-role')).toBe(false)
    const nested =
      '<table><tr><td><table><tr><th>a</th></tr></table></td></tr></table>'
    expect(problem(nested, 'table-role')?.places.map(({ column }) => column)).toEqual([1])
  })

  test('reads the names of placeholders', () => {
    const html = '<p>Hi {{name}}, {{{ raw }}} {{city | upper}} *|FNAME|* ${total} {{#if x}}{{/if}}</p>'
    expect(problem(html, 'placeholders')?.values.names).toBe('name, raw, city, FNAME, total')
  })
})

describe('the contrast', () => {
  test('is counted as the W3C writes it', () => {
    expect(emailContrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(emailContrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
    expect(emailContrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })

  test('asks for 4.5 to 1, or 3 to 1 for large text', () => {
    const low = (style: string) =>
      has(`<div style="background: #fff"><p style="${style}">a</p></div>`, 'contrast')
    expect(low('color: #777777')).toBe(true)
    expect(low('color: #767676')).toBe(false)
    expect(low('color: #777777; font-size: 24px')).toBe(false)
    expect(low('color: #777777; font-size: 19px; font-weight: bold')).toBe(false)
    expect(low('color: #777777; font-size: 18px; font-weight: bold')).toBe(true)
    expect(low('color: #777777; font-size: 14pt; font-weight: 700')).toBe(false)
    expect(low('color: rgba(0, 0, 0, 0.2)')).toBe(false)
  })

  test('says nothing where a class or a picture decides', () => {
    const inside = '<div style="background: #fff"><p class="x" style="color: #ccc">a</p></div>'
    expect(has(page(inside), 'contrast')).toBe(true)
    expect(has(page(inside, '<style>.x { background: #000 }</style>'), 'contrast')).toBe(false)
    expect(
      has(
        '<div style="background: #fff url(a.png); background-image: url(a.png)"><p style="color:#ccc">a</p></div>',
        'contrast',
      ),
    ).toBe(false)
  })

  test('knows a colour in the ways emails write it', () => {
    expect(emailColor('#ABC')).toBe('#aabbcc')
    expect(emailColor('RGB(255, 0, 300) !important')).toBe('#ff00ff')
    expect(emailColor('white')).toBe('#ffffff')
    expect(emailColor('constructor')).toBeNull()
    expect(emailColor('var(--ink)')).toBeNull()
  })
})

describe('the support table', () => {
  const snippetOf = (finds: Finds): string => {
    const [property = 'color'] = finds.properties ?? []
    const [called] = finds.functions ?? []
    const value =
      finds.values?.[0] ??
      (called ? `${called}(1px)` : undefined) ??
      (finds.units ? `2${finds.units[0]}` : undefined) ??
      (finds.negative ? '-4px' : '7px')
    const element = finds.inside?.[0] ?? 'p'
    if (finds.pictures) {
      const [kind] = finds.pictures
      return `<img src="${kind === 'data' ? 'data:image/png;base64,AA' : `https://example.com/a.${kind}`}">`
    }
    if (finds.anchors) return '<a href="#here">a</a>'
    if (finds.tags) return `<${finds.tags[0]}${finds.stylesheet ? ' rel="stylesheet"' : ''}></${finds.tags[0]}>`
    if (finds.attributes) return `<td ${finds.attributes[0]}="x">a</td>`
    if (finds.rules) return headed(`${finds.rules[0]} x { a { color: red } }`)
    if (finds.media) return headed(`@media (${finds.media[0]}: dark) { a { color: red } }`)
    if (finds.selectors) return headed(`a${finds.selectors[0]} { color: red }`)
    if (finds.nested) return headed('a { b { color: red } }')
    return `<${element} style="${property}: ${value}">a</${element}>`
  }

  test('has 50 rows, each with a day, five answers and an advice', () => {
    expect(EMAIL_FEATURES).toHaveLength(50)
    expect(new Set(EMAIL_FEATURES.map(({ id }: { id: string }) => id)).size).toBe(50)
    for (const { tested, support, advice } of EMAIL_FEATURES) {
      expect(tested).toMatch(/^20[12]\d-[01]\d-[0-3]\d$/)
      expect(Object.keys(support).toSorted()).toEqual([...EMAIL_CLIENT_ORDER].toSorted())
      expect(advice().length).toBeGreaterThan(10)
    }
  })

  test('finds each of its features in an email that uses it', () => {
    for (const { id, finds } of EMAIL_FEATURES) {
      expect([id, featuresOf(snippetOf(finds)).includes(id)]).toEqual([id, true])
    }
  })

  test('stays quiet where a value changes nothing or the place is allowed', () => {
    expect(featuresOf('<td style="padding: 8px">a</td>')).toEqual([])
    expect(featuresOf('<p style="position: static; margin: 0; max-width: none">a</p>')).toEqual([])
    expect(featuresOf('<p style="display: none; position: fixed">a</p>')).toEqual([])
    expect(featuresOf('<a href="https://example.com/#here">a</a>')).toEqual([])
  })
})

describe('the plain text', () => {
  const textOf = (html: string): string => htmlEmailText(htmlEmailReport(html).scan)

  test('keeps addresses, lists and rows, and leaves out what is hidden', () => {
    expect(
      textOf(`<div style="display:none">Hidden</div><h1>Hello&nbsp;Ada</h1>
        <p>Read <a href="https://example.com/a?b=1&amp;c=2">the news</a>.</p>
        <ul><li>One</li><li>Two<ol><li>Inner</li></ol></li></ul><hr>
        <table><tr><td>Coat</td><td>79.00</td></tr><tr><td>Hat</td><td>19.00</td></tr></table>
        <p><a href="https://example.com/">https://example.com</a><br><a href="mailto:ada@example.com">ada@example.com</a></p>
        <script>no()</script><style>p { }</style>`),
    ).toBe(
      [
        'Hello Ada',
        '',
        'Read the news <https://example.com/a?b=1&c=2>.',
        '',
        '- One',
        '- Two',
        '  1. Inner',
        '',
        '----------',
        '',
        'Coat 79.00',
        'Hat 19.00',
        '',
        'https://example.com',
        'ada@example.com',
      ].join('\n'),
    )
  })

  test('is empty for an email with nothing to read', () => {
    expect(textOf('<img src="https://example.com/a.png">')).toBe('')
  })
})

describe('what goes in', () => {
  const errorOf = (text: string) => htmlCheckerCheck(text).error

  test('is refused with a reason when it is not the HTML of an email', () => {
    expect(htmlCheckerCheck('  \n ')).toEqual({ error: null, report: null })
    expect(errorOf('Hello Ada, see you at 5 < 6')).toBe('not-html')
    expect(errorOf('a{color:red}')).toBe('not-html')
    expect(errorOf('From: Ada <ada@example.com>\nSubject: Hi\n\n<p>Hi</p>')).toBe('whole')
    expect(errorOf('Received: from x\n by y')).toBe('whole')
    expect(errorOf('<p>a\u0000b</p>')).toBe('unreadable')
    expect(errorOf('<p>'.repeat(HTML_EMAIL_MOST / 3 + 1))).toBe('too-large')
    expect(errorOf('<p>To: you</p>')).toBeNull()
    expect(errorOf('<!doctype html>')).toBeNull()
  })

  test('is read from a file in the charset it was saved in', () => {
    const bytes = (...codes: number[]) => new Uint8Array(codes)
    const latin = (text: string) => bytes(...[...text].map((letter) => letter.charCodeAt(0)))
    expect(fileText(new TextEncoder().encode('<p>é</p>'))).toBe('<p>é</p>')
    expect(fileText(bytes(0xef, 0xbb, 0xbf, 0x3c, 0x70, 0x3e))).toBe('<p>')
    expect(fileText(bytes(0xff, 0xfe, 0x3c, 0, 0x70, 0, 0x3e, 0))).toBe('<p>')
    expect(fileText(latin('<p>\xe9 \x80</p>'))).toBe('<p>é €</p>')
    expect(fileText(latin('<meta charset=iso-8859-2><p>\xb1</p>'))).toBe(
      '<meta charset=iso-8859-2><p>ą</p>',
    )
    expect(fileText(bytes(0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 13))).toBeNull()
    expect(fileText(bytes())).toBe('')
  })

  test('has one kind of line end', () => {
    expect(htmlCheckerText('a\r\nb\rc\nd')).toBe('a\nb\nc\nd')
  })
})

describe('input that a stranger wrote to be slow', () => {
  const most = HTML_EMAIL_MOST
  const filled = (piece: string) => piece.repeat(Math.floor(most / piece.length))

  test('is read in less than a second at the largest size', () => {
    for (const html of [
      filled('<'),
      filled('<a '),
      filled('<a href="'),
      filled('<a b=c '),
      filled('</'),
      filled('<!--'),
      filled('<table>'),
      filled('<div style="a:b">'),
      filled('&valueOf;'),
      filled('{{'),
      filled('{{a}}'),
      filled('unsub'),
      `<style>${filled('@a{')}`,
      `<style>${filled('a{')}`,
      `<style>${filled('/*')}`,
      `<style>${filled('}')}`,
      `<style>${filled('a{b:url(')}`,
      `<style>${filled('.a ')}{color:red}`,
      `<p style="${filled('a(')}">`,
      `<p style="${filled('a:b;')}">`,
      `<p style="color: rgb(${filled(' ')}">`,
      `<a href="${filled('a.')}">${filled('a.').slice(0, 1000)}</a>`,
      `<p>${filled(' \u200b')}`,
      filled('<title>'),
      filled('<style></style>'),
      filled('<li>'),
    ]) {
      const started = performance.now()
      const report = htmlEmailReport(html)
      htmlEmailText(report.scan)
      expect([html.slice(0, 20), performance.now() - started < 1000]).toEqual([
        html.slice(0, 20),
        true,
      ])
    }
  }, 60_000)
})
