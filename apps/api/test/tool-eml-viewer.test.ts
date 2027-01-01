import { closeViews, openedViews } from '#api/testing/browser-views'
import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const load = (path: string) => import(join(PRODUCT_CODE, path))

const { emlRead } = await load('lib/eml-read')
const { emlBodyFindings, emlInOrder, emlReport, isEmlBodySigned } = await load('lib/eml-findings')
const { emlBodyState, emlSignedBody } = await load('lib/eml-signature')
const { emlAddresses, emlAlignment, emlDomainOf, emlMoment } = await load('lib/eml-fields')
const { emlHops, emlResults } = await load('lib/eml-trace')
const { emlDecoded, emlField } = await load('lib/eml-words')
const { emlCleanName, emlRisks } = await load('lib/eml-files')
const { emlUnflowed } = await load('lib/eml-bodies')
const { emlPictureIds, emlPictures } = await load('lib/eml-pictures')
const { emlVerdict } = await load('lib/eml-verdict')
const {
  emlHeaderRows,
  emlProperties,
  emlResultGroups,
  emlResultText,
  emlRouteLine,
  emlSaveName,
  emlTook,
  emlWhen,
} = await load('lib/eml-viewer')
const { domainLetters, punycodeLetters } = await load('lib/domain-letters')
const { base64Of } = await load('lib/site-tool-bytes')
const { EML_VIEWER_EXAMPLES, EML_VIEWER_RISK_TEXTS, SITE_TOOL_EML_VIEWER_COPY } = await load(
  'constants/site-tool-eml-viewer',
)
const { EML_FINDING_TEXTS, EML_LIMIT_TEXTS } = await load('constants/eml-finding-texts')
const { EML_GMAIL_BLOCKED, EML_OUTLOOK_BLOCKED } = await load('constants/eml-files')
const {
  EML_DEPTH_MOST,
  EML_FINDING_IDS,
  EML_HEADERS_MOST,
  EML_HOPS_MOST,
  EML_LINE_MOST,
  EML_MOST,
  EML_PARTS_MOST,
  EML_TEXT_MOST,
} = await load('constants/eml')

interface Finding {
  id: string
  kind: string
  values: Record<string, string>
}

interface AttachedFile {
  id: string
  name: string
  type: string
  contentId: string
  bytes: Uint8Array<ArrayBuffer>
  isPasted: boolean
  isMessage: boolean
  isShown: boolean
  risks: string[]
}

interface Property {
  label: string
  value?: string
  copy?: string
}

interface Result {
  method: string
  result: string
  notes: string[]
  values: Map<string, string>
}

interface Hop {
  from: string
  ip: string
  by: string
  protocol: string
  isSealed: boolean
  moment: { at: number; zone: number | null } | null
  took: number | null
}

const { m } = await load('../messages/paraglide/messages.js')

const bytesOf = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text)

const latin = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(text, (letter) => letter.charCodeAt(0))

const textOf = (bytes: Uint8Array): string => new TextDecoder().decode(bytes)

const mail = (...lines: string[]): string => lines.join('\r\n')

const read = (given: string | Uint8Array, isPasted = false) =>
  emlRead(typeof given === 'string' ? bytesOf(given) : given, isPasted).message

const errorOf = (given: string | Uint8Array): string | null =>
  emlRead(typeof given === 'string' ? bytesOf(given) : given, false).error

const findingsOf = (given: string | Uint8Array): Finding[] => emlReport(read(given)).findings

const idsOf = (given: string | Uint8Array): string[] => findingsOf(given).map(({ id }) => id)

const finding = (given: string, id: string): Finding | undefined =>
  findingsOf(given).find((entry) => entry.id === id)

const checksOf = async (message: { signatures: { domain: string }[] }) =>
  Promise.all(
    message.signatures.map(async (signature) => ({
      domain: signature.domain,
      state: await emlBodyState(message, signature),
    })),
  )

const allOf = async (given: string | Uint8Array<ArrayBuffer>, isPasted = true) => {
  const message = read(given, isPasted)
  const found = emlInOrder([
    ...emlReport(message).findings,
    ...emlBodyFindings(await checksOf(message)),
  ])
  return { message, found: found.map(({ id, kind }: Finding) => `${kind} ${id}`) }
}

const example = (id: string): string =>
  EML_VIEWER_EXAMPLES.find((entry: { id: string }) => entry.id === id).text

const propertiesOf = (given: string): Record<string, string> =>
  Object.fromEntries(
    emlProperties(read(given)).map(({ label, value, copy }: Property) => [
      label,
      value ?? copy ?? '',
    ]),
  )

const headed = (...headers: string[]): string =>
  mail('From: Ada <ada@example.com>', ...headers, '', 'Hello')

const filesOf = (given: string): AttachedFile[] => read(given).files

const parted = (type: string, ...parts: string[]): string =>
  mail(
    'From: Ada <ada@example.com>',
    `Content-Type: ${type}; boundary=b`,
    '',
    ...parts.flatMap((part) => ['--b', part]),
    '--b--',
    '',
  )

const attached = (name: string, type = 'application/octet-stream', body = 'x'): AttachedFile => {
  const [file] = filesOf(
    parted(
      'multipart/mixed',
      mail('', 'Hello'),
      mail(
        `Content-Type: ${type}`,
        `Content-Disposition: attachment; filename*=utf-8''${encodeURIComponent(name)}`,
        '',
        body,
      ),
    ),
  )
  if (!file) throw new Error(`no file for ${name}`)
  return file
}

const resultOf = (value: string, place = 0): Result => emlResults(value).results[place]

describe('the examples on the page', () => {
  test('the order confirmation is confirmed, signed and whole', async () => {
    const { message, found } = await allOf(example('order'))
    expect(found).toEqual([
      'good checks-passed',
      'good signed',
      'good body-same',
      'info leave-missing',
    ])
    expect(message.subject).toBe('Your order #1042 is on its way 📦')
    expect(
      message.files.map(({ name, type, isShown }: AttachedFile) => [name, type, isShown]),
    ).toEqual([
      ['logo.png', 'image/png', true],
      ['Invoice 1042.pdf', 'application/pdf', false],
    ])
    expect(textOf(message.files[1].bytes).startsWith('%PDF-')).toBe(true)
    expect(message.text).toContain('2 x Notebook, dotted   €18.00')
    expect(emlRouteLine(message.hops)).toBe(
      'Servers on the way: 3. From the first to the last it took 4 s.',
    )
    expect(message.hops.map(({ took }: Hop) => took)).toEqual([null, 3, 1])
    expect(propertiesOf(example('order'))).toMatchObject({
      From: 'Example Store <orders@example.com>',
      'Reply-To': 'Example Store <help@example.com>',
      To: 'Ada Lovelace <ada@example.net>',
      Date: '1 Jan 2027, 10:12:43 +01:00 (09:12:43 UTC)',
      'Message-ID': '<20270101101243.1042@mail.example.com>',
    })
  })

  test('the forged sender is told apart from the domain that signed', async () => {
    const { message, found } = await allOf(example('forged'))
    expect(found).toEqual([
      'bad checks-failed',
      'bad file-risky',
      'warn reply-other',
      'warn signed-other',
      'warn link-other',
      'warn html-only',
      'good body-same',
      'info pictures-outside',
      'info pixel',
      'info leave-missing',
    ])
    expect(message.files[0].name).toBe('invoice.pdf.html')
    expect(message.files[0].risks).toEqual(['double', 'page'])
    expect(finding(example('forged'), 'link-other')?.values.list).toBe(
      'example.com opens example.org',
    )
  })

  test('the forwarded message opens the one inside it', async () => {
    const { message, found } = await allOf(example('forwarded'))
    expect(found).toEqual(['info local', 'info text-only', 'info leave-missing'])
    const [file] = message.files
    expect(file.isMessage).toBe(true)
    const inner = await allOf(file.bytes, file.isPasted)
    expect(inner.message.subject).toBe('This week at Café Example')
    expect(inner.found).toEqual([
      'warn one-click-missing',
      'good checks-passed',
      'good signed',
      'good body-same',
      'info pictures-outside',
      'info pixel',
    ])
  })

  test('hold no domain and no address of a real company', () => {
    for (const { text } of EML_VIEWER_EXAMPLES) {
      for (const [, domain = ''] of text.matchAll(/@([\w.-]+)/g)) {
        expect(domain).toMatch(/(^|\.)example\.(com|net|org)$/)
      }
      for (const [, ip = ''] of text.matchAll(/\[(\d+\.\d+\.\d+)\.\d+\]/g)) {
        expect(['192.0.2', '198.51.100', '203.0.113']).toContain(ip)
      }
    }
  })
})

describe('headers', () => {
  test('folded lines are one value, and a known name decides what is a message', () => {
    const { headers, subject } = read(
      mail('Subject: a long', ' subject', '\tof three lines', 'X-Own:value', '', 'text'),
    )
    expect(subject).toBe('a long subject of three lines')
    expect(headers.map(({ name }: { name: string }) => name)).toEqual(['Subject', 'X-Own'])
    expect(errorOf('X-Own: value\n\ntext')).toBe('not-a-message')
  })

  test('encoded words as in the examples of RFC 2047', () => {
    expect(emlDecoded('=?ISO-8859-1?Q?a?=')).toBe('a')
    expect(emlDecoded('=?ISO-8859-1?Q?a?= b')).toBe('a b')
    expect(emlDecoded('=?ISO-8859-1?Q?a?= =?ISO-8859-1?Q?b?=')).toBe('ab')
    expect(emlDecoded('=?ISO-8859-1?Q?a?=  =?ISO-8859-1?Q?b?=')).toBe('ab')
    expect(emlDecoded('=?ISO-8859-1?Q?a_b?=')).toBe('a b')
    expect(emlDecoded('=?ISO-8859-1?Q?a?= =?ISO-8859-2?Q?_b?=')).toBe('a b')
    expect(emlDecoded('=?US-ASCII?Q?Keith_Moore?=')).toBe('Keith Moore')
    expect(emlDecoded('=?ISO-8859-1?Q?Keld_J=F8rn_Simonsen?=')).toBe('Keld Jørn Simonsen')
    expect(emlDecoded('=?ISO-8859-1?Q?Andr=E9?= Pirard')).toBe('André Pirard')
    expect(
      emlDecoded(
        '=?ISO-8859-1?B?SWYgeW91IGNhbiByZWFkIHRoaXMgeW8=?= =?ISO-8859-2?B?dSB1bmRlcnN0YW5kIHRoZSBleGFtcGxlLg==?=',
      ),
    ).toBe('If you can read this you understand the example.')
  })

  test('a letter cut in two by two encoded words is whole again', () => {
    expect(emlDecoded('=?utf-8?B?8J+T?= =?utf-8?B?pg==?=')).toBe('📦')
    expect(emlDecoded('=?utf-8?Q?=F0=9F?=\r\n =?utf-8?Q?=93=A6?=')).toBe('📦')
  })

  test('other character sets, a language mark and a broken word', () => {
    expect(emlDecoded('=?gb2312?B?xOO6ww==?=')).toBe('你好')
    expect(emlDecoded('=?iso-2022-jp?B?GyRCJDMkcyRLJEEkTxsoQg==?=')).toBe('こんにちは')
    expect(emlDecoded('=?koi8-r?B?8NLJ18XU?=')).toBe('Привет')
    expect(emlDecoded('=?windows-1252?Q?=80_5?=')).toBe('€ 5')
    expect(emlDecoded("=?us-ascii*en?Q?It's?=")).toBe("It's")
    expect(emlDecoded('=?x-unknown?Q?plain?=')).toBe('plain')
    expect(emlDecoded('=?utf-8?Q?never closed')).toBe('=?utf-8?Q?never closed')
  })

  test('raw letters are read as UTF-8 and, where that fails, as Windows-1252', () => {
    expect(read('Subject: Grüße\n\nx').subject).toBe('Grüße')
    expect(read(latin('Subject: Gr\xfc\xdfe\n\nx')).subject).toBe('Grüße')
  })

  test('letters that hide or turn text are taken out of a line', () => {
    expect(read('Subject: a\u202eb\u200bc\u0007d\n\nx').subject).toBe('abcd')
  })

  test('a header that is there twice is named, and every address is shown', () => {
    const twice = mail('From: a@example.com', 'To: b@example.com', 'to: c@example.com', '', 'x')
    expect(finding(twice, 'twice')?.values.list).toBe('to')
    expect(propertiesOf(twice).To).toBe('b@example.com, c@example.com')
  })

  test('the table shows a value as written and in plain letters, and is searched by both', () => {
    const { headers } = read(headed('Subject: =?utf-8?Q?Gr=C3=BC=C3=9Fe?='))
    const rows = emlHeaderRows(headers, '')
    expect(rows[1]).toMatchObject({ value: '=?utf-8?Q?Gr=C3=BC=C3=9Fe?=', plain: 'Grüße' })
    expect(rows[0].plain).toBe('')
    expect(emlHeaderRows(headers, 'grüße')).toHaveLength(1)
    expect(emlHeaderRows(headers, 'FROM')).toHaveLength(1)
    expect(emlHeaderRows(headers, 'nothing')).toHaveLength(0)
  })
})

describe('parameters', () => {
  test('pieces and letters as in the examples of RFC 2231', () => {
    expect(
      emlField(
        'message/external-body; access-type=URL; URL*0="ftp://"; URL*1="cs.utk.edu/pub/moore/bulk-mailer/bulk-mailer.tar"',
      ).params.get('url'),
    ).toBe('ftp://cs.utk.edu/pub/moore/bulk-mailer/bulk-mailer.tar')
    expect(
      emlField(
        "application/x-stuff; title*=us-ascii'en-us'This%20is%20%2A%2A%2Afun%2A%2A%2A",
      ).params.get('title'),
    ).toBe('This is ***fun***')
    expect(
      emlField(
        "application/x-stuff; title*0*=us-ascii'en'This%20is%20even%20more%20; title*1*=%2A%2A%2Afun%2A%2A%2A%20; title*2=\"isn't it!\"",
      ).params.get('title'),
    ).toBe("This is even more ***fun*** isn't it!")
  })

  test('the order of the pieces does not matter, and a letter can be cut between two', () => {
    expect(emlField("a/b; n*1*=%9F%93%A6; n*0*=utf-8''%F0").params.get('n')).toBe('📦')
  })

  test('quotes, notes and a name that breaks the rules', () => {
    const { value, params } = emlField(
      'text/plain (a note; with more); name="a;b \\"c\\".txt"; charset=utf-8 (why not)',
    )
    expect(value).toBe('text/plain')
    expect(params.get('name')).toBe('a;b "c".txt')
    expect(params.get('charset')).toBe('utf-8')
    expect(emlField('a/b; name="=?utf-8?B?8J+Tpg==?=.txt"').params.get('name')).toBe('📦.txt')
    expect(emlField('a/b; name=two words.txt').params.get('name')).toBe('two words.txt')
  })
})

describe('addresses, as in the examples of RFC 5322', () => {
  const shown = (text: string): string[] =>
    emlAddresses(text).map(({ name, address }: { name: string; address: string }) =>
      name && address ? `${name} <${address}>` : name || address,
    )

  test('names in quotes, groups and an empty group (A.1.2 and A.1.3)', () => {
    expect(shown('Mary Smith <mary@x.test>, jdoe@example.org, Who? <one@y.test>')).toEqual([
      'Mary Smith <mary@x.test>',
      'jdoe@example.org',
      'Who? <one@y.test>',
    ])
    expect(shown('<boss@nil.test>, "Giant; \\"Big\\" Box" <sysservices@example.net>')).toEqual([
      'boss@nil.test',
      'Giant; "Big" Box <sysservices@example.net>',
    ])
    expect(shown('A Group:Ed Jones <c@a.test>,joe@where.test,John <jdoe@one.test>;')).toEqual([
      'Ed Jones <c@a.test>',
      'joe@where.test',
      'John <jdoe@one.test>',
    ])
    expect(shown('Undisclosed recipients:;')).toEqual(['Undisclosed recipients'])
  })

  test('notes in every place (A.5)', () => {
    expect(shown('Pete(A nice \\) chap) <pete(his account)@silly.test(his host)>')).toEqual([
      'Pete <pete@silly.test>',
    ])
    expect(
      shown(
        "A Group(Some people) :Chris Jones <c@(Chris's host.)public.example>, joe@example.org, John <jdoe@one.test> (my dear friend); (the end of the group)",
      ),
    ).toEqual(['Chris Jones <c@public.example>', 'joe@example.org', 'John <jdoe@one.test>'])
    expect(shown('(Empty list)(start)Hidden recipients  :(nobody(that I know))  ;')).toEqual([
      'Hidden recipients',
    ])
  })

  test('the old forms with a route, gaps and blanks (A.6)', () => {
    expect(shown('Mary Smith <@node.test:mary@example.net>, , jdoe@test  . example')).toEqual([
      'Mary Smith <mary@example.net>',
      'jdoe@test.example',
    ])
    expect(shown('John Doe <jdoe@machine(comment).  example>')).toEqual([
      'John Doe <jdoe@machine.example>',
    ])
    expect(shown('<, ,@a.test,,@[2001:db8::1] :user@[2001:db8::2]>')).toEqual([
      'user@[2001:db8::2]',
    ])
  })

  test('a comma in a name, a note as the name and a blank in the first half', () => {
    expect(shown('"Lovelace, Ada" <ada@b.test>, grace@b.test (Grace)')).toEqual([
      'Lovelace, Ada <ada@b.test>',
      'Grace <grace@b.test>',
    ])
    expect(shown('"user (team)"@example.com')).toEqual(['"user (team)"@example.com'])
    expect(shown('=?utf-8?Q?Gr=C3=BC=C3=9Fe=2C_Ada?= <ada@b.test>')).toEqual([
      'Grüße, Ada <ada@b.test>',
    ])
  })

  test('the domain of an address, and how two of them relate', () => {
    expect(emlDomainOf('"a@b"@Example.COM.')).toBe('example.com')
    expect(emlDomainOf('nobody')).toBe('')
    expect(emlAlignment('example.com', 'example.com')).toBe('same')
    expect(emlAlignment('example.com', 'mail.example.com')).toBe('related')
    expect(emlAlignment('news.example.com', 'example.com')).toBe('related')
    expect(emlAlignment('a.example.com', 'b.example.com')).toBe('sibling')
    expect(emlAlignment('example.com', 'notexample.com')).toBe('none')
    expect(emlAlignment('one.com', 'two.com')).toBe('none')
  })
})

describe('dates', () => {
  const utc = (text: string): string | null => {
    const moment = emlMoment(text)
    return moment && new Date(moment.at).toISOString().slice(0, 19)
  }

  test('the dates in the examples of RFC 5322, the old ones included', () => {
    expect(utc('Fri, 21 Nov 1997 09:55:06 -0600')).toBe('1997-11-21T15:55:06')
    expect(utc('Tue, 1 Jul 2003 10:52:37 +0200')).toBe('2003-07-01T08:52:37')
    expect(utc('Thu,\n 13\n Feb\n 1969\n 23:32\n -0330 (Newfoundland Time)')).toBe(
      '1969-02-14T03:02:00',
    )
    expect(utc('21 Nov 97 09:55:06 GMT')).toBe('1997-11-21T09:55:06')
    expect(utc('Fri, 21 Nov 1997 09(comment):   55  :  06 -0600')).toBe('1997-11-21T15:55:06')
  })

  test('zones: named, unknown and not told', () => {
    expect(emlMoment('1 Jan 2027 10:00:00 EST')?.zone).toBe(-300)
    expect(emlMoment('1 Jan 2027 10:00:00 PDT')?.zone).toBe(-420)
    expect(emlMoment('1 Jan 2027 10:00:00 +0530')?.zone).toBe(330)
    expect(emlMoment('1 Jan 2027 10:00:00 GMT-5')?.zone).toBe(-300)
    expect(emlMoment('1 Jan 2027 10:00:00 -0000')?.zone).toBeNull()
    expect(emlMoment('1 Jan 2027 10:00:00 XYZ')?.zone).toBeNull()
    expect(utc('1 Jan 2027 10:00:00 XYZ')).toBe('2027-01-01T10:00:00')
  })

  test('a day that does not exist and words are no date', () => {
    for (const text of [
      '31 Feb 2027 10:00:00 +0000',
      '1 Jan 2027',
      '1 Foo 2027 10:00',
      'soon',
      '',
    ]) {
      expect(emlMoment(text)).toBeNull()
    }
  })

  test('are shown in the zone of the sender and in UTC', () => {
    expect(emlWhen(emlMoment('Fri, 1 Jan 2027 10:12:43 +0100'))).toBe(
      '1 Jan 2027, 10:12:43 +01:00 (09:12:43 UTC)',
    )
    expect(emlWhen(emlMoment('Fri, 1 Jan 2027 00:30:00 +0530'))).toBe(
      '1 Jan 2027, 00:30:00 +05:30 (31 Dec 2026, 19:00:00 UTC)',
    )
    expect(emlWhen(emlMoment('Fri, 1 Jan 2027 10:12:43 +0000'))).toBe('1 Jan 2027, 10:12:43 UTC')
  })
})

describe('the route', () => {
  const hopOf = (value: string): Hop => emlHops([value])[0]

  test('the lines of Postfix, Gmail and Microsoft', () => {
    expect(
      hopOf(
        'from app.example.com (app.example.com [198.51.100.4]) (using TLSv1.3 with cipher TLS_AES_256_GCM_SHA384 (256/256 bits)) (No client certificate requested) by mx.example.net (Postfix) with ESMTPS id 4XyZ for <ada@example.net>; Fri,  1 Jan 2027 10:12:43 +0100 (CET)',
      ),
    ).toMatchObject({
      from: 'app.example.com',
      ip: '198.51.100.4',
      by: 'mx.example.net',
      protocol: 'ESMTPS',
      isSealed: true,
    })
    expect(
      hopOf(
        'from mail.example.com (mail.example.com. [192.0.2.10]) by mx.example.net with ESMTPS id a1b2 for <ada@example.net> (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384 bits=256/256); Fri, 01 Jan 2027 01:12:47 -0800 (PST)',
      ),
    ).toMatchObject({ from: 'mail.example.com', ip: '192.0.2.10', isSealed: true })
    expect(
      hopOf(
        'from AM0PR01.example.com (2001:db8:20b:7::15) by DB7PR01.example.com (2001:db8:10:3::20) with Microsoft SMTP Server (version=TLS1_2, cipher=TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384) id 15.20.1; Fri, 1 Jan 2027 09:12:47 +0000',
      ),
    ).toMatchObject({
      from: 'AM0PR01.example.com',
      ip: '2001:db8:20b:7::15',
      by: 'DB7PR01.example.com',
      isSealed: true,
    })
  })

  test('a line with no sender, no encryption and no date', () => {
    expect(hopOf('by mail.example.com (Postfix, from userid 1000) id 4XyZ')).toMatchObject({
      from: '',
      ip: '',
      by: 'mail.example.com',
      protocol: '',
      isSealed: false,
      moment: null,
      took: null,
    })
    expect(emlRouteLine(emlHops(['by a.example', 'by b.example']))).toBe('Servers on the way: 2.')
  })

  test('the time each step took, and clocks that do not agree', () => {
    const at = (time: string) => `from a.example by b.example; Fri, 1 Jan 2027 ${time}`
    const hops: Hop[] = emlHops([
      at('12:00:03 +0100'),
      at('11:00:05 +0000'),
      'from a.example by b.example',
      at('10:00:00 +0000'),
    ])
    expect(hops.map(({ took }) => took)).toEqual([null, null, 3605, -2])
    expect(emlTook(3605)).toBe('1 h 5 s')
    expect(emlTook(0)).toBe('under 1 s')
    expect(emlTook(-2)).toContain('2 s')
    expect(emlTook(-2)).not.toBe('2 s')
    expect(emlTook(200_000)).toBe('2 d 7 h')
  })
})

describe('what the servers checked', () => {
  test('the examples of RFC 8601, the one full of notes included', () => {
    expect(emlResults('example.org 1; none')).toEqual({ server: 'example.org', results: [] })
    const signedIn = emlResults(
      'example.com; auth=pass (cram-md5) smtp.auth=sender@example.net; spf=pass smtp.mailfrom=example.net',
    )
    expect(signedIn.server).toBe('example.com')
    expect(signedIn.results.map(({ method, result }: Result) => `${method}=${result}`)).toEqual([
      'auth=pass',
      'spf=pass',
    ])
    expect(signedIn.results[0].notes).toEqual(['cram-md5'])
    expect(resultOf('example.com; iprev=pass policy.iprev=192.0.2.200').values).toEqual(
      new Map([['policy.iprev', '192.0.2.200']]),
    )
    const twice =
      'example.com; dkim=pass reason="good signature" header.i=@mail-router.example.net; dkim=fail reason="bad signature" header.i=@newyork.example.com'
    expect(resultOf(twice, 1).result).toBe('fail')
    expect(resultOf(twice, 1).values.get('reason')).toBe('bad signature')
    const noted = emlResults(
      "foo.example.net (foobar) 1 (baz); dkim (Because I like it) / 1 (One yay) = (wait for it) fail policy (A dot can go here) . (like that) expired (this surprised me) = (as I wasn't expecting it) 1362471462",
    )
    expect(noted.server).toBe('foo.example.net')
    expect(noted.results).toHaveLength(1)
    expect(noted.results[0]).toMatchObject({ method: 'dkim', result: 'fail' })
  })

  test('a header without the name of its server, and a semicolon in a note', () => {
    expect(emlResults('spf=pass smtp.mailfrom=example.com')).toMatchObject({ server: '' })
    expect(resultOf('mx.example; dkim=fail (a; b) header.d=example.com').values).toEqual(
      new Map([['header.d', 'example.com']]),
    )
  })

  test('every word of RFC 8601, RFC 7208 and RFC 9989 has a sentence that names its domain', () => {
    const words: Record<string, string[]> = {
      spf: ['none', 'neutral', 'pass', 'fail', 'softfail', 'temperror', 'permerror'],
      dkim: ['none', 'pass', 'fail', 'policy', 'neutral', 'temperror', 'permerror'],
      dmarc: ['none', 'pass', 'fail', 'temperror', 'permerror'],
    }
    const places: Record<string, string> = {
      spf: 'smtp.mailfrom=bounce@example.com',
      dkim: 'header.i=@example.com',
      dmarc: 'header.from=example.com',
    }
    for (const [method, results] of Object.entries(words)) {
      for (const word of results) {
        const text = emlResultText(resultOf(`mx.example; ${method}=${word} ${places[method]}`))
        expect(text).not.toBe('')
        expect(text).not.toContain('{')
        if (word === 'pass' || word === 'fail') expect(text).toContain('example.com')
      }
      expect(emlResultText(resultOf(`mx.example; ${method}=pass`))).not.toContain('undefined')
    }
    for (const method of ['arc', 'auth', 'iprev', 'compauth']) {
      expect(emlResultText(resultOf(`mx.example; ${method}=pass`))).not.toBe('')
    }
    expect(emlResultText(resultOf('mx.example; x-own=pass'))).toBe('')
  })

  test('only the lines of the topmost server count, since a sender can write the rest', () => {
    const invented = headed(
      'Authentication-Results: mx.reader.example; spf=fail smtp.mailfrom=other.example; dmarc=fail header.from=example.com',
      'Authentication-Results: mx.reader.example; dkim=none',
      'Authentication-Results: mx.sender.example; dmarc=pass header.from=example.com',
    )
    expect(finding(invented, 'checks-failed')?.values).toMatchObject({
      name: 'mx.reader.example',
      domain: 'example.com',
      list: 'spf=fail, dmarc=fail, dkim=none',
    })
    expect(idsOf(invented)).not.toContain('checks-passed')
    expect(emlResultGroups(read(invented).checks)).toHaveLength(3)
  })

  test('a pass counts only for the domain in From', () => {
    const verdict = (value: string): string =>
      emlVerdict(emlResults(`mx.example; ${value}`).results, 'example.com')
    expect(verdict('dmarc=pass header.from=example.com')).toBe('passed')
    expect(verdict('dmarc=pass')).toBe('passed')
    expect(verdict('dmarc=pass header.from=other.example')).toBe('open')
    expect(verdict('dmarc=fail header.from=example.com; dkim=pass header.d=example.com')).toBe(
      'failed',
    )
    expect(verdict('spf=pass smtp.mailfrom=bounce.example.com')).toBe('passed')
    expect(verdict('dkim=pass header.d=example.com; dmarc=none header.from=example.com')).toBe(
      'passed',
    )
    expect(verdict('spf=pass smtp.mailfrom=other.example')).toBe('open')
    expect(verdict('spf=pass')).toBe('open')
    expect(verdict('iprev=pass')).toBe('missing')
  })
})

describe('signatures', () => {
  const simple = 'simple/simple'
  const relaxed = 'relaxed/relaxed'

  const signed = (
    body: string,
    { canon = relaxed, hash = '', domain = 'example.com', more = '' } = {},
  ): string =>
    mail(
      'From: Ada <ada@example.com>',
      `DKIM-Signature: v=1; a=rsa-sha256; d=${domain}; s=one; c=${canon}; h=From:To;${more}`,
      `  bh=${hash};`,
      '  b=AAAA',
      '',
      body,
    )

  const stateOf = async (given: string, isPasted = false): Promise<string | undefined> =>
    (await checksOf(read(given, isPasted)))[0]?.state

  test('the two ways to write a body, as in section 3.4.5 of RFC 6376', () => {
    const body = bytesOf(' C \r\nD \t E\r\n\r\n\r\n')
    expect(textOf(emlSignedBody(body, 0, true))).toBe(' C\r\nD E\r\n')
    expect(textOf(emlSignedBody(body, 0, false))).toBe(' C \r\nD \t E\r\n')
    expect(textOf(emlSignedBody(bytesOf('a\nb'), 0, false))).toBe('a\r\nb\r\n')
  })

  test('the sums that RFC 6376 prints: an empty body and the one of its example', async () => {
    const emptySimple = 'frcCV1k9oG9oKj3dpUqdJg1PxRT2RSN/XKdLCPjaYaY='
    const emptyRelaxed = '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='
    const dinner = '2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8='
    const text = mail('Hi.', '', 'We lost the game. Are you hungry yet?', '', 'Joe.', '')
    expect(await stateOf(signed('', { canon: simple, hash: emptySimple }))).toBe('same')
    expect(await stateOf(signed('', { canon: relaxed, hash: emptyRelaxed }))).toBe('same')
    expect(await stateOf(signed(text, { canon: simple, hash: dinner }))).toBe('same')
    expect(await stateOf(signed(text, { canon: 'simple', hash: dinner }))).toBe('same')
    expect(
      await stateOf(signed(text.replace('game. ', 'game.   '), { canon: relaxed, hash: dinner })),
    ).toBe('same')
    expect(
      await stateOf(signed(text.replace('game. ', 'game.   '), { canon: simple, hash: dinner })),
    ).toBe('changed')
  })

  test('a changed body is told from a pasted one, where a copy may have changed it', async () => {
    const wrong = signed('Hello', { hash: 'AAAA' })
    expect(await stateOf(wrong)).toBe('changed')
    expect(await stateOf(wrong, true)).toBe('unread')
    const { found } = await allOf(wrong, false)
    expect(found).toContain('warn body-changed')
    expect(isEmlBodySigned(read(wrong))).toBe(true)
  })

  test('a signature over a part of the body, and the old sum', async () => {
    const short = base64Of(new Uint8Array(await crypto.subtle.digest('SHA-256', bytesOf('Hel'))))
    const partly = signed('Hello', { hash: short, more: ' l=3;' })
    expect(await stateOf(partly)).toBe('same')
    expect(finding(partly, 'signed-partly')?.values.count).toBe('3')
    expect(await stateOf(signed('Hello', { hash: short, more: ' l=300;' }))).toBe('changed')
    const old = signed('Hello', { hash: 'AAAA' }).replace('rsa-sha256', 'rsa-sha1')
    expect(await stateOf(old)).toBe('unread')
    expect(idsOf(old)).toContain('signed-old')
    expect(isEmlBodySigned(read(old))).toBe(false)
  })

  test('the domain that signed against the domain in From', () => {
    expect(idsOf(signed('x'))).toContain('signed')
    expect(idsOf(signed('x', { domain: 'mail.example.com' }))).toContain('signed')
    expect(idsOf(signed('x', { domain: 'other.example' }))).toContain('signed-other')
    expect(
      idsOf(signed('x', { domain: 'b.example.com' }).replace('ada@example', 'ada@a.example')),
    ).toContain('signed-sibling')
    expect(idsOf(headed('Received: from a by b; Fri, 1 Jan 2027 10:00:00 +0000'))).toContain(
      'unsigned',
    )
  })

  test('with two signatures the one that fits From counts', () => {
    const two = signed('x', { domain: 'provider.example' }).replace(
      'DKIM-Signature',
      'DKIM-Signature: a=rsa-sha256; d=example.com; s=x; h=From; bh=AAAA; b=BBBB\r\nDKIM-Signature',
    )
    expect(idsOf(two)).toContain('signed')
    expect(idsOf(two)).not.toContain('signed-other')
  })
})

describe('leaving a list', () => {
  const post = 'List-Unsubscribe-Post: List-Unsubscribe=One-Click'
  const web = 'List-Unsubscribe: <https://example.com/leave?id=1>, <mailto:leave@example.com>'
  const signature = (covers: string): string =>
    `DKIM-Signature: v=1; a=rsa-sha256; d=example.com; s=one; h=${covers}; bh=AAAA; b=BBBB`

  test('one click needs an https address, the second header and a signature over both', () => {
    const covered = signature('From:List-Unsubscribe:List-Unsubscribe-Post')
    expect(idsOf(headed(web, post, covered))).toContain('one-click')
    expect(idsOf(headed(web, post, signature('From:List-Unsubscribe')))).toContain(
      'one-click-unsigned',
    )
    expect(idsOf(headed(web, post))).toContain('one-click-unsigned')
    expect(idsOf(headed(web, covered))).toContain('one-click-missing')
    expect(idsOf(headed('List-Unsubscribe: <mailto:a@example.com>', post, covered))).toContain(
      'one-click-broken',
    )
    expect(idsOf(headed('List-Unsubscribe: <http://example.com/a>', post, covered))).toContain(
      'one-click-broken',
    )
    expect(idsOf(headed())).toContain('leave-missing')
  })

  test('an address folded over two lines is one address', () => {
    expect(
      read(headed('List-Unsubscribe: <https://example.com/\r\n leave>,\r\n <mailto:a@example.com>'))
        .leave,
    ).toEqual({
      web: ['https://example.com/leave'],
      mail: ['mailto:a@example.com'],
      isOneClick: false,
    })
  })
})

describe('parts', () => {
  const plain = mail('Content-Type: text/plain; charset=utf-8', '', 'The text')
  const html = mail('Content-Type: text/html; charset=utf-8', '', '<p>The page</p>')
  const pdf = mail('Content-Type: application/pdf; name=a.pdf', '', '%PDF-1.7')

  const inside = (type: string, boundary: string, ...parts: string[]): string =>
    mail(
      `Content-Type: ${type}; boundary="${boundary}"`,
      '',
      ...parts.flatMap((part) => [`--${boundary}`, part]),
      `--${boundary}--`,
    )

  test('of two versions the last one is shown, and the text is kept beside it', () => {
    const message = read(parted('multipart/alternative', plain, html))
    expect(message.html).toBe('<p>The page</p>')
    expect(message.text).toBe('The text')
    expect(message.files).toHaveLength(0)
    const two = read(parted('multipart/alternative', plain, html, html.replace('page', 'last one')))
    expect(two.html).toBe('<p>The last one</p>')
  })

  test('parts inside parts, with the files after the text', () => {
    const message = read(
      parted(
        'multipart/mixed',
        inside('multipart/related', 'bb', inside('multipart/alternative', 'b b', plain, html), pdf),
        pdf,
      ),
    )
    expect(message.html).toBe('<p>The page</p>')
    expect(message.text).toBe('The text')
    expect(message.files.map(({ id, name }: AttachedFile) => [id, name])).toEqual([
      ['1.2', 'a.pdf'],
      ['2', 'a.pdf'],
    ])
    expect(message.isCut).toBe(false)
  })

  test('several texts in a row are one message, and a text with a name is a file', () => {
    const rows = read(parted('multipart/mixed', plain, mail('', 'More text'), html))
    expect(rows.text).toBe('The text\nMore text\nThe page')
    expect(rows.html).toContain('<p>The page</p>')
    expect(rows.html).toContain('More text')
    const named = filesOf(
      parted('multipart/mixed', plain, mail('Content-Type: text/plain; name=notes.txt', '', 'x')),
    )
    expect(named.map(({ name }) => name)).toEqual(['notes.txt'])
  })

  test('what stands before the first and after the last mark is left out', () => {
    const message = read(
      mail(
        'From: a@example.com',
        'Content-Type: multipart/mixed; boundary="simple boundary"',
        '',
        'This is the preamble.',
        '--simple boundary',
        '',
        'This is implicitly typed plain US-ASCII text.',
        'It does NOT end with a linebreak.',
        '--simple boundary  ',
        'Content-type: text/plain; charset=us-ascii',
        '',
        'This is explicitly typed plain US-ASCII text.',
        'It DOES end with a linebreak.',
        '',
        '--simple boundary--',
        '',
        'This is the epilogue.',
      ),
    )
    expect(message.text).toBe(
      'This is implicitly typed plain US-ASCII text.\nIt does NOT end with a linebreak.\nThis is explicitly typed plain US-ASCII text.\nIt DOES end with a linebreak.\n',
    )
  })

  test('a mark that begins like another one, and a message that breaks off', () => {
    const message = read(
      parted('multipart/mixed', inside('multipart/mixed', 'b2', plain, pdf), pdf),
    )
    expect(message.files).toHaveLength(2)
    const whole = parted('multipart/mixed', plain, pdf)
    const cut = whole.slice(0, whole.indexOf('%PDF') + 4)
    expect(read(cut).isCut).toBe(true)
    expect(idsOf(cut)).toContain('cut')
    expect(textOf(filesOf(cut)[0]?.bytes ?? new Uint8Array())).toBe('%PDF')
    expect(read(whole.replace('--b--', '--b--   ')).isCut).toBe(false)
  })

  test('a digest holds messages, and a part with no type holds text', () => {
    const digest = parted(
      'multipart/digest',
      mail('', 'From: a@example.com', 'Subject: One', '', 'x'),
      mail('', 'From: b@example.com', 'Subject: Two', '', 'y'),
    )
    const files = filesOf(digest)
    expect(files.map(({ name, isMessage }) => [name, isMessage])).toEqual([
      ['One.eml', true],
      ['Two.eml', true],
    ])
    expect(read(files[1]?.bytes ?? '').text).toBe('y')
  })

  test('base64 with stray letters, quoted-printable with soft breaks and padding', () => {
    const encoded = (encoding: string, ...lines: string[]): string =>
      read(mail('From: a@example.com', `Content-Transfer-Encoding: ${encoding}`, '', ...lines)).text
    expect(encoded('base64', 'SGVs', ' bG8g', '!d29ybGQ=')).toBe('Hello world')
    expect(encoded('BASE64 (a note)', 'SGVsbG8=', 'IHdvcmxk')).toBe('Hello world')
    expect(encoded('quoted-printable', 'Gr=C3=BC=C3=9Fe  ', 'one=', ' two=  ', ' =zz')).toBe(
      'Grüße\none two =zz',
    )
    expect(encoded('8bit', 'as it is')).toBe('as it is')
  })

  test('character sets, a name nobody knows and a wrong one', () => {
    const inSet = (charset: string, bytes: number[]) =>
      read(
        new Uint8Array([
          ...bytesOf(
            `From: a@example.com\r\nDate: Fri, 1 Jan 2027 10:00:00 +0000\r\nContent-Type: text/plain; charset=${charset}\r\n\r\n`,
          ),
          ...bytes,
        ]),
      )
    expect(inSet('iso-8859-1', [0xe9, 0x80]).text).toBe('é€')
    expect(inSet('"utf-8"', [0xe2, 0x82, 0xac]).text).toBe('€')
    expect(inSet('shift_jis', [0x82, 0xb1]).text).toBe('こ')
    expect(inSet('us-ascii', [0x47, 0x72, 0xc3, 0xbc]).text).toBe('Grü')
    const unknown = inSet('x-nobody', [0xc3, 0xbc])
    expect(unknown.text).toBe('ü')
    expect(unknown.charsets).toEqual(['x-nobody'])
    expect(emlReport(unknown).findings.map(({ id }: Finding) => id)).toContain('charset-unknown')
  })

  test('flowed text is joined again, quotes and the signature line apart (RFC 3676)', () => {
    expect(emlUnflowed('This is a \nlong line.\nNext.', false)).toBe('This is a long line.\nNext.')
    expect(emlUnflowed('a \nb', true)).toBe('ab')
    expect(emlUnflowed('>> a \n>> b\n> c \nd', false)).toBe('>> a b\n> c \nd')
    expect(emlUnflowed(' From here\n-- \nAda', false)).toBe('From here\n-- \nAda')
  })

  test('the limits hold, and the page says which one', () => {
    const limitOf = (given: string): string =>
      emlReport(read(given)).findings.find(({ id }: Finding) => id === 'limits')?.values.list ?? ''
    expect(limitOf(parted('multipart/mixed', ...Array<string>(EML_PARTS_MOST + 5).fill(pdf)))).toBe(
      EML_LIMIT_TEXTS.parts(),
    )
    expect(
      filesOf(parted('multipart/mixed', ...Array<string>(EML_PARTS_MOST + 5).fill(pdf))).length,
    ).toBeLessThanOrEqual(EML_PARTS_MOST)
    const deep = Array.from({ length: EML_DEPTH_MOST + 3 }, (_, index) => index).reduceRight(
      (inner, index) => inside('multipart/mixed', `x${index}x`, inner),
      plain,
    )
    expect(limitOf(mail('From: a@example.com', deep))).toBe(EML_LIMIT_TEXTS.depth())
    expect(limitOf(headed(...Array<string>(EML_HEADERS_MOST + 1).fill('X-A: b')))).toBe(
      EML_LIMIT_TEXTS.headers(),
    )
    expect(limitOf(headed(...Array<string>(EML_HOPS_MOST + 1).fill('Received: by a')))).toBe(
      EML_LIMIT_TEXTS.headers(),
    )
    expect(limitOf(mail('From: a@example.com', '', 'a'.repeat(EML_TEXT_MOST + 1)))).toBe(
      EML_LIMIT_TEXTS.text(),
    )
  })
})

describe('names of files', () => {
  test('a path, control letters and letters a disk refuses are taken out', () => {
    expect(emlCleanName('../../etc/passwd')).toBe('passwd')
    expect(emlCleanName('C:\\Windows\\win.ini')).toBe('win.ini')
    expect(emlCleanName('in\u0000vo\nice\u0007.pdf')).toBe('invo ice.pdf')
    expect(emlCleanName('photo\u202egnp.scr')).toBe('photognp.scr')
    expect(emlCleanName('a<b>:"c"|d?*.txt')).toBe('a_b___c__d__.txt')
    expect(emlCleanName('  .hidden. . ')).toBe('hidden')
    expect(emlCleanName('..')).toBe('')
    expect(emlCleanName('con.txt')).toBe('_con.txt')
    expect(emlCleanName('LPT1')).toBe('_LPT1')
    expect(emlCleanName('console.txt')).toBe('console.txt')
  })

  test('a long name is cut and keeps its ending', () => {
    const name = emlCleanName(`${'ä'.repeat(400)}.pdf`)
    expect([...name]).toHaveLength(120)
    expect(name.endsWith('ä.pdf')).toBe(true)
  })

  test('a file without a name gets one from its type', () => {
    const [picture, other] = filesOf(
      parted(
        'multipart/mixed',
        mail('Content-Type: image/png', '', 'x'),
        mail('Content-Type: application/x-own', '', 'x'),
      ),
    )
    expect(picture?.name).toBe('part-1.png')
    expect(other?.name).toBe('part-2.bin')
  })

  test('a forwarded message without a file name is named after its own subject', () => {
    const forwarded = (...headers: string[]): string | undefined =>
      filesOf(
        parted(
          'multipart/mixed',
          mail('', 'See below.'),
          mail('Content-Type: message/rfc822', '', 'From: b@example.com', ...headers, '', 'x'),
        ),
      )[0]?.name
    expect(forwarded('Subject: Ihre Bestellung 1042 ist unterwegs')).toBe(
      'Ihre Bestellung 1042 ist unterwegs.eml',
    )
    expect(forwarded('Subject: =?utf-8?Q?Gr=C3=BC=C3=9Fe?=', ' aus Wien')).toBe(
      'Grüße aus Wien.eml',
    )
    expect(forwarded('Subject: Invoice 10/2026: "paid"?')).toBe('Invoice 10-2026_ _paid__.eml')
    expect(forwarded('Subject: a\u202eb')).toBe('ab.eml')
    expect(forwarded('Subject:')).toBe('part-2.eml')
    expect(forwarded()).toBe('part-2.eml')
  })

  test('a file name that was given wins over the subject', () => {
    expect(
      filesOf(
        parted(
          'multipart/mixed',
          mail('', 'x'),
          mail('Content-Type: message/rfc822; name=kept.eml', '', 'Subject: Other', '', 'x'),
        ),
      )[0]?.name,
    ).toBe('kept.eml')
  })

  test('the name the message itself is saved under', () => {
    expect(emlSaveName('order.eml', 'Your order')).toBe('order.eml')
    expect(emlSaveName('order.txt', 'Your order')).toBe('order.txt.eml')
    expect(emlSaveName('', 'Your order')).toBe('Your order.eml')
    expect(emlSaveName('', '')).toMatch(/^[a-z]+\.eml$/)
  })
})

describe('risky files', () => {
  const program = ['MZ', '\0'.repeat(58), '\x40\0\0\0', 'PE\0\0', 'more'].join('')

  test('the types that Gmail and Outlook block, as their pages listed them on 2027-01-01', () => {
    expect(EML_GMAIL_BLOCKED.size).toBe(54)
    expect(EML_OUTLOOK_BLOCKED.size).toBe(133)
    for (const ending of ['exe', 'js', 'iso', 'scr', 'vbs', 'msi', 'lnk', 'jar']) {
      expect(attached(`file.${ending}`).risks).toEqual(['blocked'])
    }
    for (const ending of ['pdf', 'png', 'docx', 'zip', 'txt', 'ics']) {
      expect(attached(`file.${ending}`).risks).toEqual([])
    }
  })

  test('a page, two endings and a name that turns its letters around', () => {
    expect(attached('login.html', 'text/html').risks).toEqual(['page'])
    expect(attached('logo.svg', 'image/svg+xml').risks).toEqual(['page'])
    expect(attached('invoice.pdf.exe').risks).toEqual(['double', 'blocked'])
    expect(attached('backup.tar.gz').risks).toEqual([])
    expect(attached('photo\u202egnp.scr').risks).toEqual(['reversed', 'blocked'])
  })

  test('a Windows program is known by its bytes, whatever its name says', () => {
    expect(emlRisks('a.pdf', 'a.pdf', 'application/pdf', latin(program))).toEqual(['program'])
    expect(emlRisks('a.txt', 'a.txt', 'text/plain', bytesOf('MZ is a word'))).toEqual([])
  })

  test('each risk has its sentence, and the finding is red for the three that mislead', () => {
    for (const risk of ['reversed', 'double', 'blocked', 'page', 'program']) {
      expect(EML_VIEWER_RISK_TEXTS[risk]('exe').length).toBeGreaterThan(10)
    }
    const kindOf = (name: string): string | undefined =>
      findingsOf(
        parted(
          'multipart/mixed',
          mail('', 'x'),
          mail(`Content-Type: application/octet-stream; name="${name}"`, '', 'x'),
        ),
      ).find(({ id }) => id === 'file-risky')?.kind
    expect(kindOf('a.exe')).toBe('warn')
    expect(kindOf('a.html')).toBe('warn')
    expect(kindOf('a.pdf.exe')).toBe('bad')
    expect(kindOf('a.pdf')).toBeUndefined()
  })
})

describe('what can be opened', () => {
  const small = mail('From: a@example.com', 'Subject: Small', '', 'Hello', '')

  test('a mailbox file shows its first message and says that there are more', () => {
    const box = `From a@example.com Fri Jan  1 10:00:00 2027\n${small}\nFrom b@example.com Fri Jan  1 11:00:00 2027\n${small}`
    const message = read(box)
    expect(message.subject).toBe('Small')
    expect(message.text.trim()).toBe('Hello')
    expect(message.isMailbox).toBe(true)
    expect(idsOf(box)).toContain('mailbox')
    const one = `From a@example.com Fri Jan  1 10:00:00 2027\n${small}\nFrom here on it is text.\n`
    expect(read(one).isMailbox).toBe(false)
    expect(read(one).text).toContain('From here on it is text.')
  })

  test('the .emlx file of Apple Mail, whose first line counts the bytes', () => {
    const message = read(`${bytesOf(small).length}\n${small}<?xml version="1.0"?><plist></plist>`)
    expect(message.subject).toBe('Small')
    expect(message.text).toBe('Hello\n')
  })

  test('a mark at the start, blank lines, UTF-16 and blanks before a colon', () => {
    expect(read(`\ufeff${small}`).subject).toBe('Small')
    expect(read(`\r\n\r\n${small}`).subject).toBe('Small')
    expect(read(small.replaceAll('\r\n', '\n')).text).toBe('Hello\n')
    expect(read(small.replace('From:', 'From :')).from).toHaveLength(1)
    const wide = Uint8Array.from([
      0xff,
      0xfe,
      ...new Uint8Array(Uint16Array.from(small, (letter) => letter.charCodeAt(0)).buffer),
    ])
    expect(read(wide).subject).toBe('Small')
  })

  test('what is no message is answered with what it is', () => {
    expect(errorOf(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]))).toBe(
      'outlook',
    )
    expect(errorOf('<!doctype html><p>A page</p>')).toBe('html')
    expect(errorOf('  \n<html><body></body></html>')).toBe('html')
    expect(errorOf('Some words that are no email.')).toBe('not-a-message')
    expect(errorOf('%PDF-1.7\n')).toBe('not-a-message')
    expect(errorOf('')).toBe('empty')
    expect(errorOf('  \r\n ')).toBe('empty')
  })

  test('25 MB is the most', () => {
    const most = new Uint8Array(EML_MOST).fill(97)
    most.set(bytesOf('From: a@example.com\n\n'))
    expect(errorOf(most)).toBeNull()
    expect(errorOf(new Uint8Array(EML_MOST + 1))).toBe('too-large')
  })

  test('headers alone are a message without a body', () => {
    const message = read('From: a@example.com\r\nSubject: Small')
    expect([message.subject, message.html, message.text]).toEqual(['Small', null, null])
    expect(idsOf('From: a@example.com\r\nSubject: Small')).toContain('no-body')
  })
})

describe('the picture of the message', () => {
  const html =
    '<img src="cid:logo@example.com"><img src=\'CID:Logo%40example.com\'><img src="cid:gone"><img src="https://example.com/a.png"><script>alert(1)</script>'
  const related = parted(
    'multipart/related',
    mail('Content-Type: text/html', '', html),
    mail(
      'Content-Type: image/png',
      'Content-ID: <logo@example.com>',
      'Content-Transfer-Encoding: base64',
      '',
      'iVBORw0KGgo=',
    ),
  )

  test('a picture inside the message is found by its id, in any spelling', () => {
    const { files } = read(related)
    expect(files[0]?.isShown).toBe(true)
    expect(emlPictureIds(html)).toEqual(new Set(['logo@example.com', 'gone']))
    expect(emlPictures(files)).toEqual(
      new Map([['logo@example.com', 'data:image/png;base64,iVBORw0KGgo=']]),
    )
  })

  test('only a picture becomes a picture', () => {
    const page = related.replace('image/png', 'text/html')
    expect(emlPictures(read(page).files).size).toBe(0)
  })
})

describe('domains in other letters', () => {
  test('the samples of RFC 3492', () => {
    expect(punycodeLetters('ihqwcrb4cv8a8dqg056pqjye')).toBe('他们为什么不说中文')
    expect(punycodeLetters('Proprostnemluvesky-uyb24dma41a')).toBe('Pročprostěnemluvíčesky')
    expect(punycodeLetters('PorqunopuedensimplementehablarenEspaol-fmd56a')).toBe(
      'PorquénopuedensimplementehablarenEspañol',
    )
    expect(punycodeLetters('-> $1.00 <--')).toBe('-> $1.00 <-')
    expect(punycodeLetters('a-\u00fc')).toBeNull()
  })

  test('a domain is shown in the letters a reader sees', () => {
    expect(domainLetters('xn--bcher-kva.example')).toEqual({
      domain: 'bücher.example',
      isForeign: true,
      isMixed: false,
    })
    expect(domainLetters('example.com')).toMatchObject({ isForeign: false })
    expect(domainLetters('xn--exmple-4nf.com')).toMatchObject({ isForeign: true, isMixed: true })
    const from = (domain: string): string => mail(`From: a@${domain}`, 'Subject: x', '', 'x')
    expect(finding(from('xn--bcher-kva.example'), 'from-foreign')?.kind).toBe('info')
    expect(finding(from('xn--exmple-4nf.com'), 'from-foreign')?.kind).toBe('warn')
  })
})

const FRAME_PROBE = `
  import { emailFrameDocument } from ${JSON.stringify(join(PRODUCT_CODE, 'lib/site-tool-email.ts'))}
  globalThis.drawnEmail = (html, pictures) => {
    const page = emailFrameDocument(html, 'light', new Map(pictures))
    const parsed = new DOMParser().parseFromString(page, 'text/html')
    const all = [...parsed.querySelectorAll('*')]
    return JSON.stringify({
      policy: parsed.head.firstElementChild.getAttribute('content'),
      tags: all.map((element) => element.localName),
      sources: [...parsed.images].map((picture) => picture.getAttribute('src')),
      outside: all.flatMap((element) =>
        element.getAttributeNames()
          .filter((name) => name !== 'title')
          .map((name) => element.getAttribute(name))
          .filter((value) => value.includes('://'))),
    })
  }
`

const frameFolder = await mkdtemp(join(tmpdir(), 'eml-viewer-'))

const framePage = async (): Promise<string> => {
  const entry = join(frameFolder, 'probe.ts')
  const page = join(frameFolder, 'page.html')
  await Bun.write(entry, FRAME_PROBE)
  const built = await Bun.build({ entrypoints: [entry], target: 'browser' })
  const code = (await built.outputs[0]?.text())?.replaceAll('</script', '<\\/script') ?? ''
  await Bun.write(page, `<!doctype html><body><script>${code}</script></body>`)
  return `file://${page}`
}

const views = await openedViews(await framePage(), frameFolder, { width: 800, height: 600 })

afterAll(() => closeViews(frameFolder))

describe.skipIf(views.length === 0)('the frame of the message, in a browser', () => {
  test('holds the pictures of the message and nothing from outside', async () => {
    const html =
      '<p>Hello</p><img src="cid:logo@example.com"><img src=\'CID:Logo%40example.com\'><img src="cid:gone"><img src="https://example.com/a.png"><script src="https://example.com/a.js"></script><iframe src="https://example.com"></iframe><a href="https://example.com/b" onclick="x()">b</a>'
    const picture = 'data:image/png;base64,iVBORw0KGgo='
    for (const { view } of views) {
      const seen = JSON.parse(
        await view.evaluate<string>(
          `drawnEmail(${JSON.stringify(html)}, ${JSON.stringify([['logo@example.com', picture]])})`,
        ),
      )
      expect(seen.policy).toContain("default-src 'none'; img-src data:;")
      expect(seen.sources.slice(0, 2)).toEqual([picture, picture])
      expect(seen.outside).toEqual([])
      expect(seen.tags).not.toContain('script')
      expect(seen.tags).not.toContain('iframe')
    }
  })
})

describe('findings', () => {
  const valuesOf = { name: 'N', domain: 'D', other: 'O', list: 'L', count: '7', size: 'S' }

  test('each one has a title and a line, with every value filled in', () => {
    const ids = Object.values<string>(EML_FINDING_IDS)
    expect(Object.keys(EML_FINDING_TEXTS).toSorted()).toEqual(ids.toSorted())
    for (const id of ids) {
      for (const text of [
        EML_FINDING_TEXTS[id].title(valuesOf),
        EML_FINDING_TEXTS[id].line(valuesOf),
      ]) {
        expect(text.length).toBeGreaterThan(8)
        expect(text).not.toMatch(/[{}]|undefined/)
      }
    }
  })

  test('what a message needs, and a sender who shows another address', () => {
    expect(idsOf('Subject: x\n\nx')).toEqual(
      expect.arrayContaining(['from-missing', 'date-missing', 'id-missing']),
    )
    expect(
      finding('From: "ada@bank.example" <a@example.com>\n\nx', 'from-name')?.values,
    ).toMatchObject({
      name: 'ada@bank.example',
      domain: 'example.com',
    })
    expect(idsOf('From: "ada@example.com" <a@mail.example.com>\n\nx')).not.toContain('from-name')
    expect(finding(headed('Reply-To: a@other.example'), 'reply-other')?.values.other).toBe(
      'other.example',
    )
    expect(idsOf(headed('Reply-To: a@help.example.com'))).not.toContain('reply-other')
  })

  test('the body: one kind only, too long for Gmail, lines past the limit', () => {
    const page = (html: string): string =>
      mail('From: a@example.com', 'Content-Type: text/html', '', html)
    expect(idsOf(page('<p>x</p>'))).toContain('html-only')
    expect(idsOf(headed())).toContain('text-only')
    const lines = `${'x'.repeat(70)}\n`
    expect(idsOf(page(lines.repeat(1400)))).not.toContain('html-large')
    expect(idsOf(page(lines.repeat(1500)))).toContain('html-large')
    expect(idsOf(mail('From: a@example.com', '', 'x'.repeat(EML_LINE_MOST)))).not.toContain(
      'lines-long',
    )
    expect(
      finding(mail('From: a@example.com', '', 'x'.repeat(EML_LINE_MOST + 1)), 'lines-long')?.values
        .count,
    ).toBe('1')
  })

  test('encrypted and signed messages, and a report that mail did not arrive', () => {
    const sealed = (type: string, body = 'x'): string[] =>
      idsOf(mail('From: a@example.com', `Content-Type: ${type}`, '', body))
    expect(sealed('application/pkcs7-mime; smime-type=enveloped-data')).toContain('sealed')
    expect(sealed('application/pkcs7-mime; smime-type=signed-data')).toContain('seal-packed')
    expect(
      sealed(
        'multipart/signed; protocol="application/pkcs7-signature"; boundary=b',
        '--b\n\nx\n--b--',
      ),
    ).toContain('seal-unchecked')
    expect(
      sealed(
        'multipart/encrypted; protocol="application/pgp-encrypted"; boundary=b',
        '--b\n\nx\n--b--',
      ),
    ).toContain('sealed')
    expect(sealed('text/plain', '-----BEGIN PGP MESSAGE-----\nx')).toContain('sealed')
    expect(
      sealed('multipart/report; report-type=delivery-status; boundary=b', '--b\n\nx\n--b--'),
    ).toContain('bounce')
  })

  test('the worst come first', () => {
    const kinds = emlInOrder(findingsOf(example('forged'))).map(({ kind }: Finding) => kind)
    const order = ['bad', 'warn', 'good', 'info']
    expect(kinds).toEqual(
      kinds.toSorted((one: string, other: string) => order.indexOf(one) - order.indexOf(other)),
    )
  })
})

describe('the numbers on the page', () => {
  test('are the ones the code keeps to', () => {
    const text = JSON.stringify(SITE_TOOL_EML_VIEWER_COPY, (_key, value) =>
      typeof value === 'function' && value.length === 0 ? value() : value,
    )
    expect(text).not.toContain('undefined')
    expect(text).toContain('Gmail refuses 54 types and Outlook blocks 133')
    expect(EML_MOST).toBe(25 * 1024 * 1024)
    expect(m['site.tools.emlViewer.limit']()).toContain('25 MB')
    expect(m['site.tools.emlViewer.errors.tooLargeLine']()).toContain('25 MB')
    expect(EML_LIMIT_TEXTS.parts()).toBe(`${EML_PARTS_MOST} parts`)
    expect(EML_LIMIT_TEXTS.depth()).toContain(`${EML_DEPTH_MOST} levels`)
    expect(EML_LIMIT_TEXTS.headers()).toContain(EML_HEADERS_MOST.toLocaleString('en'))
    expect(EML_LIMIT_TEXTS.headers()).toContain(`${EML_HOPS_MOST} Received`)
    expect(EML_LIMIT_TEXTS.text()).toBe(`${EML_TEXT_MOST / 1024 / 1024} MB of text`)
    expect(EML_FINDING_TEXTS['lines-long'].title({ count: '1' })).toContain(`${EML_LINE_MOST}`)
  })
})

describe('hostile input', () => {
  const MUCH = 5_000_000
  const LONG = 65_000
  const fill = (unit: string, size = MUCH): string =>
    unit.repeat(Math.ceil(size / unit.length)).slice(0, size)
  const inHeader = (name: string, unit: string): string =>
    mail('From: a@example.com', ...Array<string>(20).fill(`${name}: ${fill(unit, LONG)}`), '', 'x')
  const inBody = (header: string, unit: string): string =>
    `From: a@example.com\n${header}\n\n${fill(unit)}`
  const mixed = 'Content-Type: multipart/mixed; boundary=b'

  const cases: Record<string, () => string> = {
    'marks of a part': () => inBody(mixed, '--b\n'),
    'dashes in one line': () => inBody(mixed, '-'),
    'marks that almost fit': () => inBody(mixed, '--bb\n'),
    'parts inside parts': () => inBody(mixed, `--b\n${mixed}\n\n`),
    'headers and no end': () => `From: a@example.com\n${fill('X-A: b\n')}`,
    'one folded header': () => `From: a@example.com\nSubject: x${fill('\n a')}`,
    'thousands of programs': () =>
      inBody(
        mixed,
        '--b\nContent-Type: application/octet-stream; name="a.exe"\nContent-Transfer-Encoding: base64\n\nTVqQ\n',
      ),
    'base64 with stray letters': () => inBody('Content-Transfer-Encoding: base64', '!A'),
    'quoted-printable of marks': () => inBody('Content-Transfer-Encoding: quoted-printable', '='),
    'quoted-printable of blanks': () => inBody('Content-Transfer-Encoding: quoted-printable', '= '),
    'flowed text': () => inBody('Content-Type: text/plain; format=flowed', 'a \n'),
    'flowed quotes': () => inBody('Content-Type: text/plain; format=flowed', '>'),
    'a mailbox of first lines': () => `From a\nFrom: a@example.com\n\n${fill('From a b c d\n\n')}`,
    'open brackets in To': () => inHeader('To', '<'),
    'open quotes in To': () => inHeader('To', '"'),
    'open notes in To': () => inHeader('To', '('),
    'a route without an end': () => inHeader('To', '<@a,'),
    'a route of brackets': () => `From: a@example.com\nTo: <@${fill('[a]', LONG)}\n\nx`,
    'many addresses': () => inHeader('To', 'a@b,'),
    'a name full of addresses': () => `From: "${fill('a@a.', LONG)}" <a@example.com>\n\nx`,
    'encoded words': () => inHeader('Subject', '=?utf-8?q?a?= '),
    'encoded words with no end': () => inHeader('Subject', '=?utf-8?q?'),
    'pieces of a parameter': () =>
      mail('From: a@example.com', `Content-Type: text/plain; ${fill('a*0*=x;', LONG)}`, '', 'x'),
    'words of a route': () => inHeader('Received', 'from '),
    'addresses in a route': () => inHeader('Received', '1.2.3.4 '),
    'dates in a route': () => inHeader('Received', '; Fri, 1 Jan 2027 '),
    'results with no method': () => inHeader('Authentication-Results', '='),
    'results with open quotes': () => inHeader('Authentication-Results', 'x; dkim=pass header.d="'),
    'tags of a signature': () => inHeader('DKIM-Signature', 'd=a;h=a:b:c;bh=x;a=rsa-sha256;'),
    'ways to leave': () => inHeader('List-Unsubscribe', '<'),
    'links in a page': () =>
      inBody('Content-Type: text/html', '<a href="https://a.example">https://b.example</a>'),
    'pictures in a page': () => inBody('Content-Type: text/html', '<img src="cid:a">'),
    'a long file name': () =>
      mail(`Content-Type: application/pdf; name="${fill('a/', LONG)}"`, 'From: a@b', '', 'x'),
    'nothing but zeros': () => fill('\0'),
  }

  for (const [name, make] of Object.entries(cases)) {
    test(`${name} is read within a second`, () => {
      const bytes = bytesOf(make())
      const start = performance.now()
      const { message } = emlRead(bytes, false)
      if (message) {
        emlReport(message)
        emlProperties(message)
        emlHeaderRows(message.headers, 'x')
        emlRouteLine(message.hops)
        emlPictures(message.files)
        for (const { results } of message.checks) results.forEach(emlResultText)
      }
      expect(performance.now() - start).toBeLessThan(1000)
    })
  }

  test('bytes at random never throw', () => {
    let seed = 7
    const next = (): number => {
      seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
      return seed
    }
    const whole = bytesOf(example('order'))
    for (let round = 0; round < 300; round += 1) {
      const broken = whole.slice(0, next() % whole.length)
      for (let change = 0; change < 20 && broken.length > 0; change += 1) {
        broken[next() % broken.length] = next() % 256
      }
      const { message } = emlRead(broken, false)
      if (message) expect(emlReport(message).findings.length).toBeGreaterThan(0)
    }
  })
})
