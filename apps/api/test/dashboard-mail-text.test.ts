import { describe, expect, test } from 'bun:test'
import { headersIn, mailHeadersOf, peopleIn, wordsDecoded } from '#api/lib/dashboard/mail-headers'
import {
  excerptOf,
  forwardedSubject,
  htmlBeforeQuote,
  isReplySubject,
  messageIdsIn,
  repliedSubject,
  snippetOf,
  textBeforeQuote,
  textOfHtml,
  threadIdIn,
  tidyLines,
  topicOf,
} from '#api/lib/dashboard/mail-text'

const streamOf = (chunks: string[]): ReadableStream<Uint8Array> =>
  new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk))
      controller.close()
    },
  })

describe('the quote under an email', () => {
  test('is folded when it stands at the end, and the line that leads it goes along', () => {
    expect(textBeforeQuote('Thanks!\n\nOn Tue, Ada wrote:\n> Hello\n>\n> Bye\n')).toBe('Thanks!')
    expect(textBeforeQuote('Thanks!\n\n-----Original Message-----\nFrom: Ada\n\nHello')).toBe('Thanks!')
    expect(textBeforeQuote('> Hello\n\nMy answer stands below.')).toBeNull()
    expect(textBeforeQuote('One\n> two\nthree')).toBeNull()
    expect(textBeforeQuote('> only a quote')).toBeNull()
    expect(textBeforeQuote('No quote at all')).toBeNull()
  })

  test('is folded in HTML too, unless something is written after it', () => {
    const quote = '<div class="gmail_quote"><blockquote>Hello</blockquote></div>'
    expect(htmlBeforeQuote(`<p>Thanks!</p>${quote}`)).toBe('<p>Thanks!</p>')
    expect(htmlBeforeQuote(`<p>Thanks!</p>${quote}<p> </p></body>`)).toBe('<p>Thanks!</p>')
    expect(htmlBeforeQuote(`<p>Thanks!</p>${quote}<p>And one more thing.</p>`)).toBeNull()
    expect(htmlBeforeQuote(`<p> </p>${quote}`)).toBeNull()
    expect(htmlBeforeQuote('<p>Thanks!</p>')).toBeNull()
  })
})

describe('the text of an HTML email', () => {
  test('keeps the words, breaks lines at blocks and leaves out what is not shown', () => {
    const html =
      '<!doctype html><html><head><title>No</title><style>p{color:red}</style></head><body><!-- no --><p>H<b>el</b>lo&nbsp;Ada &amp; co</p><div>1 &lt; 2<br>next</div><script>no()</script><table><tr><td>a</td><td>b</td></tr></table></body></html>'
    expect(tidyLines(textOfHtml(html))).toBe('Hello Ada & co\n\n1 < 2\nnext\n\na b')
  })

  test('reads a stray bracket as text and stops at a tag that never ends', () => {
    expect(textOfHtml('5 < 6 and 7 > 3')).toBe('5 < 6 and 7 > 3')
    expect(textOfHtml('before <a href="x')).toBe('before ')
    expect(textOfHtml('a<style>b')).toBe('a')
    expect(textOfHtml('a<!-- b')).toBe('a')
  })

  test('turns the entities it knows into letters and leaves the others', () => {
    expect(textOfHtml('&#228;&#xE4;&uuml; &nope; &#0; &#xD800; &#x1F600;')).toBe('ää\u00FC &nope;   \u{1F600}')
  })
})

describe('what a list shows of an email', () => {
  test('is what was written, not what it answers', () => {
    const text = 'Thanks, that works!\n\nOn Mon, Nov 3, 2026 at 10:00 AM Support <support@acme.com>\nwrote:\n\n> Try again\n> please'
    expect(snippetOf(text, null)).toBe('Thanks, that works!')
    expect(snippetOf('Sure.\n\n-----Original Message-----\nFrom: a', null)).toBe('Sure.')
    expect(snippetOf('> Is it open?\nYes', null)).toBe('Is it open? Yes')
    expect(snippetOf(null, '<div>Yes</div><div class="gmail_quote">On Monday</div>')).toBe('Yes')
    expect(snippetOf('  ', '<p>Only HTML</p>')).toBe('Only HTML')
    expect(snippetOf(null, null)).toBe('')
  })

  test('is short, and never half a letter', () => {
    expect(snippetOf(`${'a'.repeat(159)}\u{1F600}`, null)).toBe('a'.repeat(159))
    expect(excerptOf('one\n\n two\u200B', null)).toBe('one two')
  })
})

describe('the subject of a conversation', () => {
  test('is the same with any number of reply marks, in any language', () => {
    for (const subject of ['Hello there', 'Re: Hello  there', 'RE: Fwd: hello there', 'AW: Re[2]: Hello there', 'Sv : Hello there', 'Re\uFF1AHello there']) {
      expect(topicOf('inb_1', subject)).toBe('inb_1/hello there')
    }
    expect(topicOf('inb_1', 'Re:')).toBe('')
    expect(topicOf('inb_1', 'Regarding: x')).toBe('inb_1/regarding: x')
  })

  test('knows a reply by its mark and adds one mark, once', () => {
    expect(isReplySubject('Re: a')).toBe(true)
    expect(isReplySubject('Reminder: a')).toBe(false)
    expect(repliedSubject('Hello')).toBe('Re: Hello')
    expect(repliedSubject('RE: Hello')).toBe('RE: Hello')
    expect(repliedSubject('')).toBe('Re:')
    expect(forwardedSubject('Re: Hello')).toBe('Fwd: Re: Hello')
    expect(forwardedSubject('Fw: Hello')).toBe('Fw: Hello')
  })
})

describe('the headers of a received email', () => {
  test('are read up to the first blank line, over any chunks', async () => {
    const mail =
      'Received: x\r\nTo: Support <support@acme.com>,\r\n "Hopper, Grace" <Grace@Navy.mil>\r\nCC: ada@example.com (Ada), bad address\r\nReply-To: =?utf-8?B?w4Rkw6E=?= <reply@example.com>\r\nIn-Reply-To: <last@example.com>\r\nReferences: <thr_abc123@acme.com>\r\n <last@example.com>\r\n\r\nTo: body@example.com\r\n'
    const expected = {
      references: ['<thr_abc123@acme.com>', '<last@example.com>'],
      replyTo: ['\u00C4d\u00E1 <reply@example.com>'],
      to: ['Support <support@acme.com>', 'Hopper, Grace <grace@navy.mil>'],
      cc: ['ada@example.com'],
      automatic: false,
    }
    expect(await mailHeadersOf(streamOf([mail]), 4096)).toEqual(expected)
    expect(await mailHeadersOf(streamOf(mail.split('')), 4096)).toEqual(expected)
    expect(threadIdIn(expected.references)).toBe('thr_abc123')
  })

  test('are cut at the limit, and null when the message cannot be read', async () => {
    const endless = streamOf(Array.from({ length: 50 }, () => 'X: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\r\n'))
    expect(await mailHeadersOf(endless, 200)).toEqual({
      references: [],
      replyTo: [],
      to: [],
      cc: [],
      automatic: false,
    })
    const broken = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.error(new Error('gone'))
      },
    })
    expect(await mailHeadersOf(broken, 200)).toBeNull()
  })

  test('take groups, quoted names and encoded words apart', () => {
    expect(peopleIn('Team: a@example.com, "B; \\"b\\"" <b@example.com>;, <c@example.com>')).toEqual([
      'a@example.com',
      'B; b <b@example.com>',
      'c@example.com',
    ])
    expect(peopleIn('A <a@example.com>, A <a@example.com>, ,')).toEqual(['A <a@example.com>'])
    expect(peopleIn('a@example.com <a@example.com>')).toEqual(['a@example.com'])
    expect(wordsDecoded('=?ISO-8859-1?Q?Andr=E9_?= =?utf-8?q?Pir=C3=A9s?=')).toBe('Andr\u00E9 Pir\u00E9s')
    expect(wordsDecoded('=?nope?B?AAAA?=')).toBe('=?nope?B?AAAA?=')
  })

  test('keep the first and the newest ids of a long conversation', () => {
    const ids = Array.from({ length: 80 }, (_, index) => `<m${index}@example.com>`)
    const kept = messageIdsIn(ids.join(' '))
    expect(kept).toHaveLength(50)
    expect(kept[0]).toBe('<m0@example.com>')
    expect(kept[1]).toBe('<m31@example.com>')
    expect(kept.at(-1)).toBe('<m79@example.com>')
    expect(headersIn('References: none').references).toEqual([])
  })
})
