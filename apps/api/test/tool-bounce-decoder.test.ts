import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_WEBHOOK_EVENTS } from '#api/constants/dashboard-sets'
import { DASHBOARD_WEBHOOK_SAMPLE } from '#api/constants/dashboard-webhooks'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const load = (file: string) => import(join(PRODUCT_CODE, file))

const { decodeBounce } = await load('lib/bounce-decoder')
const {
  bounceAnswerCode,
  bounceAnswerFindings,
  bounceAnswerMeans,
  bounceAnswerRows,
  bounceAnswerTitle,
  bounceAnswerWords,
} = await load('lib/bounce-answer')
const { bounceCodeLine, bounceCodeName, bounceCodesByNumber } = await load('lib/bounce-codes')
const { BOUNCE_AGAINS, BOUNCE_CODES, BOUNCE_RECEIVER_NAMES, BOUNCE_RECEIVER_ORDER } = await load(
  'constants/bounce-codes',
)
const { BOUNCE_ANSWER_KINDS, BOUNCE_MOST_CHARACTERS } = await load('constants/bounce-decoder')
const { BOUNCE_EVENTS } = await load('constants/bounce-events')
const { BOUNCE_DETAILS, BOUNCE_REPLIES, BOUNCE_SUBJECTS } = await load('constants/bounce-meanings')
const { BOUNCE_PHRASES, BOUNCE_WORD_MEANINGS } = await load('constants/bounce-phrases')
const { BOUNCE_DECODER_EXAMPLES, SITE_TOOL_BOUNCE_DECODER_COPY } = await load(
  'constants/site-tool-bounce-decoder',
)
const { DOCS_BOUNCE_HEADS } = await load('constants/docs-bounce-heads')
const { DOCS_INDEX } = await load('constants/docs-index.generated')
const { DOCS_LINKS } = await load('constants/docs-nav')

interface Entry {
  id: string
  reply: string
  enhanced: string | null
  lasting: boolean
  texts: string[]
  title: string
  fix: string
  page?: string
}

interface Meaning {
  title: string
  fix: string
  page?: string
}

interface Finding {
  id: string
  title: string
  line: string
  page?: string
}

interface Row {
  id: string
  value: string
}

const entries: Entry[] = BOUNCE_CODES

const meanings: Meaning[] = [
  ...entries,
  ...BOUNCE_EVENTS.map(({ meaning }: { meaning: Meaning }) => meaning),
  ...[BOUNCE_DETAILS, BOUNCE_REPLIES, BOUNCE_SUBJECTS, BOUNCE_WORD_MEANINGS].flatMap(
    (table: Record<string, Meaning>) => Object.values(table),
  ),
]

const idsOf = (text: string): string[] =>
  (decodeBounce(text)?.codes ?? []).map(({ id }: Entry) => id)

const codeOf = (text: string): string => {
  const answer = decodeBounce(text)
  return answer ? bounceAnswerCode(answer) : ''
}

const findingsOf = (text: string): Record<string, Finding> =>
  Object.fromEntries(
    bounceAnswerFindings(decodeBounce(text)).map((finding: Finding) => [finding.id, finding]),
  )

const rowsOf = (text: string): Record<string, string> => {
  const answer = decodeBounce(text)
  return Object.fromEntries(
    [...bounceAnswerRows(answer), ...bounceAnswerWords(answer)].map(({ id, value }: Row) => [
      id,
      value,
    ]),
  )
}

const timed = (text: string) => {
  const begun = performance.now()
  const answer = decodeBounce(text)
  return { answer, took: performance.now() - begun }
}

const GMAIL_OLD = `Delivery to the following recipient failed permanently:

     ada@example.com

Technical details of permanent failure:
Google tried to deliver your message, but it was rejected by the server for the recipient domain example.com by mx.example.com. [203.0.113.9].

The error that the other server returned was:
550 5.1.1 <ada@example.com>: Recipient address rejected: User unknown in virtual mailbox table

----- Original message -----

Received: by 192.0.2.7 with SMTP id a1mr123; Fri, 01 Jan 2027 10:00:00 -0800 (PST)
Subject: Invoice 421 for 5.7.1 tickets`

const GMAIL_NEW = `** Address not found **

Your message wasn't delivered to ada@example.com because the address couldn't be found. Check for typos or unnecessary spaces and try again.

The response was:

The email account that you tried to reach does not exist. Please try double-checking the recipient's email address for typos or unnecessary spaces.

Final-Recipient: rfc822; ada@example.com
Action: failed
Status: 5.1.1
Diagnostic-Code: smtp; 550-5.1.1 The email account that you tried to reach does not exist. Please try
 550-5.1.1 double-checking the recipient's email address for typos or
 550 5.1.1 unnecessary spaces. a1b2c3 - gsmtp`

const GMAIL_DELAY = `** Delivery incomplete **

There was a temporary problem delivering your message to ada@example.com. Gmail will retry for 47 more hours. You'll be notified if the delivery fails permanently.

The response was:

The recipient server did not accept our requests to connect. [mx.example.com. 203.0.113.9: timed out]

Final-Recipient: rfc822; ada@example.com
Action: delayed
Status: 4.4.1`

const EXCHANGE = `Diagnostic information for administrators:

Generating server: mail.example.com

ada@example.org
mx.example.org #<mx.example.org #5.7.1 smtp;550 5.7.1 Unable to relay> #SMTP#

Original message headers:

Received: from mail.example.com (192.0.2.1) by mail.example.com with ESMTP; 1 Jan 2027`

const EXCHANGE_ONLINE = `Your message to ada@example.net couldn't be delivered.

ada wasn't found at example.net.

Error Details
Reported error:	550 5.1.10 RESOLVER.ADR.RecipientNotFound; Recipient ada@example.net not found by SMTP address lookup
DSN generated by:	AS8PR01MB0000.eurprd01.prod.exchangelabs.com

Message Hops
HOP	TIME (UTC)	FROM	TO	WITH	RELAY TIME
1	1/1/2027 9:12:10 AM	AS8PR01MB0000	AS8PR01MB0000	mapi	*

Original Message Headers
Received: from AS8PR01MB0000.eurprd01.prod.exchangelabs.com`

const EXCHANGE_PASSED_ON = `Delivery has failed to these recipients or groups:

ada@example.org
Your message wasn't delivered because the recipient's email provider rejected it.

Diagnostic information for administrators:

Generating server: AS8PR01MB0000.eurprd01.prod.exchangelabs.com

ada@example.org
Remote server returned '550 5.7.350 Remote server returned message detected as spam -> 554 5.7.1 Service unavailable; Client host [192.0.2.1] blocked using zen.spamhaus.org'

Original message headers:`

const POSTFIX = `This is the mail system at host mail.example.com.

I'm sorry to have to inform you that your message could not
be delivered to one or more recipients. It's attached below.

For further assistance, please send mail to postmaster.

                   The mail system

<ada@example.net>: host mx.example.net[192.0.2.78] said: 550 5.1.1
    <ada@example.net>: Recipient address rejected: User unknown in local
    recipient table (in reply to RCPT TO command)

Reporting-MTA: dns; mail.example.com
X-Postfix-Queue-ID: 4F1C2A0B3D
Arrival-Date: Fri,  1 Jan 2027 10:11:12 +0100 (CET)

Final-Recipient: rfc822; ada@example.net
Original-Recipient: rfc822;ada@example.net
Action: failed
Status: 5.1.1
Remote-MTA: dns; mx.example.net
Diagnostic-Code: smtp; 550 5.1.1 <ada@example.net>: Recipient address rejected:
    User unknown in local recipient table`

const YAHOO = `Hi. This is the qmail-send program at yahoo.com.
I'm afraid I wasn't able to deliver your message to the following addresses.
This is a permanent error; I've given up. Sorry it didn't work out.

<ada@yahoo.com>:
192.0.2.89 failed after I sent the message.
Remote host said: 554 delivery error: dd This user doesn't have a yahoo.com account (ada@yahoo.com) [-5] - mta123.mail.mud.yahoo.com

--- Below this line is a copy of the message.

Subject: 421 4.7.0 [TSS04]`

const YAHOO_LOG =
  'Jan  1 10:11:12 mx1 postfix/smtp[12345]: 4YNabc: to=<ada@yahoo.com>, relay=mta5.am0.yahoodns.net[192.0.2.50]:25, delay=1.2, dsn=4.7.0, status=deferred (host mta5.am0.yahoodns.net[192.0.2.50] said: 421 4.7.0 [TSS04] Messages from 192.0.2.1 temporarily deferred due to unexpected volume or user complaints (in reply to MAIL FROM command))'

const EXIM = `This message was created automatically by mail delivery software.

A message that you sent could not be delivered to one or more of its
recipients. This is a permanent error. The following address(es) failed:

  ada@yahoo.com
    host mta7.am0.yahoodns.net [192.0.2.46]
    SMTP error from remote mail server after end of data:
    554 5.7.9 Message not accepted for policy reasons. See https://senders.yahooinc.com/error-codes`

const EXIM_LOG =
  '2027-01-01 10:11:12 1tSabc-000AbC-1x ** ada@example.com R=dnslookup T=remote_smtp H=gmail-smtp-in.l.google.com [192.0.2.27] X=TLS1.3:TLS_AES_256_GCM_SHA384:256 CV=yes: SMTP error from remote mail server after pipelined end of data: 550-5.7.26 Your email has been blocked because the sender is unauthenticated.\\n550-5.7.26 Gmail requires all senders to authenticate with either SPF or DKIM.\\n550 5.7.26  https://support.google.com/mail/answer/81126#authentication a1b2c3 - gsmtp'

const SENDMAIL = `The original message was received at Fri, 1 Jan 2027 10:11:12 GMT
from localhost [127.0.0.1]

   ----- The following addresses had permanent fatal errors -----
<ada@example.com>
    (reason: 550 5.2.1 The email account that you tried to reach is inactive.)

   ----- Transcript of session follows -----
... while talking to aspmx.l.google.com.:
>>> RCPT To:<ada@example.com>
<<< 550 5.2.1 The email account that you tried to reach is inactive.
550 5.1.1 <ada@example.com>... User unknown`

const WAITING_LOG =
  'Jan  1 10:11:12 mx1 postfix/smtp[12345]: 4YNabc: to=<ada@example.net>, relay=none, delay=3600, dsn=4.4.1, status=deferred (connect to mx.example.net[192.0.2.5]:25: Connection timed out)'

const EXPIRED = `This is the mail system at host mail.example.com.

<ada@example.net>: delivery temporarily suspended: connect to mx.example.net[192.0.2.5]:25: Connection timed out

Final-Recipient: rfc822; ada@example.net
Action: failed
Status: 4.4.1
Diagnostic-Code: X-Postfix; delivery temporarily suspended: connect to mx.example.net[192.0.2.5]:25: Connection timed out`

describe('the facts behind the decoder', () => {
  test('every entry is found by its own first text', () => {
    const lost = entries.filter(({ id, texts }) => !idsOf(texts[0] ?? '').includes(id))
    expect(lost.map(({ id }) => id)).toEqual([])
  })

  test('every text of an entry finds it behind its code and in a letter', () => {
    const lost = entries.flatMap(({ id, reply, enhanced, texts }) =>
      texts.flatMap((text) => {
        const line = `${reply} ${enhanced ?? ''} ${text}`
        const letter = `The mail system\n\n<ada@example.com>: host mx.example.net[192.0.2.1] said: ${reply}${enhanced ? `-${enhanced}` : ''} ${text} (in reply to end of DATA command)`
        return [line, letter].filter((given) => idsOf(given)[0] !== id).map(() => `${id}: ${text}`)
      }),
    )
    expect(lost).toEqual([])
  })

  test('no two entries begin with the same text, and every entry has one', () => {
    const firsts = entries.map(({ texts }) => (texts[0] ?? '').toLowerCase())
    expect(firsts.every((text) => text.length > 0)).toBe(true)
    expect(new Set(firsts).size).toBe(firsts.length)
    expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length)
  })

  test('a code that starts with a 4 is temporary and one that starts with a 5 is final', () => {
    const wrong = entries.filter(({ reply, lasting }) => lasting !== reply.startsWith('5'))
    expect(wrong.map(({ id }) => id)).toEqual([])
  })

  test('the usual words lead to an entry or a meaning that exists', () => {
    const lost = BOUNCE_PHRASES.filter(
      ({ code, meaning }: { code?: string; meaning?: string }) =>
        !entries.some(({ id }) => id === code) &&
        !(BOUNCE_WORD_MEANINGS[meaning ?? ''] ?? BOUNCE_DETAILS[meaning ?? '']),
    )
    expect(lost).toEqual([])
  })

  test('every page an answer links to exists', () => {
    const pages = new Set(meanings.flatMap(({ page }) => page ?? []))
    expect([...pages].filter((page) => !DOCS_BOUNCE_HEADS[page])).toEqual([])
    expect(Object.keys(DOCS_BOUNCE_HEADS).filter((slug) => !pages.has(slug))).toEqual([])
  })
})

describe('whole letters and lines of a log', () => {
  test('Gmail, the letter of the older form', () => {
    const answer = decodeBounce(GMAIL_OLD)
    expect(codeOf(GMAIL_OLD)).toBe('550 5.1.1')
    expect(answer.codes[0].id).toBe('550-5-1-1')
    expect(answer).toMatchObject({ server: 'mx.example.com', recipient: 'a***@example.com' })
    expect(answer.lasting).toBe(true)
  })

  test('Gmail, the letter of the newer form', () => {
    expect(idsOf(GMAIL_NEW)).toEqual(['550-5-1-1-gmail'])
    expect(rowsOf(GMAIL_NEW)).toMatchObject({
      reply: '550',
      enhanced: '5.1.1',
      recipient: 'a***@example.com',
      service: BOUNCE_RECEIVER_NAMES.gmail,
    })
  })

  test('Gmail, a letter that says the email is late', () => {
    const answer = decodeBounce(GMAIL_DELAY)
    expect(answer).toMatchObject({ enhanced: '4.4.1', lasting: false, gaveUp: false })
    expect(findingsOf(GMAIL_DELAY).again?.title).toBe('No need to send it again')
  })

  test('Exchange in a company', () => {
    expect(idsOf(EXCHANGE)).toEqual(['554-5-7-1-relay'])
    expect(decodeBounce(EXCHANGE)).toMatchObject({
      reply: '550',
      enhanced: '5.7.1',
      server: 'mx.example.org',
      recipient: 'a***@example.org',
    })
  })

  test('Exchange Online', () => {
    expect(idsOf(EXCHANGE_ONLINE)).toEqual(['550-5-1-10-microsoft'])
    expect(rowsOf(EXCHANGE_ONLINE)).toMatchObject({
      reply: '550',
      enhanced: '5.1.10',
      service: BOUNCE_RECEIVER_NAMES.microsoft,
      recipient: 'a***@example.net',
    })
  })

  test('Exchange Online passes on what another server said', () => {
    const answer = decodeBounce(EXCHANGE_PASSED_ON)
    expect(answer.around.id).toBe('550-5-7-350-microsoft')
    expect(codeOf(EXCHANGE_PASSED_ON)).toBe('554 5.7.1')
    expect(idsOf(EXCHANGE_PASSED_ON)).toEqual(['554-5-7-1-blocked'])
    expect(findingsOf(EXCHANGE_PASSED_ON).around?.line).toContain('550 5.7.350')
  })

  test('Postfix', () => {
    expect(idsOf(POSTFIX)).toEqual(['550-5-1-1'])
    expect(decodeBounce(POSTFIX)).toMatchObject({
      reply: '550',
      enhanced: '5.1.1',
      server: 'mx.example.net',
      recipient: 'a***@example.net',
      recipients: 1,
      lasting: true,
      gaveUp: true,
    })
  })

  test('Yahoo, a letter and a log', () => {
    expect(decodeBounce(YAHOO)).toMatchObject({ reply: '554', enhanced: null, lasting: true })
    expect(rowsOf(YAHOO)).toMatchObject({
      service: BOUNCE_RECEIVER_NAMES.yahoo,
      recipient: 'a***@yahoo.com',
    })
    expect(idsOf(YAHOO_LOG)).toEqual(['421-4-7-0-yahoo'])
    expect(decodeBounce(YAHOO_LOG)).toMatchObject({ lasting: false, gaveUp: false })
  })

  test('Exim, a letter and a log with written line ends', () => {
    expect(idsOf(EXIM)).toEqual(['554-5-7-9-yahoo'])
    expect(rowsOf(EXIM).server).toBe('mta7.am0.yahoodns.net')
    expect(idsOf(EXIM_LOG)).toEqual(['550-5-7-26-gmail'])
    expect(rowsOf(EXIM_LOG).server).toBe('gmail-smtp-in.l.google.com')
  })

  test('sendmail', () => {
    expect(codeOf(SENDMAIL)).toBe('550 5.2.1')
    expect(idsOf(SENDMAIL)).toEqual(['550-5-2-1-gmail'])
    expect(rowsOf(SENDMAIL).server).toBe('aspmx.l.google.com')
  })

  test('a server that does not answer: still trying, and given up', () => {
    expect(decodeBounce(WAITING_LOG)).toMatchObject({ lasting: false, gaveUp: false })
    expect(decodeBounce(EXPIRED)).toMatchObject({ lasting: false, gaveUp: true })
    expect(findingsOf(EXPIRED).again?.title).toBe('Send it again later')
  })

  test('the copy of the email below a letter is not read', () => {
    expect(codeOf(GMAIL_OLD)).toBe('550 5.1.1')
    expect(idsOf(YAHOO)).not.toContain('421-4-7-0-yahoo')
  })

  test('the headers of a letter are not read as a reason', () => {
    const letter = `X-Spam-Status: Yes, score=9.1 URIBL_BLOCKED\nX-Virus-Scanned: by amavisd-new 5.1.8\n${POSTFIX}`
    expect(idsOf(letter)).toEqual(['550-5-1-1'])
  })
})

describe('whether to send it again', () => {
  const againOf = (text: string) => decodeBounce(text)?.again ?? null

  const letter = (said: string, end = '') =>
    `<ada@example.com>: host mx.example.com[192.0.2.1] said: ${said} (in reply to RCPT TO command)${end}`

  test('no advice says when to send again, since the answer has a line of its own for that', () => {
    const wrong = meanings.filter(({ fix }) => /by itself|again later|try again$/i.test(fix))
    expect(wrong.map(({ fix }) => fix)).toEqual([])
  })

  test('what has to change first is refused each time', () => {
    for (const text of [
      '550 5.1.1 <ada@example.com>: Recipient address rejected: User unknown in virtual mailbox table',
      '550 5.7.1',
      '452 4.5.3 Too many recipients',
      '450 4.1.8 <ada@server.local>: Sender address rejected: Domain not found',
      '454 4.7.1 <ada@example.com>: Relay access denied',
    ]) {
      expect([text, againOf(text)]).toEqual([text, BOUNCE_AGAINS.CHANGE])
    }
  })

  test('a full mailbox takes mail again when there is room', () => {
    for (const text of ['552 5.2.2 Mailbox full', '5.2.2 mailbox is full', 'The mailbox is full']) {
      expect([text, againOf(text)]).toEqual([text, BOUNCE_AGAINS.ROOM])
    }
    expect(findingsOf('552 5.2.2 Mailbox full').again).toMatchObject({
      title: 'Send it again later',
      line: expect.stringContaining('Once there is room'),
    })
    expect(againOf(letter('452 4.2.2 Mailbox full'))).toBe(BOUNCE_AGAINS.WAIT)
    expect(againOf(letter('452 4.2.2 Mailbox full', '\n\nAction: failed'))).toBe(BOUNCE_AGAINS.ROOM)
  })

  test('a limit, a pause and a server that is down pass, with a 5 in front too', () => {
    for (const [text, again] of [
      ['550 5.4.5 Daily user sending limit exceeded.', BOUNCE_AGAINS.LIMIT],
      ['550 5.7.28 Too many messages from your address', BOUNCE_AGAINS.LIMIT],
      ['554 5.7.1 Greylisted, please try again in 5 minutes', BOUNCE_AGAINS.LATER],
      ['550 4.4.7 QUEUE.Expired; message expired', BOUNCE_AGAINS.SERVER],
      ['554 5.3.2 System not accepting network messages', BOUNCE_AGAINS.SERVER],
      ['550 5.4.2 Connection dropped', BOUNCE_AGAINS.SERVER],
    ]) {
      expect([text, againOf(text ?? '')]).toEqual([text, again])
    }
  })

  test('a code with a 4 is left to the mail server, until it gives up', () => {
    const late = letter('451 4.7.1 Greylisting in action, please come back in 00:30:00')
    expect(againOf(late)).toBe(BOUNCE_AGAINS.WAIT)
    expect(againOf(`${late}\n\nAction: delayed`)).toBe(BOUNCE_AGAINS.WAIT)
    expect(againOf(`${late}\n\nAction: failed`)).toBe(BOUNCE_AGAINS.LATER)
    expect(againOf(letter('421 4.3.0 Busy'))).toBe(BOUNCE_AGAINS.WAIT)
  })

  test('after a refused sign-in nothing was sent, unless a mail server still holds it', () => {
    for (const text of [
      '535 5.7.8 Error: authentication failed',
      '454 4.7.0 Temporary authentication failure',
      '530 5.7.0 Must issue a STARTTLS command first',
      '534',
    ]) {
      expect([text, againOf(text)]).toEqual([text, BOUNCE_AGAINS.SIGN_IN])
    }
    const held =
      'to=<ada@example.com>, relay=smtp.example.com[192.0.2.9]:587, dsn=4.7.8, status=deferred (SASL authentication failed; server smtp.example.com[192.0.2.9] said: 535 5.7.8 Error: authentication failed)'
    expect(againOf(held)).toBe(BOUNCE_AGAINS.WAIT)
  })

  test('a code alone with several meanings says it only if it is the same for all', () => {
    expect(decodeBounce('552 5.2.2').kind).toBe(BOUNCE_ANSWER_KINDS.CHOICES)
    expect(againOf('552 5.2.2')).toBeNull()
    expect(findingsOf('552 5.2.2').again).toBeUndefined()
    expect(againOf('452 4.2.2')).toBe(BOUNCE_AGAINS.WAIT)
  })
})

describe('an address with no route, as Exim says it', () => {
  test('from your own server it is about the domain', () => {
    for (const text of [
      'ada@example.net\n    Unrouteable address',
      'A message that you sent could not be delivered to one or more of its\nrecipients. This is a permanent error. The following address(es) failed:\n\n  ada@example.net\n    Unrouteable address',
      '2027-01-01 10:11:12 1tSabc-000AbC-1x ** ada@example.net: Unrouteable address',
    ]) {
      expect(decodeBounce(text).general).toBe(BOUNCE_DETAILS['1.2'])
    }
  })

  test('from the other server, behind a code, it is about the address', () => {
    for (const text of [
      'ada@example.net\n    host mx.example.net [203.0.113.4]\n    SMTP error from remote mail server after RCPT TO:<ada@example.net>:\n    550 Unrouteable address',
      '550 Unrouteable address',
      '550-5.1.1 Unrouteable address',
    ]) {
      expect(decodeBounce(text).general).toBe(BOUNCE_WORD_MEANINGS.place)
    }
  })
})

describe('events of a webhook', () => {
  const event = (detail: unknown, type: string = DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED) => ({
    id: 'evt_15',
    type,
    createdAt: '2027-01-01T09:30:00.000Z',
    data: { ...DASHBOARD_WEBHOOK_SAMPLE, subject: 'Your mailbox is full of offers', detail },
  })

  const written = (value: unknown): string[] => [
    JSON.stringify(value),
    JSON.stringify(value, null, 2),
    Bun.inspect(value),
  ]

  test('the one in our docs', () => {
    const { payload } = DOCS_INDEX.events.find(
      ({ type }: { type: string }) => type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED,
    )
    expect(codeOf(payload)).toBe('550 5.1.1')
    expect(idsOf(payload)).toEqual(['550-5-1-1'])
    expect(rowsOf(payload).recipient).toBe('a***@example.com')
  })

  test('the answer of the server is read, not the subject', () => {
    for (const text of written(event('550 5.7.26 Your email has been blocked because the sender is unauthenticated.'))) {
      expect(idsOf(text)).toEqual(['550-5-7-26-gmail'])
    }
    for (const text of written(event('The mailbox does not exist.'))) {
      expect(idsOf(text)).toEqual(['550-5-1-1'])
      expect(rowsOf(text).words).toBe('The mailbox does not exist.')
    }
    for (const text of written(event('The address is on the suppression list.', DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED))) {
      expect(decodeBounce(text).general).toBe(BOUNCE_WORD_MEANINGS.suppressed)
    }
  })

  test('without a reason the event still has an answer', () => {
    const { data, ...head } = event('')
    const resend = { ...head, data: { email_id: 'em_14', subject: data.subject, bounce: { message: '', type: '' } } }
    const given = [event(''), event(null), { ...head, data: DASHBOARD_WEBHOOK_SAMPLE }, resend]
    for (const text of given.flatMap(written)) {
      const answer = decodeBounce(text)
      expect([text, answer.kind]).toEqual([text, BOUNCE_ANSWER_KINDS.EVENT])
      expect(bounceAnswerTitle(answer)).toBe('The email bounced for a reason we do not know')
      expect(answer.words).toBeNull()
      expect(answer.again).toBe(BOUNCE_AGAINS.CHANGE)
    }
  })

  test('a late email and one that was never sent', () => {
    for (const type of [
      DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED,
      DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED,
    ]) {
      expect(decodeBounce(JSON.stringify(event('', type))).again).toBe(BOUNCE_AGAINS.WAIT)
    }
    const failed = decodeBounce(JSON.stringify(event('', DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED)))
    expect(bounceAnswerTitle(failed)).toBe('The email was not sent at all')
  })
})

describe('errors as a program prints them', () => {
  test('Nodemailer, Python, PHPMailer, .NET and Java', () => {
    expect(
      idsOf(
        "Error: Invalid login: 535-5.7.8 Username and Password not accepted. For more information, go to\n535 5.7.8  https://support.google.com/mail/?p=BadCredentials a1b2c3 - gsmtp\n    at SMTPConnection._formatError (/app/node_modules/nodemailer/lib/smtp-connection/index.js:790:19) {\n  code: 'EAUTH',\n  responseCode: 535\n}",
      ),
    ).toEqual(['535-5-7-8-gmail'])
    expect(
      idsOf(
        "smtplib.SMTPRecipientsRefused: {'ada@example.com': (550, b'5.1.1 <ada@example.com>: Recipient address rejected: User unknown in virtual mailbox table')}",
      ),
    ).toEqual(['550-5-1-1'])
    expect(
      idsOf(
        'SMTP Error: The following recipients failed: ada@example.com: <ada@example.com>: Recipient address rejected: User unknown in virtual mailbox table\nSMTP server error: RCPT TO command failed Detail: <ada@example.com>: Recipient address rejected: User unknown in virtual mailbox table SMTP code: 550 Additional SMTP info: 5.1.1',
      ),
    ).toEqual(['550-5-1-1'])
    expect(
      idsOf(
        'System.Net.Mail.SmtpException: The SMTP server requires a secure connection or the client was not authenticated. The server response was: 5.7.57 Client not authenticated to send mail. [LO4P123CA0123.GBRP123.PROD.OUTLOOK.COM 2026-12-30T10:11:12.123Z 08DD0123456789AB]',
      ),
    ).toEqual(['530-5-7-57-microsoft'])
    expect(
      idsOf(
        'javax.mail.AuthenticationFailedException: 535 5.7.139 Authentication unsuccessful, basic authentication is disabled. [PR1P264CA0012.FRAP264.PROD.OUTLOOK.COM 2026-12-30T10:11:12.123Z 08DD0123456789AB]',
      )[0],
    ).toStartWith('535-5-7-139')
  })
})

describe('a code alone', () => {
  test('one sender uses it: the answer says whose meaning it is', () => {
    const answer = decodeBounce('550 5.7.25')
    expect(answer.kind).toBe(BOUNCE_ANSWER_KINDS.KNOWN)
    expect(findingsOf('550 5.7.25').alone?.title).toContain(BOUNCE_RECEIVER_NAMES.gmail)
    expect(findingsOf('550 5.7.606').alone).toBeUndefined()
  })

  test('several use it: all meanings are listed, each with its sender', () => {
    const answer = decodeBounce('550 5.7.1')
    expect(answer.kind).toBe(BOUNCE_ANSWER_KINDS.CHOICES)
    expect(answer.codes.length).toBeGreaterThan(8)
    expect(bounceAnswerTitle(answer)).toBe(`This code has ${answer.codes.length} meanings`)
    for (const { id, receiver } of answer.codes) {
      expect(findingsOf('550 5.7.1')[id]?.line).toStartWith(`${BOUNCE_RECEIVER_NAMES[receiver]}: `)
    }
    expect(findingsOf('550 5.7.1').fix).toBeUndefined()
  })

  test('every way to write it gives the same', () => {
    for (const given of ['550 5.7.26', '550-5.7.26', '"550 5.7.26"', 'error: 550 5.7.26', '  550   5.7.26\n', '5.7.26']) {
      expect(idsOf(given)).toEqual(idsOf('550 5.7.26'))
    }
  })

  test('an unknown code gets the general meaning of its area and says so', () => {
    const answer = decodeBounce('571 5.7.999')
    expect(answer.kind).toBe(BOUNCE_ANSWER_KINDS.GENERAL)
    expect(answer.general).toBe(BOUNCE_SUBJECTS['7'])
    expect(findingsOf('571 5.7.999').general?.line).toContain('RFC 3463')
    expect(findingsOf('452').general?.line).toContain('RFC 5321')
    expect(decodeBounce('550 5.3.99').general).toBe(BOUNCE_SUBJECTS['3'])
    expect(decodeBounce('550 5.7.20').general).toBe(BOUNCE_DETAILS['7.20'])
    expect(decodeBounce('504').general).toBe(BOUNCE_REPLIES['504'])
  })

  test('a code that starts with a 2 is good news', () => {
    const answer = decodeBounce('250 2.0.0 OK')
    expect(bounceAnswerTitle(answer)).toBe('The server took the email')
    expect(answer.lasting).toBeNull()
    expect(findingsOf('250 2.0.0 OK').again).toBeUndefined()
    expect(findingsOf('250 2.0.0 OK').general).toBeUndefined()
  })
})

describe('what the page shows', () => {
  test('each example gives its answer', () => {
    const shown = BOUNCE_DECODER_EXAMPLES.map(({ text }: { text: string }) => {
      const answer = decodeBounce(text)
      return [bounceAnswerCode(answer), answer.codes[0]?.id, answer.lasting, answer.recipient]
    })
    expect(shown).toEqual([
      ['550 5.7.26', '550-5-7-26-gmail', true, 'g***@example.org'],
      ['550 5.1.10', '550-5-1-10-microsoft', true, 'g***@example.net'],
      ['421 4.7.0', '421-4-7-0-yahoo', false, 'a***@example.net'],
    ])
  })

  test('an answer always has a title, a meaning and something to do', () => {
    const given = [
      ...entries.map(({ texts }) => texts[0] ?? ''),
      ...Object.keys(BOUNCE_DETAILS).map((detail) => `550 5.${detail}`),
      ...Object.keys(BOUNCE_REPLIES),
      POSTFIX,
      EXPIRED,
      '250 OK',
    ]
    for (const text of given) {
      const answer = decodeBounce(text)
      expect(bounceAnswerTitle(answer).length).toBeGreaterThan(5)
      expect(bounceAnswerMeans(answer).length).toBeGreaterThan(20)
      expect(bounceAnswerFindings(answer).length).toBeGreaterThan(0)
    }
  })

  test('no address is shown in full', () => {
    const shown = JSON.stringify([rowsOf(EXCHANGE_ONLINE), rowsOf(POSTFIX), rowsOf(YAHOO)])
    expect(shown).not.toContain('ada@')
    expect(shown).toContain('a***@example.net')
  })

  test('several recipients are counted', () => {
    const two = `${POSTFIX}\n\nFinal-Recipient: rfc822; grace@example.org\nAction: failed\nStatus: 5.1.1`
    expect(decodeBounce(two).recipients).toBe(2)
    expect(findingsOf(two).others?.title).toBe('2 recipients are named')
    expect(findingsOf(POSTFIX).others).toBeUndefined()
  })

  test('the table holds every code once, by number, and links to pages that exist', () => {
    const rows: Entry[] = bounceCodesByNumber()
    expect(new Set(rows).size).toBe(entries.length)
    const firstFinal = rows.findIndex(({ lasting }) => lasting)
    expect(rows.slice(firstFinal).every(({ lasting }) => lasting)).toBe(true)
    const replies = rows.map(({ reply }) => Number(reply))
    expect(replies).toEqual([...replies].sort((one, other) => one - other))
    const details = rows
      .filter(({ reply, enhanced }) => reply === '550' && enhanced?.startsWith('5.7.'))
      .map(({ enhanced }) => Number(enhanced?.split('.')[2]))
    expect(details).toEqual([...details].sort((one, other) => one - other))
    for (const row of rows) {
      const tag = /^<(\w+)>/.exec(bounceCodeLine(row))?.[1]
      expect(Boolean(tag)).toBe(Boolean(row.page))
      if (tag) expect(DOCS_LINKS[tag]).toEndWith(`/${row.page}`)
      expect(bounceCodeName(row)).toStartWith(row.reply)
    }
    expect([...BOUNCE_RECEIVER_ORDER].sort()).toEqual(Object.keys(BOUNCE_RECEIVER_NAMES).sort())
  })

  test('the questions and the steps are whole', () => {
    const { questions, steps, more } = SITE_TOOL_BOUNCE_DECODER_COPY
    expect(steps.length).toBe(3)
    for (const { a } of questions()) {
      const words = a.split(' ').length
      expect(words).toBeGreaterThanOrEqual(30)
      expect(words).toBeLessThanOrEqual(80)
    }
    expect(questions().length).toBe(6)
    expect(more().length).toBe(6)
  })
})

describe('odd and hostile input', () => {
  test('nothing to read is no answer, and a text without a code says so', () => {
    expect(decodeBounce('')).toBeNull()
    expect(decodeBounce(' \n\t ')).toBeNull()
    expect(decodeBounce('<html><body></body></html>')).toBeNull()
    for (const text of [
      'hello',
      'X 99',
      '{"a":1}',
      '💌💌💌',
      '4711 shirts on 5.7.2027',
      'My email to my aunt came back, what can I do?',
      '\u0000\u0001\u0002',
    ]) {
      const answer = decodeBounce(text)
      expect(answer.kind).toBe(BOUNCE_ANSWER_KINDS.NONE)
      expect(answer.again).toBeNull()
      expect(bounceAnswerTitle(answer)).toBe('No error code found')
      expect(bounceAnswerMeans(answer)).toStartWith('Paste the whole message')
      expect(bounceAnswerFindings(answer)).toEqual([])
    }
  })

  test('a long report is read within a second, whatever is in it', () => {
    const size = BOUNCE_MOST_CHARACTERS
    const fill = (piece: string) => piece.repeat(Math.ceil(size / piece.length)).slice(0, size)
    const hostile = [
      '550 ',
      '550-',
      '550 5.7.1 ',
      '5.7.1 ',
      '550-5.7.1 a\n',
      '<',
      '<a ',
      '<a@b>: ',
      'a@',
      'a@b.',
      '<<<',
      '>>> ',
      '> ',
      ' ',
      '\n',
      '\n \n',
      '=\n',
      '=E2=80=99',
      '&lt;',
      '\\n',
      'to=<a@example.com> ',
      'host a.b[1] said: ',
      'generating server: a.b\n',
      'final-recipient: rfc822; a@example.com\n',
      'X-Spam: a\n b\n',
      "n't ",
      '-> 550 ',
      '(#5.1.1) ',
      'said: ',
      'action: failed\n',
      'a',
      '5',
      '.',
      '5.',
      '-',
      'message expired ',
      'quoted-printable =41',
      '"subject":"',
      '"subject":"\\\\"',
      '"detail":"',
      '"to":[ ',
      'generating server: ',
      'email.bounced ',
      '\u200b',
    ]
    const slow = hostile.filter((piece) => timed(fill(piece)).took > 1000)
    expect(slow).toEqual([])
  })

  test('20 MB is cut, not read to the end', () => {
    const { answer, took } = timed(`${POSTFIX}\n${'word '.repeat(4_000_000)}`)
    expect(took).toBeLessThan(1000)
    expect(answer.codes[0].id).toBe('550-5-1-1')
  })
})
