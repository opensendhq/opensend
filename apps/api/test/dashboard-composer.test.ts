import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { searchOf } from '#api/lib/dashboard/thread-search'

const PRODUCT_CODE = join(import.meta.dir, '../../../packages/app')
const { htmlOfText, htmlWritten, mailLinkOf, textWritten } = await import(join(PRODUCT_CODE, 'lib/mail-writing'))
const { mailExtensions } = await import(join(PRODUCT_CODE, 'lib/mail-editor'))
const { getSchema } = await import(Bun.resolveSync('@tiptap/core', PRODUCT_CODE))
const { recipientsIn } = await import(join(PRODUCT_CODE, 'lib/dashboard-recipients'))
const letters = await import(join(PRODUCT_CODE, 'lib/dashboard-letters'))
const threads = await import(join(PRODUCT_CODE, 'lib/dashboard-threads'))
const { emailToAnswer, threadEmailsShown } = await import(join(PRODUCT_CODE, 'lib/dashboard-thread-emails'))
const { threadBulkActions, threadMoveOptions } = await import(join(PRODUCT_CODE, 'lib/dashboard-thread-bulk'))
const { draftsBulkActions } = await import(join(PRODUCT_CODE, 'lib/dashboard-draft-rows'))
const { barParts } = await import(join(PRODUCT_CODE, '../ui/lib/bulk-action-bar'))
const { threadPace } = await import(join(PRODUCT_CODE, 'lib/dashboard-live'))
const { searchWithTerm, termSpotIn, threadSearchNeed, threadTermOf } = await import(join(PRODUCT_CODE, 'lib/dashboard-thread-search'))

const words = (text: string, href?: string) => ({
  type: 'text',
  text,
  ...(href ? { marks: [{ type: 'link', attrs: { href } }] } : {}),
})
const paragraph = (...content: unknown[]) => ({ type: 'paragraph', content })
const page = (...content: unknown[]) => ({ type: 'doc', content })
const problemOf = (...asked: unknown[]) => letters.letterProblem(...asked)?.message ?? null

describe('what a person writes', () => {
  test('is HTML with its line ends and its signs kept', () => {
    expect(htmlOfText('Hi Ada,\r\n\r\n1 < 2 & "so"\nnext\n\n\n\nBye')).toBe(
      '<p>Hi Ada,</p><p>1 &lt; 2 &amp; &quot;so&quot;<br>next</p><p>Bye</p>',
    )
    expect(htmlOfText(' \n ')).toBe('')
    expect(htmlWritten('<p></p>')).toBe('')
    expect(htmlWritten('<p>a</p><p></p><p>b</p>')).toBe('<p>a</p><p><br></p><p>b</p>')
  })

  test('has a plain text beside it that says the same', () => {
    const text = textWritten(
      page(
        paragraph(words('Hello '), words('our site', 'https://acme.test/prices'), words('.')),
        paragraph(words('https://acme.test', 'https://acme.test/'), { type: 'hardBreak' }, words('ada@example.com', 'mailto:ada@example.com')),
        {
          type: 'orderedList',
          attrs: { start: 3 },
          content: [
            { type: 'listItem', content: [paragraph(words('one')), { type: 'bulletList', content: [{ type: 'listItem', content: [paragraph(words('inner'))] }] }] },
            { type: 'listItem', content: [paragraph(words('two'))] },
          ],
        },
        { type: 'blockquote', content: [paragraph(words('said')), paragraph(words('before'))] },
        { type: 'horizontalRule' },
        paragraph(),
        paragraph(words('Bye')),
      ),
    )
    expect(text).toBe(
      [
        'Hello our site (https://acme.test/prices).',
        'https://acme.test\nada@example.com',
        '3. one\n   - inner\n4. two',
        '> said\n>\n> before',
        '---',
        'Bye',
      ].join('\n\n'),
    )
    expect(textWritten(page())).toBe('')
  })

  test('keeps of a link its address alone, and of code its text', () => {
    const { marks, nodes } = getSchema(mailExtensions({ placeholder: '', sourceOf: () => null }))
    expect(Object.keys(marks.link.spec.attrs)).toEqual(['href'])
    expect(Object.keys(nodes.codeBlock.spec.attrs ?? {})).toEqual([])
    expect(Object.keys(nodes.picture.spec.attrs)).toEqual(['src', 'alt'])
  })

  test('loses the pictures that are gone and nothing around them', () => {
    const { picturesIn, withoutPictures } = letters
    const html =
      '<p>a <img alt="1 > 0" src="cid:picture-1" style="x"> b<img src="cid:picture-2">c</p><p>src="cid:</p>'
    expect(picturesIn(html)).toContain('picture-1')
    expect(withoutPictures(html, ['picture-1'])).toBe(
      '<p>a  b<img src="cid:picture-2">c</p><p>src="cid:</p>',
    )
    expect(withoutPictures(html, ['picture-2'])).toBe(
      '<p>a <img alt="1 > 0" src="cid:picture-1" style="x"> bc</p><p>src="cid:</p>',
    )
    for (const odd of ['', '<img', '<img alt="', '<img src="cid:picture-1"', '<p>1 > 0</p>']) {
      expect(withoutPictures(odd, ['picture-1'])).toBe(odd)
    }
  })

  test('links to a page, an address or a number, and to nothing that runs', () => {
    expect(mailLinkOf(' acme.test/prices ')).toBe('https://acme.test/prices')
    expect(mailLinkOf('http://acme.test')).toBe('http://acme.test/')
    expect(mailLinkOf('ada@example.com')).toBe('mailto:ada@example.com')
    expect(mailLinkOf('tel:+4712345678')).toBe('tel:+4712345678')
    for (const odd of ['', '  ', 'javascript:alert(1)', 'data:text/html,x', 'file:///etc', 'https://']) {
      expect(mailLinkOf(odd)).toBeNull()
    }
  })
})

describe('who an email goes to', () => {
  test('is read out of whatever a person pastes', () => {
    expect(recipientsIn('Ada <Ada@Example.com>, "Hopper, Grace" <grace@example.com>; linus@example.org')).toEqual({
      values: ['ada@example.com', 'grace@example.com', 'linus@example.org'],
      rest: '',
    })
    expect(recipientsIn('ada@example.com grace@example.com\nada@example.com')).toEqual({
      values: ['ada@example.com', 'grace@example.com'],
      rest: '',
    })
    expect(recipientsIn('ada@example.com, gra')).toEqual({ values: ['ada@example.com'], rest: 'gra' })
    expect(recipientsIn('nobody, at all')).toEqual({ values: [], rest: 'nobody, at all' })
    expect(recipientsIn('ada@example.co/')).toEqual({ values: [], rest: 'ada@example.co/' })
  })

  const email = (over = {}) => ({
    id: 'in_1',
    direction: 'inbound',
    from: 'Ada <ada@example.com>',
    replyTo: [],
    to: ['support@acme.test', 'grace@example.com'],
    cc: ['Linus <linus@example.org>', 'ada@example.com'],
    attachments: [],
    ...over,
  })

  test('is the writer for a reply, everyone else for a reply to all, and nobody twice', () => {
    const one = letters.startOfReply(email(), 'Refund', 'support@acme.test', false)
    expect([one.kind, one.emailId, one.letter.to, one.letter.cc, one.letter.subject]).toEqual([
      'reply', 'in_1', ['ada@example.com'], [], 'Re: Refund',
    ])
    const all = letters.startOfReply(email(), 'Re: Refund', 'support@acme.test', true).letter
    expect([all.to, all.cc, all.subject]).toEqual([
      ['ada@example.com'], ['grace@example.com', 'linus@example.org'], 'Re: Refund',
    ])
    expect(letters.answersMany(email(), 'support@acme.test')).toBe(true)
    expect(letters.answersMany(email({ to: ['support@acme.test'], cc: [] }), 'support@acme.test')).toBe(false)
    expect(letters.startOfForward(email(), 'Refund').letter).toMatchObject({ to: [], subject: 'Fwd: Refund', withFiles: true })
  })

  test('that forwards takes the files along when they are all here and an email can carry them', () => {
    const kept = (filename: string, size: number | null = 10) => ({ filename, size, downloadUrl: 'https://acme.test/file' })
    const lost = { filename: 'plan.pdf', size: 10, downloadUrl: null }
    const along = (...attachments: unknown[]) => letters.startOfForward(email({ attachments }), 'x').letter.withFiles
    expect(along(kept('a.txt'), kept('b.txt', null))).toBe(true)
    expect(along(kept('a.txt'), lost)).toBe(false)
    expect(along(kept('a.txt', 6_000_000), kept('b.txt', 6_000_000))).toBe(false)
    expect(letters.forwardProblem([kept('a.txt'), lost])).toBe('plan.pdf is not kept here, so its files stay behind.')
    expect(letters.forwardProblem([kept('a.txt', 11_000_000)])).toBe('The files of an email take 10 MB at most.')
    expect(letters.forwardProblem([])).toBeNull()
    const { letter } = letters.startOfForward(email(), 'x')
    expect(letters.sameLetter(letter, { ...letter, withFiles: false })).toBe(false)
    expect(letters.letterFields({ ...letter, withFiles: false })).toMatchObject({ withFiles: false })
    expect(letters.letterOf({ ...letter, html: null, text: null, withFiles: null }).withFiles).toBe(true)
  })

  test('gains whoever is missing for a reply to all, and loses nobody', () => {
    const letter = { ...letters.startOfForward(email(), 'x').letter, to: ['ada@example.com'], cc: ['linus@example.org'], bcc: ['boss@example.com'] }
    const people = { to: ['ada@example.com', 'grace@example.com'], cc: ['linus@example.org', 'boss@example.com', 'mary@example.com'] }
    expect(letters.joinedLetter(letter, people)).toEqual({
      ...letter,
      to: ['ada@example.com', 'grace@example.com'],
      cc: ['linus@example.org', 'mary@example.com'],
    })
  })

  test('says who it goes to: one person by name, and how many more', () => {
    const letter = letters.startOfForward(email(), 'x').letter
    const said = (people: object) => letters.goesToLine({ ...letter, ...people })
    expect(said({ to: ['ada@example.com'] })).toBe('It goes to ada@example.com.')
    expect(said({ to: ['ada@example.com'], cc: ['grace@example.com'], bcc: ['linus@example.org'] })).toBe('It goes to ada@example.com and 2 more.')
    expect(said({ to: ['ada@example.com'], cc: ['ada@example.com'] })).toBe('It goes to ada@example.com.')
  })

  test('is said beside the part of the letter that is wrong', () => {
    const letter = { ...letters.startOfForward(email(), 'x').letter, to: ['ada@example.com'], text: 'Hi' }
    const none = { to: '', cc: '', bcc: '' }
    const partOf = (change: object, typed = none) => letters.letterProblem({ ...letter, ...change }, typed, 'new')?.part
    expect(partOf({}, { ...none, cc: 'nobody' })).toBe('cc')
    expect(partOf({ to: [] })).toBe('to')
    expect(partOf({ subject: '' })).toBe('subject')
    expect(partOf({ text: '' })).toBe('text')
    expect(partOf({})).toBeUndefined()
  })

  test('takes what is still typed along, and says what is no address', () => {
    const blank = { to: [], cc: [], bcc: [], subject: '', html: '', text: '', withFiles: true }
    const typed = { to: 'ada@example.com', cc: 'Ada@example.com, grace@example.com', bcc: ' nobody ' }
    expect(letters.lettersTyped(blank, typed)).toMatchObject({ to: ['ada@example.com'], cc: ['grace@example.com'], bcc: [] })
    const left = letters.stillTyped(typed)
    expect(left).toEqual({ to: '', cc: '', bcc: 'nobody' })
    const letter = { ...blank, to: ['ada@example.com'], subject: 'Hello', text: 'Hi', html: '<p>Hi</p>' }
    const none = { to: '', cc: '', bcc: '' }
    expect(problemOf(letter, left, 'new')).toBe('nobody is not an email address.')
    expect(problemOf(letter, none, 'new')).toBeNull()
    expect(problemOf({ ...letter, to: [] }, none, 'new')).toBe('Add who it goes to.')
    expect(problemOf({ ...letter, subject: ' ' }, none, 'new')).toBe('Add a subject.')
    expect(problemOf({ ...letter, subject: ' ' }, none, 'reply')).toBeNull()
    expect(problemOf({ ...letter, text: '', html: '<p><br></p>' }, none, 'reply')).toBe('Write something first.')
    expect(problemOf({ ...letter, text: '', html: '' }, none, 'forward')).toBeNull()
    expect(problemOf({ ...letter, text: '', html: '<p><img src="cid:picture-1"></p>' }, none, 'reply')).toBeNull()
    const many = Array.from({ length: 51 }, (_, index) => `p${index}@example.com`)
    expect(problemOf({ ...letter, to: many }, none, 'new')).toContain('50')
    expect(letters.isBlankLetter(blank)).toBe(true)
    expect(letters.isBlankLetter({ ...blank, bcc: ['ada@example.com'] })).toBe(false)
  })

  test('holds the files to what an email takes', () => {
    expect(letters.filesProblem(10, 10_485_760)).toBeNull()
    expect(letters.filesProblem(11, 1)).toContain('10')
    expect(letters.filesProblem(1, 10_485_761)).toContain('MB')
    expect(letters.isOwnPicture('picture-1')).toBe(true)
    expect(letters.isOwnPicture('hall')).toBe(false)
    expect(letters.isShownIn('hall', '<img src="cid:hall">')).toBe(true)
    expect(letters.isShownIn(null, '<img src="cid:hall">')).toBe(false)
  })
})

describe('a list of threads', () => {
  const thread = (over = {}) => ({ id: 'thr_1', subject: 'Refund', folder: 'inbox', read: false, labels: [], assignee: null, ...over })

  test('offers what can be done with all that is selected', () => {
    expect(threads.threadActsFor([thread()])).toEqual(['read', 'archive', 'spam', 'trash', 'delete'])
    expect(threads.threadActsFor([thread({ read: true, folder: 'archive' })])).toEqual(['unread', 'inbox', 'spam', 'trash', 'delete'])
    expect(threads.threadActsFor([thread({ folder: 'spam' })])).toEqual(['read', 'not-spam', 'trash', 'delete'])
    expect(threads.threadActsFor([thread({ folder: 'trash' })])).toEqual(['read', 'inbox', 'delete'])
    expect(threads.threadActsFor([thread({ folder: 'trash' }), thread({ folder: 'inbox', read: true })])).toEqual(['read', 'archive', 'spam', 'trash', 'delete'])
  })

  test('puts back what a change took', () => {
    const before = thread({ folder: 'archive', labels: [{ id: 'lbl_1' }], assignee: { id: 'mem_1' } })
    expect(threads.threadRestored(before, { folder: 'trash' })).toEqual({ folder: 'archive' })
    expect(threads.threadRestored(thread({ folder: 'sent' }), { folder: 'trash' })).toEqual({ folder: 'inbox' })
    expect(threads.threadRestored(before, { read: true })).toEqual({ read: false })
    expect(threads.threadRestored(before, { addLabels: ['lbl_2'] })).toEqual({ labels: ['lbl_1'] })
    expect(threads.threadRestored(before, { assignee: null })).toEqual({ assignee: 'mem_1' })
  })

  test('moves to a folder, or puts a label on and archives', () => {
    const labels = [
      { id: 'lbl_2', name: 'Sales', color: '#2563eb' },
      { id: 'lbl_1', name: 'Billing', color: '#dc2626' },
    ]
    const edits: unknown[] = []
    const optionsOf = (...picked: unknown[]) =>
      threadMoveOptions({ threads: picked, labels, onEdit: (edit: unknown) => edits.push(edit) })
    const options = optionsOf(thread())
    expect(options.map(({ id }: any) => id)).toEqual(['inbox', 'archive', 'spam', 'trash', 'lbl_1', 'lbl_2'])
    expect(options.map(({ disabled }: any) => disabled)).toEqual([true, false, false, false, false, false])
    expect(options.flatMap(({ id, heading }: any) => (heading ? [id] : []))).toEqual(['lbl_1'])
    options[4].onSelect()
    options[1].onSelect()
    expect(edits).toEqual([{ folder: 'archive', addLabels: ['lbl_1'] }, { folder: 'archive' }])
    const filed = thread({ folder: 'archive', labels: [{ id: 'lbl_1' }] })
    expect(optionsOf(filed)[4].disabled).toBe(true)
    expect(optionsOf(filed, thread())[4].disabled).toBe(false)
    expect(threads.threadRestored(thread(), { folder: 'archive', addLabels: ['lbl_1'] })).toEqual({ folder: 'inbox', labels: [] })
    expect(threads.threadChangeTitle({ folder: 'archive', addLabels: ['lbl_1'] })).not.toBe(threads.threadChangeTitle({ folder: 'archive' }))
  })

  test('shows the key of each act and menu, and draws a menu that a key opened in the bar itself', () => {
    const barOf = (menu: string | null) =>
      threadBulkActions({
        threads: [thread()],
        labels: [],
        members: [],
        viewer: '',
        picker: { menu, setMenu: () => {}, pick: () => true, goBack: () => {} },
        onAct: () => {},
        onEdit: () => {},
        onNewLabel: () => {},
      })
    expect(barOf(null).map(({ id, keys }: any) => [id, keys])).toEqual([
      ['read', 'u'],
      ['archive', 'e'],
      ['spam', '!'],
      ['label', 'l'],
      ['move', 'v'],
      ['assign', 'a'],
      ['trash', 'backspace'],
    ])
    const idsOf = (actions: any[]) => actions.map(({ id }) => id)
    const closed = barParts(barOf(null), 3)
    expect([idsOf(closed.inline), idsOf(closed.overflow)]).toEqual([['read', 'archive', 'spam'], ['label', 'move', 'assign', 'trash']])
    const open = barParts(barOf('move'), 3)
    expect([idsOf(open.inline), idsOf(open.overflow)]).toEqual([['read', 'archive', 'spam', 'move'], ['label', 'assign', 'trash']])
  })

  test('asks once before several drafts are discarded', () => {
    const [one] = draftsBulkActions(1, async () => {})
    const [many] = draftsBulkActions(3, async () => {})
    expect([one.kind, many.kind, many.keepSelection]).toEqual(['destructive', 'destructive', true])
    expect(many.confirm.title).toContain('3')
    expect(one.confirm.title).not.toContain('1')
  })

  test('says which folders a search reads, as the API reads them', () => {
    expect(threads.foldersShown('', false)).toEqual(['inbox'])
    expect(threads.foldersShown('is:unread', false)).toEqual(['inbox'])
    expect(threads.foldersShown('lamp', false)).toEqual(['inbox', 'archive', 'sent'])
    expect(threads.foldersShown('', true)).toEqual(['inbox', 'archive', 'sent'])
    expect(threads.foldersShown('lamp in:spam in:"trash" in:spam', true)).toEqual(['spam', 'trash'])
  })

  test('names people without their addresses, and trusts no trail it did not leave', () => {
    expect(threads.personNameOf('"Ada" <ada@example.com>')).toBe('Ada')
    expect(threads.personNameOf('<ada@example.com>')).toBe('ada@example.com')
    expect(threads.threadPath('thr_1', { emailId: 'in_1' })).toBe('/inboxes/threads/thr_1?email=in_1')
    expect(threads.threadTrailOf({ ids: ['thr_1', 2], list: '/inboxes/inb_1' })).toEqual({ ids: ['thr_1'], list: '/inboxes/inb_1' })
    for (const odd of [null, 'x', {}, { ids: ['a'], list: 'https://evil.test' }, { ids: 'a', list: '/' }]) {
      expect(threads.threadTrailOf(odd)).toBeNull()
    }
  })

  test('asks sooner while an email is on its way', () => {
    const moving = threadPace([{ direction: 'outbound', status: 'queued' }])
    expect(moving).toBeLessThan(threadPace([{ direction: 'outbound', status: 'delivered' }]))
    expect(threadPace(undefined)).toBe(threadPace([]))
  })
})

const HALF_TERM = /(?:from|to|cc|bcc|label|has|is|in|after|before):(?=[\s"]|$)/i

const refusedByApi = (query: string): boolean => {
  try {
    searchOf(query)
    return false
  } catch {
    return true
  }
}

describe('the emails of a long thread', () => {
  const card = (id: number, direction = 'inbound') => ({ id, direction })
  const pages = Array.from({ length: 3 }, (_page, at) =>
    Array.from({ length: at === 2 ? 30 : 50 }, (_email, index) => card(at * 50 + index)),
  )
  const ids = (emails: { id: number }[]) => [emails.length, emails[0]?.id, emails.at(-1)?.id]

  test('show the newest ones, and only a run with no gap in it', () => {
    const last = threadEmailsShown(pages.slice(2), 2, 10)
    expect([ids(last.emails), last.earlier]).toEqual([[10, 120, 129], 120])
    const waits = threadEmailsShown([undefined, pages[2]], 1, 60)
    expect([ids(waits.emails), waits.earlier]).toEqual([[30, 100, 129], 100])
    const gap = threadEmailsShown([pages[0], undefined, pages[2]], 0, 110)
    expect([ids(gap.emails), gap.earlier]).toEqual([[30, 100, 129], 100])
    const all = threadEmailsShown(pages, 0, 130)
    expect([ids(all.emails), all.earlier]).toEqual([[130, 0, 129], 0])
  })

  test('stay while the page of a new email is on its way', () => {
    const { emails, earlier } = threadEmailsShown([pages[0], undefined], 0, 11)
    expect([ids(emails), earlier]).toEqual([[11, 39, 49], 39])
    expect(threadEmailsShown([undefined], 0, 10)).toEqual({ emails: [], earlier: 0 })
    expect(threadEmailsShown([[]], 0, 0)).toEqual({ emails: [], earlier: 0 })
  })

  test('are answered at the newest one that arrived', () => {
    const emails = [card(1), card(2), card(3, 'outbound'), card(4, 'outbound')]
    expect(emailToAnswer(emails).id).toBe(2)
    expect(emailToAnswer(emails.slice(2)).id).toBe(4)
    expect(emailToAnswer([])).toBeUndefined()
  })
})

describe('a search over the threads', () => {
  test('is asked only once it is whole, by the rules the API has', () => {
    const cases: [string, string | null][] = [
      ['', null],
      ['invoice', null],
      ['invoice from:', 'person'],
      ['bcc: ada', 'person'],
      ['label:', 'label'],
      ['after:', 'day'],
      ['after:2026-1', 'day'],
      ['after:2026-02-30', 'day'],
      ['AFTER:2026-12-01', null],
      ['before:"2026-12-31"', null],
      ['before:today', 'day'],
      ['is:unr', 'status'],
      ['is:Unread', null],
      ['has:att', 'file'],
      ['has:files', null],
      ['in:arch', 'folder'],
      ['in:archive in:trash', null],
      ['-is:unr', null],
      ['"is:unr"', null],
      ['http://is:x', null],
      ['from:grace is:', 'status'],
      ['-from:', null],
      ['"from:"', null],
      ['see from:', 'person'],
      ['re:', null],
      [Array.from({ length: 32 }, (_, at) => `w${at}`).join(' '), null],
      [Array.from({ length: 33 }, (_, at) => `w${at}`).join(' '), 'words'],
    ]
    for (const [query, need] of cases) {
      expect([query, threadSearchNeed(query)]).toEqual([query, need])
      expect([query, refusedByApi(query)]).toEqual([query, need !== null && !HALF_TERM.test(query)])
    }
    const pieces = ['is:', 'in:', 'has:', 'after:', 'read', 'trash', 'file', '2026-12-01', '-', '"', ' ', 'Ada', 'x:', '2026-13-01', 'FROM:']
    let seed = 7
    const next = () => (seed = (seed * 48271) % 2147483647)
    for (let round = 0; round < 4_000; round += 1) {
      const query = Array.from({ length: 1 + (next() % 9) }, () => pieces[next() % pieces.length]).join('')
      const asked = threadSearchNeed(query) === null
      if (!HALF_TERM.test(query) || asked) expect([query, asked]).toEqual([query, !refusedByApi(query)])
    }
  })

  test('takes a term from the menu without saying it twice', () => {
    const now = Date.parse('2026-12-27T09:00:00.000Z')
    const [from, has, after, before] = ['from', 'has', 'after', 'before'].map((key) => threadTermOf(key, now))
    expect([from, has, after, before]).toEqual(['from:', 'has:attachment', 'after:2026-12-20', 'before:2026-12-27'])
    expect(searchWithTerm('', from)).toBe('from:')
    expect(searchWithTerm('invoice ', from)).toBe('invoice from:')
    expect(searchWithTerm('from:ada', from)).toBe('from:ada from:')
    expect(searchWithTerm('from: invoice', from)).toBe('invoice from:')
    expect(searchWithTerm('invoice', has)).toBe('invoice has:attachment ')
    expect(searchWithTerm('has:attachment invoice', has)).toBe('invoice has:attachment ')
    expect(searchWithTerm('after:2026-1 invoice', after)).toBe('invoice after:2026-12-20 ')
    expect([has, after, before].map((term) => threadSearchNeed(searchWithTerm('', term)))).toEqual([null, null, null])
    const asked = searchWithTerm('invoice', after)
    expect(asked.slice(...termSpotIn(asked, 'after'))).toBe('2026-12-20')
    expect(termSpotIn('has:attachment ', 'has')).toEqual([15, 15])
  })
})
