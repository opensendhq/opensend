import { describe, expect, spyOn, test } from 'bun:test'
import { DASHBOARD_ASK_DOCUMENT_CHARS_MAX, DASHBOARD_ASK_FILE_TYPES } from '#api/constants/dashboard-ask-files'
import { DASHBOARD_BODY_MAX } from '#api/constants/dashboard'
import { DASHBOARD_ATTACHMENTS_MAX } from '#api/constants/dashboard-emails'
import { DASHBOARD_AGENT_ADDRESSES } from '#api/constants/dashboard-inbox-agent'
import { DASHBOARD_BLOCKED_DOMAIN, DASHBOARD_FORWARD_ADDRESS } from '#api/constants/dashboard-inboxes'
import { DASHBOARD_RESEND_TIMESTAMP } from '#api/constants/dashboard-resend-inboxes'
import {
  DASHBOARD_DESIGN_CODE_MARKER,
  DASHBOARD_DESIGN_PRELOADS,
  DASHBOARD_DESIGN_TEXT_MAX,
} from '#api/constants/dashboard-design'
import { DASHBOARD_TRACKED_ADDED_MAX } from '#api/constants/dashboard-tracking'
import { TRAILING_BLANKS } from '#api/constants/generals'
import { documentText } from '#api/lib/dashboard/ask-documents'
import { textWithoutSecrets } from '#api/lib/dashboard/ask-secrets'
import { awsXmlAt, awsXmlOf, awsXmlText } from '#api/lib/dashboard/aws-xml'
import { cloudflareEmailHeadersTaken } from '#api/lib/dashboard/cloudflare-email-headers'
import { compileDesign } from '#api/lib/dashboard/design-render'
import {
  htmlFontAddresses,
  htmlImageAddresses,
  htmlImagesMentioned,
  htmlImagesSwapped,
  markdownImageAddresses,
} from '#api/lib/dashboard/image-places'
import { inboundPartsOf } from '#api/lib/dashboard/inbound-parts'
import { lenientContentIds } from '#api/lib/dashboard/content-ids'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import { blockedEntryOf, isAddressOf, untaggedAddressOf } from '#api/lib/dashboard/mail-address'
import { headersIn, peopleIn } from '#api/lib/dashboard/mail-headers'
import { mailVerdictsIn } from '#api/lib/dashboard/mail-results'
import { forwardedBody } from '#api/lib/dashboard/forward-body'
import { harmlessHtml } from '#api/lib/dashboard/forward-html'
import {
  excerptOf,
  htmlBeforeQuote,
  snippetOf,
  textBeforeQuote,
  textOfHtml,
  topicOf,
  writtenIn,
} from '#api/lib/dashboard/mail-text'
import { rawLetterOf } from '#api/lib/dashboard/raw-letter'
import { resendPeopleOf } from '#api/lib/dashboard/resend-inbox-access'
import { filledSlots } from '#api/lib/dashboard/slots'
import { plainSearchOf, searchOf } from '#api/lib/dashboard/thread-search'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { letterTextOf } from '#api/lib/dashboard/letter-text'
import { withOwnTracking } from '#api/lib/dashboard/own-tracking'
import { objectIn } from '#api/lib/dashboard/writing'
import { createLog } from '#api/lib/log'
import { zipFileOf } from '#api/testing/zip-file'
import type { DashboardOutgoing } from '#api/types/interfaces/dashboard'
import type { DashboardInboxEmailRow } from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardDesign } from '#api/types/interfaces/dashboard-design'
import { join } from 'node:path'

const LONGEST_MS = 3000
const MEGABYTE = 1024 * 1024
const PICTURE = 'https://pictures.example.com/a.png'
const BLOCKS = join(import.meta.dir, '../../../packages/ui')

const quickly = async <Answer>(read: () => Answer | Promise<Answer>): Promise<Answer> => {
  const started = performance.now()
  const answer = await read()
  expect(performance.now() - started).toBeLessThan(LONGEST_MS)
  return answer
}

const filled = (piece: string, length: number): string =>
  piece.repeat(Math.ceil(length / piece.length)).slice(0, length)

const folded = (value: string): string =>
  Array.from({ length: Math.ceil(value.length / 50_000) }, (_, index) =>
    value.slice(index * 50_000, (index + 1) * 50_000),
  ).join('\r\n ')

const partOf = async (headers: string[]) => {
  const mail = [
    'Content-Type: multipart/mixed; boundary=x',
    '',
    '--x',
    ...headers,
    '',
    'abc',
    '--x--',
    '',
  ].join('\r\n')
  const body = new Blob([mail]).stream() as ReadableStream<Uint8Array>
  const read = await quickly(() => inboundPartsOf(body, 32 * MEGABYTE))
  return read.parts?.[0]
}

const bookOf = (sheet: string, strings = '', sheets = 1) =>
  zipFileOf([
    {
      name: 'xl/workbook.xml',
      content: `<workbook><sheets>${'<sheet name="One" r:id="rId1"/>'.repeat(sheets)}</sheets></workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content: '<Relationships><Relationship Id="rId1" Target="worksheets/one.xml"/></Relationships>',
    },
    { name: 'xl/sharedStrings.xml', content: `<sst>${strings}</sst>` },
    { name: 'xl/worksheets/one.xml', content: `<worksheet><sheetData>${sheet}</sheetData></worksheet>` },
  ])

const sheetText = async (book: Promise<Uint8Array>): Promise<string | null> => {
  const bytes = await book
  return quickly(() => documentText(DASHBOARD_ASK_FILE_TYPES.XLSX, bytes))
}

describe('a received mail with a header of a megabyte', () => {
  test('is read once, whether the header is a name, blanks or comments', async () => {
    const name = filled('a', MEGABYTE)
    const named = await partOf([`Content-Type: application/pdf; name=${folded(name)}`, 'Content-ID: <a@b>'])
    expect(named?.filename?.length).toBeGreaterThanOrEqual(name.length)
    expect(named?.contentId).toBe('a@b')

    const spaced = await partOf(['Content-Type: application/pdf', `Content-ID: <a${folded(filled(' ', MEGABYTE))}b>`])
    expect(spaced?.contentId).toHaveLength(998)

    const nested = await partOf([`Content-Type: application/pdf; ${folded(filled('(', MEGABYTE))}`, 'Content-ID: < a@b >'])
    expect(nested?.contentId).toBe('a@b')
  })
})

describe('a spreadsheet given to the assistant', () => {
  test('that names a column past the last one adds its value and no empty cells', async () => {
    expect(await sheetText(bookOf('<row r="1"><c r="ZZZZZZ1"><v>7</v></c></row>'))).toBe('[Sheet One]\n7')
    expect(await sheetText(bookOf(`<row><c r="${filled('Z', MEGABYTE)}1"><v>7</v></c></row>`))).toBe('[Sheet One]\n7')
    expect(await sheetText(bookOf('<row r="1"><c r="C1"><v>7</v></c></row>'))).toBe('[Sheet One]\n,,7')
  })

  test('is read as far as its text is shown, however much it unpacks to', async () => {
    const wide = await sheetText(bookOf(filled('<row><c r="XFD1"><v>1</v></c></row>', 12 * MEGABYTE)))
    expect(wide).toHaveLength(DASHBOARD_ASK_DOCUMENT_CHARS_MAX)
    const repeated = await sheetText(
      bookOf(`<row>${filled('<c t="s"><v>0</v></c>', 4 * MEGABYTE)}</row>`, `<si><t>${filled('"', 4 * MEGABYTE)}</t></si>`),
    )
    expect(repeated).toHaveLength(DASHBOARD_ASK_DOCUMENT_CHARS_MAX)
    const again = await sheetText(bookOf(filled(' ', 12 * MEGABYTE), '', 20_000))
    expect(again?.startsWith('[Sheet One]')).toBe(true)
  })

  test('whose elements never close is read once', async () => {
    for (const piece of ['<row>', '<row', '<row><c>', '<row><c ']) {
      expect(await sheetText(bookOf(filled(piece, 4 * MEGABYTE)))).toStartWith('[Sheet One]')
    }
    for (const piece of ['<si>', '<si', '<si><t>', '<si><rPh>']) {
      const strings = filled(piece, 4 * MEGABYTE)
      expect(await sheetText(bookOf('<row><c><v>7</v></c></row>', strings))).toBe('[Sheet One]\n7')
    }
  })

  test('keeps an empty row, an empty text and an empty cell in their places', async () => {
    const strings = '<si/><si><t/></si><si><r><t/></r><r><t>Ada</t></r></si>'
    const sheet = '<row r="1"/><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"/><c r="C2" t="s"><v>1</v></c><c r="D2"><v>4</v></c></row><row r="3"/>'
    expect(await sheetText(bookOf(sheet, strings))).toBe('[Sheet One]\nAda,,,4')
  })
})

describe('a body of the longest length a template takes', () => {
  test('is searched for pictures once, and what is in it is found', async () => {
    const image = `![A picture](${PICTURE} "Title")`
    for (const piece of ['![', '[\r', '![a](b (', '![a][', '![a\n']) {
      const text = `${image}\n${filled(piece, DASHBOARD_BODY_MAX - image.length - 1)}`
      expect(await quickly(() => markdownImageAddresses(text))).toContain(PICTURE)
    }
    expect(markdownImageAddresses(`![one](${PICTURE}) ![two][far]\n\n[far]: https://pictures.example.com/b.png`)).toEqual([
      PICTURE,
      'https://pictures.example.com/b.png',
    ])
    expect(markdownImageAddresses('[link](https://a.example.com/b.png) ![open](https://a.example.com/c.png')).toEqual([])
  })

  test('is read once when its styles and comments never close, and to the end as a browser does', async () => {
    const image = `<img src="${PICTURE}">`
    for (const piece of ['<style>', '<style', '<style>/* ', '</style ']) {
      const html = `${image}${filled(piece, DASHBOARD_BODY_MAX - image.length)}`
      expect(await quickly(() => htmlImageAddresses(html))).toEqual([PICTURE])
      expect(await quickly(() => htmlFontAddresses(html))).toEqual([])
      expect(await quickly(() => htmlImagesMentioned(html))).toEqual([PICTURE])
    }
    const open = `<p>Hi</p><style>p{background:url(${PICTURE})}`
    expect(htmlImageAddresses(open)).toEqual([PICTURE])
    expect(htmlImagesSwapped(open, new Map([[PICTURE, null]]))).toBe('<p>Hi</p><style>p{background:none}')
  })

  test('is read once for sets of pictures, and each address of one is swapped or left out', async () => {
    const other = `${PICTURE}?2x`
    const set = `<style>p{background:image-set("${PICTURE}" 1x, '${other}' 2x)}</style>`
    expect(htmlImagesMentioned(set)).toEqual([PICTURE, other])
    const copies = new Map([[PICTURE, `${PICTURE}#copy`], [other, null]])
    expect(htmlImagesSwapped(set, copies)).toBe(`<style>p{background:image-set("${PICTURE}#copy" 1x, none 2x)}</style>`)
    const quoted = set.replaceAll(/["']/g, '&quot;').replace('<style>p{', '<p style="').replace('}</style>', '">')
    expect(htmlImagesMentioned(quoted)).toEqual([PICTURE, other])
    expect(htmlImagesSwapped(quoted, copies)).toBe(`<p style="background:image-set(&quot;${PICTURE}#copy&quot; 1x, none 2x)">`)
    for (const piece of ['image-set(', 'image-set("https://', ',"https://a', ',&quot;https://', '&quot', ' ']) {
      const html = `<style>p{background:image-set(${filled(piece, DASHBOARD_BODY_MAX - 40)}`
      expect(await quickly(() => htmlImagesMentioned(html))).toBeArray()
      expect(await quickly(() => htmlImagesSwapped(html, copies))).toBe(html)
    }
  })

  test('loses a picture that could not be copied without reading its blanks again and again', async () => {
    const gone = new Map([[PICTURE, null]])
    expect(htmlImagesSwapped(`<img width="9"  src = "${PICTURE}" alt="A">`, gone)).toBe('<img width="9" alt="A">')
    const html = `<img${filled(' ', DASHBOARD_BODY_MAX - 80)}x src="${PICTURE}">`
    expect(await quickly(() => htmlImagesSwapped(html, gone))).toEndWith('x>')
  })
})

describe('text the product writes over', () => {
  test('is read once for the marks of a design and for its last blanks', async () => {
    const marks = filled('CODEPH9Za', DASHBOARD_BODY_MAX)
    expect(await quickly(() => marks.replace(DASHBOARD_DESIGN_CODE_MARKER, ''))).toBe(marks)
    expect('CODEPH9Zfirst_nameZ9HPEDOC'.replace(DASHBOARD_DESIGN_CODE_MARKER, '{{$1}}')).toBe('{{first_name}}')
    const links = filled('<link rel="preload"', DASHBOARD_BODY_MAX)
    expect(await quickly(() => links.replace(DASHBOARD_DESIGN_PRELOADS, ''))).toBe(links)
    const blanks = `a${filled(' ', DASHBOARD_BODY_MAX)}b`
    expect(await quickly(() => blanks.replace(TRAILING_BLANKS, '$1'))).toBe(blanks)
    expect('a  b \t '.replace(TRAILING_BLANKS, '$1')).toBe('a  b')
  })

  test('is filled in once, however its variables are opened', async () => {
    const size = DASHBOARD_BODY_MAX
    const pieces = ['{{', '{{a', '{{ ', 'href="{{', "src='{{a", 'href="', 'href =', '{{a}', 'href="{{a}}', 'src=']
    for (const piece of pieces) {
      const text = filled(piece, size)
      for (const markup of [true, false]) {
        const shown = await quickly(() => filledSlots(text, { b: 'x' }, markup))
        expect(shown).toBe(text)
      }
    }
    for (const spaces of [`href${filled(' ', size)}=`, `{{${filled(' ', size)}a`, `href="{{${filled(' ', size)}`]) {
      expect(await quickly(() => filledSlots(spaces, { a: 'x' }, true))).toBe(spaces)
    }
    expect(filledSlots('<a href = "{{ a }}">{{a}}</a>', { a: 'https://a.example/?b=1&c={{a}}' }, true)).toBe(
      '<a href = "https://a.example/?b=1&amp;c=&#123;{a}}">https://a.example/?b=1&amp;c=&#123;{a}}</a>',
    )
  })

  test('looks for the files of an email in its HTML only while it holds no more than it may', async () => {
    const marks = '!"#%&('
    const ids = Array.from({ length: 12_000 }, (_, index) =>
      index.toString(marks.length).padStart(8, '0').replace(/\d/g, (digit) => marks[Number(digit)]!),
    )
    const html = filled('<img src="cid:!!!!!!!!">', DASHBOARD_BODY_MAX)
    const many = await quickly(() => lenientContentIds(html, ids))
    expect([many.html, many.ids.filter(Boolean)]).toEqual([html, []])
    const few = await quickly(() => lenientContentIds(html, ids.slice(0, DASHBOARD_ATTACHMENTS_MAX)))
    expect(few.ids.slice(0, 3)).toEqual(['--------', '---------1', '---------2'])
    expect(few.html).toStartWith('<img src="cid:--------">')
  })

  test('draws a design of long code lines and of emphasis nobody closes', async () => {
    const drawn = (kind: string, text: string, language = 'text', blocks = 1) =>
      compileDesign({
        body: Array.from({ length: blocks }, (_, at) => ({ id: `b${at}`, kind, text, language })),
      } as DashboardDesign)
    const size = DASHBOARD_DESIGN_TEXT_MAX
    const nested = ['**a ', '_a ', '___a', '_a', '***a', '_', '*'].map((piece) => filled(piece, size))
    const runs = ['_', '*'].map((mark) => `x${filled(mark, size - 1)}`)
    for (const text of [...nested, ...runs]) {
      const shown = await quickly(() => drawn('Markdown', text, 'text', 5))
      expect(shown.text.includes(text.slice(0, 40).trim()) || /^(.)\1+$/.test(text)).toBe(true)
    }
    for (const [language, text] of Object.entries({ css: '<a ', graphql: 'a', typescript: 'a' })) {
      const shown = await quickly(() => drawn('CodeBlock', filled(text, size), language, 5))
      expect(shown.html.length).toBeGreaterThan(5 * size)
    }
    const said = await drawn('Markdown', `${'A **bold** and an _italic_ word. '.repeat(300)}\n\n- **Name**: a_b_c`)
    expect(said.html.match(/<strong/g)).toHaveLength(301)
    expect(said.html).toContain('a_b_c')
    const coloured = await drawn('CodeBlock', 'const one = 1', 'typescript')
    expect(coloured.html.match(/<span/g)?.length).toBeGreaterThan(3)
  })

  test('hides the secrets of a table with tens of thousands of columns', async () => {
    const columns = 250_000
    const table = `${filled('token,', columns * 6)}\n${filled('1,', columns * 2)}`
    const shown = await quickly(() => textWithoutSecrets(table, DASHBOARD_ASK_FILE_TYPES.CSV))
    expect(shown.hidden).toBe(true)
    expect(shown.text).not.toContain('1,')
  })
})

describe('the links of an email whose clicks are counted here', () => {
  const counted = async (html: string): Promise<string> => {
    const ports = {
      ...dashboardPorts(),
      apiUrl: 'https://api.example.com',
      tracksHere: true,
      sign: async () => 's'.repeat(64),
    }
    const letter = {
      email: { id: 'em_1', workspaceId: 'ws_1', html },
    } as unknown as DashboardOutgoing
    const [given] = await quickly(() =>
      withOwnTracking(ports, [letter], { opens: true, clicks: true }),
    )
    return given!.email.html!
  }

  test('are found in time that grows with the HTML, however its tags are opened', async () => {
    const size = 5 * DASHBOARD_BODY_MAX
    const pieces = [
      '<',
      '<a',
      '<a ',
      '<a href="',
      "<a href='https://a.example",
      '<a href=https://a.example ',
      '<!--',
      '<!-- <a> -->',
      '</body',
      '</body ',
      '<a>',
      '</a>',
      '<a href="https://a.example">',
      '<a =',
      '<a "',
      '&#',
      '< ',
    ]
    for (const piece of pieces) {
      const html = filled(piece, size)
      expect(
        (await counted(html)).replace(
          /<img src="https:\/\/api\.example\.com\/v1\/opens\/[^>]+>/,
          '',
        ),
      ).toBe(html)
    }
    const wide = `<a ${filled('x="1" ', size)}href="https://a.example">There</a>`
    expect((await counted(wide)).startsWith(wide)).toBe(true)
    const spaced = `<p>Hi</p></body${filled(' ', size)}>`
    expect((await counted(spaced)).startsWith(spaced)).toBe(true)
  })

  test('grow an email made of nothing but links by half a million characters at most', async () => {
    const html = filled('<a href="https://a.co">x</a>', 28 * 7_000)
    const shown = await counted(html)
    expect(shown.length - html.length).toBeLessThan(DASHBOARD_TRACKED_ADDED_MAX + 1_000)
    expect(shown.match(/\/v1\/links\//g)!.length).toBeGreaterThan(3_000)
    expect(shown).toContain('<a href="https://a.co">x</a><img src=')
  })
})

describe('the text written from the HTML of an email', () => {
  test('takes time that grows with the HTML, however its links are opened', async () => {
    const size = 2 * DASHBOARD_BODY_MAX
    const pieces = [
      '<',
      '<a',
      '<a ',
      '<a href="',
      '<a href=https://a.example ',
      '<!--',
      '</a>',
      '<a>',
      '<a href="https://a.example">',
      '<a href="https://a.example">x</a>',
      '&#',
      '&amp;',
      '<p>',
      '</p>',
      '\n',
      ' ',
    ]
    for (const piece of pieces) {
      const text = await quickly(() => letterTextOf(filled(piece, size)))
      expect(text.length).toBeLessThanOrEqual(size)
    }
    const shown = await quickly(() =>
      letterTextOf(`<p>Hi</p>${filled('<a href="https://a.example/x">There</a>', size)}`),
    )
    expect(shown.startsWith('Hi')).toBe(true)
    expect(shown).toContain('There [https://a.example/x]')
  })
})

describe('an answer in XML from a service a server sends through', () => {
  test('is read in time that grows with its length, however it is broken', async () => {
    for (const piece of ['<', '<a', '<a>', '</a>', '<a/>', '<a ', '<!--', '&', '&#', '&#x1', '&amp', '&amp;', '<a>&lt;', ' ', '>']) {
      const read = await quickly(() => awsXmlOf(filled(piece, MEGABYTE)))
      expect(read.name).toBe('')
      await quickly(() => awsXmlOf(`<Answer>${filled(piece, MEGABYTE)}</Answer>`))
      await quickly(() => awsXmlOf(`<Answer ${filled(piece, MEGABYTE)}`))
    }
  })

  test('is not opened up by what it declares, and keeps its order when a tag is never closed', () => {
    const bomb = '<!DOCTYPE a [<!ENTITY b "bbbb"><!ENTITY c "&b;&b;&b;">]><Answer><Name>&c;</Name></Answer>'
    expect(awsXmlText(awsXmlOf(bomb), 'Answer', 'Name')).toBe('&c;')
    const open = awsXmlOf('<Answer><Name>one<Other>two</Other></Answer><Later>three</Later>')
    expect(awsXmlText(open, 'Answer', 'Name', 'Other')).toBe('two')
    expect(awsXmlAt(open, 'Later')).toBeNull()
  })
})

describe('a cell of a table that is saved as a file', () => {
  test('starts no formula, whichever sign the reader of the file splits its lines at', () => {
    const cells: [string, string][] = [
      ['=1+1', "'=1+1"],
      ['+49 30 1234', "'+49 30 1234"],
      ['Ada;=1+1', "Ada;'=1+1"],
      ['Ada;;@SUM(A1)', "Ada;;'@SUM(A1)"],
      ['Ada\n=1+1', `"Ada\n'=1+1"`],
      ['Ada\r\n-1', `"Ada\r\n'-1"`],
      ['Ada\t\t=1', "Ada\t'\t'=1"],
      ['=1;=2', "'=1;'=2"],
      ['Ada; Grace = 2', 'Ada; Grace = 2'],
      ['a-b=c@example.com', 'a-b=c@example.com'],
    ]
    const code = [
      "import { csvCell } from '#ui/lib/csv'",
      `console.log(JSON.stringify(${JSON.stringify(cells.map(([given]) => given))}.map(csvCell)))`,
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], { cwd: BLOCKS })
    expect(run.stderr.toString()).toBe('')
    expect(JSON.parse(run.stdout.toString())).toEqual(cells.map(([, written]) => written))
  })
})

describe('an email that reaches an inbox', () => {
  test('is turned into text in time that grows with its length', async () => {
    for (const piece of [
      '<',
      '<a ',
      '<style>',
      '</style',
      '<style></style ',
      '<!--',
      '<!',
      '&#1',
      '&amp',
      '<blockquote',
      '<td>',
    ]) {
      const html = filled(piece, MEGABYTE)
      await quickly(() => textOfHtml(html))
      await quickly(() => snippetOf(null, html))
      await quickly(() => htmlBeforeQuote(html))
    }
    for (const piece of ['\n', ' \n', '>\n', ' > > ', 'a:\n', '\u200B ', ' ']) {
      const text = filled(piece, MEGABYTE)
      await quickly(() => snippetOf(text, null))
      await quickly(() => excerptOf(text, null))
      await quickly(() => textBeforeQuote(text))
      await quickly(() => textBeforeQuote(`Hi\n> a\n${text}`))
    }
  })

  test('has its headers and its subject read once', async () => {
    for (const piece of [
      '(',
      '"',
      '\\"',
      '<',
      ',',
      'a@example.com,',
      ':',
      '=?',
      '=?utf-8?q?',
      '=?utf-8?q?a?= ',
      '?= ',
    ]) {
      const header = filled(piece, MEGABYTE)
      await quickly(() => peopleIn(header))
      await quickly(() => headersIn(`To: ${header}\r\nReferences: ${header}`))
    }
    for (const piece of ['+', '@', 'a+', '+@', '<', '<a+', ' ']) {
      const address = `${filled(piece, MEGABYTE)}@example.com`
      await quickly(() => untaggedAddressOf(address))
      await quickly(() => isAddressOf('support@example.com', `Ada <${address}>`))
    }
    await quickly(() => headersIn(filled('a\r\n b', MEGABYTE)))
    await quickly(() => headersIn(`References: ${filled('<a', MEGABYTE)}`))
    for (const piece of ['re', 're: ', 're[1', ' ', 'r e']) {
      await quickly(() => topicOf('inb_1', filled(piece, MEGABYTE)))
    }
  })

  test('is forwarded, and built as a message, in time that grows with its length', async () => {
    const link = {
      from: 'Ada <ada@example.com>',
      to: ['support@example.com'],
      cc: [],
      subject: 'Hello',
      createdAt: 0,
    } as unknown as DashboardInboxEmailRow
    for (const piece of [
      '<title>',
      '<title',
      '<title>a</title',
      '<!doctype',
      '<html ',
      '</body',
      '=',
      ' ',
      '\t ',
      '\n',
      'é',
      '.',
    ]) {
      const body = filled(piece, MEGABYTE)
      const parts = await quickly(() => forwardedBody(link, { html: null, text: 'See below' }, { html: body, text: body }, true))
      const email = {
        id: 'em_1',
        from: 'Support <support@example.com>',
        to: ['ada@example.com'],
        cc: [],
        bcc: [],
        replyTo: null,
        subject: filled(piece, 500),
        headers: { 'X-Note': filled(piece, 1_000) },
        scheduledAt: null,
        createdAt: 0,
        ...parts,
      }
      const files = [{ filename: filled(piece, 255), content: 'aGk=', contentType: filled(piece, 255) }]
      const letter = { email, files, headers: {} } as unknown as DashboardOutgoing
      const built = await quickly(() => rawLetterOf(letter))
      expect(built === null).toBe(piece === 'é')
    }
  })

  test('is made harmless for a forward in time that grows with its length', async () => {
    for (const piece of [
      '<p style="position:',
      '<p style="margin',
      '<p style="margin:-',
      '<p style="a:b;">',
      '<p style="a:b;&#58;',
      '<style>',
      '</style>',
      '<!--',
      '<b>',
      '<form>',
      '<svg>',
      '<plaintext>',
      '<img ',
      '<img "',
      "<img '",
      `<img '"`,
      `<img "'"'`,
      '<img src="cid:a" ',
      '<img src="cid:a">',
      '<img src="cid:a" alt=">',
      '""',
      `'"`,
      'cid:',
      '>',
    ]) {
      await quickly(() => harmlessHtml(filled(piece, MEGABYTE), false))
      await quickly(() => harmlessHtml(`<img ${filled(piece, MEGABYTE)}`, false))
      await quickly(() => harmlessHtml(`<p style="${filled(piece.replaceAll('"', '') || ';', MEGABYTE)}">Hi</p>`, true))
    }
  })

  test('is searched for the words and the secrets of a thread once', async () => {
    for (const piece of ['"', '-"', 'from:', '-', 'a:"', 'ab', 'token: ', 'token :', "'a", ' ', '\t=']) {
      await quickly(() => {
        try {
          return searchOf(filled(piece, 100_000))
        } catch {
          return null
        }
      })
      const text = filled(piece, 100_000)
      await quickly(() => textWithoutSecrets(text, DASHBOARD_ASK_FILE_TYPES.PLAIN))
      await quickly(() => objectIn(text))
      await quickly(() => objectIn(filled(`{${piece}`, 100_000)))
    }
  })

  test('is told apart from what it quotes once, and an instruction is searched for addresses once', async () => {
    for (const piece of ['> ', '>', '\n> a', 'On a, b wrote:\n', '<blockquote>', '-----Original Message-----\n', ' \n', 'a@', 'a@b.', '@', 'a.a@b']) {
      const text = filled(piece, 200_000)
      await quickly(() => writtenIn(text, null))
      await quickly(() => writtenIn(null, text))
      await quickly(() => [...text.matchAll(DASHBOARD_AGENT_ADDRESSES)].length)
    }
  })
})

describe('a call in the Resend dialect', () => {
  test('has its recipients, its words and its times read once', async () => {
    for (const piece of ['a', ' ', 'a ', '<', '>', 'a@', '@', '<a@', '"', 'a@b.c>', ' <a@b.cc', '\t<', '\\"', ' @ ']) {
      await quickly(() => resendPeopleOf(filled(piece, 200_000)))
      await quickly(() => plainSearchOf(filled(piece, 100_000)))
    }
    const blocked = Array.from({ length: 200 }, (_, at) => `@${at}.${'example.'.repeat(20)}com`)
    for (const piece of ['a.', 'a-', '-', '@a.', 'fwd-', '0'.repeat(32), 'example.com']) {
      const text = `@${filled(piece, MEGABYTE)}`
      await quickly(() => DASHBOARD_BLOCKED_DOMAIN.test(text))
      await quickly(() => DASHBOARD_BLOCKED_DOMAIN.test(`${text}!`))
      await quickly(() => DASHBOARD_FORWARD_ADDRESS.test(text))
      await quickly(() => blockedEntryOf(blocked, text))
    }
    for (const piece of ['1', '2026-12-10T', '2026-12-10T10:00:00.1', '-']) {
      await quickly(() => DASHBOARD_RESEND_TIMESTAMP.test(filled(piece, MEGABYTE)))
    }
  })
})

describe('what a mail server wrote on a mail, and the name of a sender', () => {
  const RECEIVER = 'mx.example.net'

  test('is read for its checks once, whatever is left open in it', async () => {
    for (const piece of ['a', ' ', ';', '(', '"', '\\', '(\\', 'spf ', 'spf=', 'spf/1 ', 'dkim=(', 'spf=pass;', 'dkim=fail "a;']) {
      await quickly(() => mailVerdictsIn(filled(piece, MEGABYTE), RECEIVER))
      const read = await quickly(() => mailVerdictsIn(`${RECEIVER}; dmarc=fail; ${filled(piece, MEGABYTE)}`, RECEIVER))
      expect(read?.dmarc).toBe('fail')
    }
  })

  test('is parted from the address once', async () => {
    for (const piece of [' ', '<', '>', '"', '\\', '\\"', 'a ', '<a> ']) {
      const name = filled(piece, MEGABYTE)
      expect((await quickly(() => letterAddressOf(`${name}<ada@example.com>`))).email).toBe('ada@example.com')
      expect((await quickly(() => letterAddressOf(`"${name}" <ada@example.com>`))).email).toBe('ada@example.com')
      await quickly(() => letterAddressOf(`a${name}b`))
    }
  })
})

describe('the headers of a mail that came over SMTP', () => {
  test('are held against what Cloudflare takes in time that grows with their length', async () => {
    const names = ['Auto-Submitted', 'OTP-Token', 'Expires', 'List-Unsubscribe', 'List-Unsubscribe-Post', 'Precedence', 'References']
    for (const piece of [' ', ';', '; ', ';\t', 'auto-notified;', '; owner-email', '; origin="https://', ';origin="https://a', '1 Jan 2027 ', '<', '<https://']) {
      for (const name of names) await quickly(() => cloudflareEmailHeadersTaken({ [name]: `auto-notified${filled(piece, MEGABYTE)}` }))
    }
  })
})

describe('an error that carries what a stranger wrote', () => {
  test('is written to the log in time that grows with its length', async () => {
    const said = spyOn(console, 'error').mockImplementation(() => {})
    try {
      for (const piece of ['a', ' ', 'a@', '@', 'a@b ', '<', '\n    at ', '("', ' a@']) {
        const cause = new Error(filled(piece, MEGABYTE))
        await quickly(() => createLog('test').error('failed', { cause }))
        const [, , shown] = said.mock.calls.at(-1) as [string, string, any]
        expect(shown.cause.message.length).toBeLessThanOrEqual(300)
        expect(shown.cause.message).not.toContain('@')
      }
    } finally {
      said.mockRestore()
    }
  })
})
