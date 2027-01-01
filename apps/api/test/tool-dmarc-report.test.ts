import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { deflateRawSync, gzipSync } from 'node:zlib'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const { dmarcBudget } = await import(join(PRODUCT_CODE, 'lib/dmarc-files'))
const { dmarcViewOf, reportsInFile, reportsInText } = await import(
  join(PRODUCT_CODE, 'lib/dmarc-report')
)
const { dmarcFindings } = await import(join(PRODUCT_CODE, 'lib/dmarc-findings'))
const { dmarcCsvRows, dmarcFileLine, dmarcLookupAddress, dmarcRowsShown } = await import(
  join(PRODUCT_CODE, 'lib/dmarc-rows')
)
const { dmarcDayRange, dmarcList, dmarcShare } = await import(join(PRODUCT_CODE, 'lib/dmarc-text'))
const { readXml, xmlLineAt } = await import(join(PRODUCT_CODE, 'lib/plain-xml'))
const { DMARC_EXAMPLE_NEW, DMARC_EXAMPLE_OLD } = await import(
  join(PRODUCT_CODE, 'constants/dmarc-report-examples')
)
const { DMARC_FILE_ERRORS, DMARC_MAX_BYTES, DMARC_MAX_FILES, DMARC_ROW_KINDS } = await import(
  join(PRODUCT_CODE, 'constants/dmarc-report')
)
const {
  SITE_TOOL_DMARC_CSV_COLUMNS,
  SITE_TOOL_DMARC_EXAMPLES,
  SITE_TOOL_DMARC_FILTERS,
  SITE_TOOL_DMARC_REPORT_VIEWER_COPY,
} = await import(join(PRODUCT_CODE, 'constants/site-tool-dmarc-report-viewer'))
const { csvOf } = await import(resolve(PRODUCT_CODE, '../ui/lib/csv'))

const encode = (text: string) => new TextEncoder().encode(text)

const open = (bytes: Uint8Array, budget = dmarcBudget()) => reportsInFile(bytes, budget)

const littleEndian = (size: number, value: number) => {
  const bytes = Buffer.alloc(size)
  if (size === 2) bytes.writeUInt16LE(value)
  else bytes.writeUInt32LE(value)
  return bytes
}

const zipOf = (
  files: { name: string; content: Uint8Array | string; stored?: boolean; locked?: boolean }[],
  given: { comment?: string; prefix?: string; method?: number } = {},
) => {
  const parts: Buffer[] = [Buffer.from(given.prefix ?? '')]
  const entries: Buffer[] = []
  let offset = 0
  for (const { name, content, stored, locked } of files) {
    const plain = Buffer.from(content)
    const packed = stored ? plain : deflateRawSync(plain)
    const method = given.method ?? (stored ? 0 : 8)
    const label = Buffer.from(name)
    const local = Buffer.concat([
      littleEndian(4, 0x04034b50),
      littleEndian(2, 20),
      littleEndian(2, 8),
      littleEndian(2, method),
      Buffer.alloc(4),
      Buffer.alloc(12),
      littleEndian(2, label.length),
      littleEndian(2, 4),
      label,
      Buffer.alloc(4),
    ])
    entries.push(
      Buffer.concat([
        littleEndian(4, 0x02014b50),
        littleEndian(2, 20),
        littleEndian(2, 20),
        littleEndian(2, locked ? 1 : 8),
        littleEndian(2, method),
        Buffer.alloc(8),
        littleEndian(4, packed.length),
        littleEndian(4, plain.length),
        littleEndian(2, label.length),
        Buffer.alloc(4),
        Buffer.alloc(8),
        littleEndian(4, offset),
        label,
      ]),
    )
    parts.push(local, packed)
    offset += local.length + packed.length
  }
  const directory = Buffer.concat(entries)
  const comment = Buffer.from(given.comment ?? '')
  return new Uint8Array(
    Buffer.concat([
      ...parts,
      directory,
      littleEndian(4, 0x06054b50),
      Buffer.alloc(4),
      littleEndian(2, files.length),
      littleEndian(2, files.length),
      littleEndian(4, directory.length),
      littleEndian(4, offset),
      littleEndian(2, comment.length),
      comment,
    ]),
  )
}

const RFC9990_SAMPLE = `<feedback xmlns="urn:ietf:params:xml:ns:dmarc-2.0">
  <version>1.0</version>
  <report_metadata>
    <org_name>Sample Reporter</org_name>
    <email>report_sender@example-reporter.com</email>
    <extra_contact_info>...</extra_contact_info>
    <report_id>3v98abbp8ya9n3va8yr8oa3ya</report_id>
    <date_range>
      <begin>302832000</begin>
      <end>302918399</end>
    </date_range>
    <generator>Example DMARC Aggregate Reporter v1.2</generator>
  </report_metadata>
  <policy_published>
    <domain>example.com</domain>
    <p>quarantine</p>
    <sp>none</sp>
    <np>none</np>
    <testing>n</testing>
    <discovery_method>treewalk</discovery_method>
  </policy_published>
  <record>
    <row>
      <source_ip>192.0.2.123</source_ip>
      <count>123</count>
      <policy_evaluated>
        <disposition>pass</disposition>
        <dkim>pass</dkim>
        <spf>fail</spf>
      </policy_evaluated>
    </row>
    <identifiers>
      <envelope_from>example.com</envelope_from>
      <header_from>example.com</header_from>
    </identifiers>
    <auth_results>
      <dkim>
        <domain>example.com</domain>
        <result>pass</result>
        <selector>abc123</selector>
      </dkim>
      <spf>
        <domain>example.com</domain>
        <result>fail</result>
      </spf>
    </auth_results>
  </record>
</feedback>`

const PREFIXED = `<?xml version="1.0"?>
<d:feedback xmlns:d="urn:ietf:params:xml:ns:dmarc-2.0" xmlns:ext="https://reports.example/ns">
  <d:report_metadata>
    <d:org_name>Prefixed Reporter</d:org_name>
    <d:report_id>p-1</d:report_id>
    <ext:org_name>Not the name</ext:org_name>
    <d:date_range><d:begin>1798588800</d:begin><d:end>1798675199</d:end></d:date_range>
  </d:report_metadata>
  <d:policy_published>
    <d:domain>example.org</d:domain><d:p>reject</d:p><d:testing>y</d:testing>
    <d:discovery_method>psl</d:discovery_method>
  </d:policy_published>
  <d:extension><ext:arc-override>never</ext:arc-override></d:extension>
  <d:record>
    <d:row>
      <d:source_ip>2001:DB8::1</d:source_ip><d:count>7</d:count>
      <d:policy_evaluated>
        <d:disposition>none</d:disposition><d:dkim>fail</d:dkim><d:spf>fail</d:spf>
        <d:reason><d:type>policy_test_mode</d:type></d:reason>
      </d:policy_evaluated>
    </d:row>
    <d:identifiers><d:header_from>News.Example.ORG.</d:header_from><d:envelope_from/></d:identifiers>
    <d:auth_results>
      <ext:dkim><ext:domain>example.org</ext:domain><ext:result>pass</ext:result></ext:dkim>
    </d:auth_results>
    <ext:arc-results><ext:arc-result>pass</ext:arc-result></ext:arc-results>
  </d:record>
</d:feedback>`

describe('the old form of RFC 7489', () => {
  test('the first example adds up to what the page says about it', () => {
    const { reports, error } = reportsInText(DMARC_EXAMPLE_OLD)
    expect(error).toBeNull()
    const view = dmarcViewOf(reports)
    expect(view.messages).toBe(2111)
    expect(view.passing).toBe(1885)
    expect(dmarcShare(view.passing, view.messages)).toBe('89.2%')
    expect(view.quarantined + view.rejected).toBe(0)
    expect(dmarcDayRange(view.begin, view.end)).toBe('Dec 29, 2026')
    expect(view.rows.map(({ address, count, kind }: any) => [address, count, kind])).toEqual([
      ['203.0.113.10', 1840, DMARC_ROW_KINDS.BOTH],
      ['198.51.100.24', 212, DMARC_ROW_KINDS.UNALIGNED],
      ['192.0.2.77', 36, DMARC_ROW_KINDS.DKIM_ONLY],
      ['192.0.2.200', 14, DMARC_ROW_KINDS.NEITHER],
      ['2001:db8::25', 9, DMARC_ROW_KINDS.SPF_ONLY],
    ])
    expect(dmarcFindings(view).map(({ id, kind }: any) => [id, kind])).toEqual([
      ['advice-example.com', 'warn'],
      ['neither', 'bad'],
      ['unaligned', 'bad'],
      ['spf-only', 'warn'],
      ['forwarded', 'info'],
    ])
  })

  test('a pass for another domain is told apart from a pass that counts', () => {
    const view = dmarcViewOf(reportsInText(DMARC_EXAMPLE_OLD).reports)
    const [both, service] = view.rows
    expect(both.dkim).toMatchObject({ state: 'aligned', domain: 'example.com', detail: 's1' })
    expect(both.spf).toMatchObject({ state: 'aligned', domain: 'bounce.example.com' })
    expect(service.dkim).toMatchObject({ state: 'other-domain', domain: 'newsletter.example' })
    expect(service.spf).toMatchObject({ state: 'other-domain' })
    const line = dmarcFindings(view).find(({ id }: any) => id === 'unaligned').line
    expect(line).toContain('bounces.newsletter.example and newsletter.example')
  })

  test('a namespace of the first drafts, missing optional parts and odd values are read', () => {
    const text = `<feedback xmlns="http://dmarc.org/dmarc-xml/0.1">
      <report_metadata xmlns=""><org_name>AT&amp;T &#x26; R&#38;D</org_name></report_metadata>
      <policy_published><domain>EXAMPLE.com.</domain><p>reject</p><pct>25</pct></policy_published>
      <record><row><source_ip> 192.0.2.9 </source_ip><count>12x</count></row></record>
      <record><row><source_ip>192.0.2.8</source_ip><count>3</count><policy_evaluated>
        <disposition>REJECT</disposition><dkim>fail</dkim><spf>fail</spf>
      </policy_evaluated></row><identifiers><header_from>example.com</header_from></identifiers>
      </record>
    </feedback>`
    const { reports, error } = reportsInText(text)
    expect(error).toBeNull()
    const [report] = reports
    expect(report).toMatchObject({
      form: 'rfc7489',
      reporter: 'AT&T & R&D',
      reportId: '',
      begin: null,
      end: null,
      policy: { domain: 'example.com', policy: 'reject', percent: '25', testing: '' },
    })
    expect(report.records.map(({ address, count }: any) => [address, count])).toEqual([
      ['192.0.2.9', 0],
      ['192.0.2.8', 3],
    ])
    const view = dmarcViewOf(reports)
    expect(view.rejected).toBe(3)
    expect(dmarcDayRange(view.begin, view.end)).toBe('Not named')
    const ids = dmarcFindings(view).map(({ id }: any) => id)
    expect(ids).toEqual(['advice-example.com', 'percent-example.com', 'neither'])
  })

  test('a count in milliseconds and a report of several days', () => {
    const text = `<feedback><report_metadata><date_range><begin>1798502400000</begin>
      <end>1798675200000</end></date_range></report_metadata>
      <policy_published><domain>example.com</domain></policy_published></feedback>`
    const view = dmarcViewOf(reportsInText(text).reports)
    expect(dmarcDayRange(view.begin, view.end)).toBe('Dec 29, 2026 to Dec 30, 2026')
    expect(view.domains[0].days).toBe(2)
    expect(dmarcFindings(view)[0].id).toBe('advice-example.com')
    expect(dmarcFindings(view)[0].title).toBe('example.com: no messages in these reports')
  })
})

describe('the new form of RFC 9990', () => {
  test("the sample of the standard's appendix B", () => {
    const { reports, error } = reportsInText(RFC9990_SAMPLE)
    expect(error).toBeNull()
    expect(reports[0]).toMatchObject({
      form: 'rfc9990',
      reporter: 'Sample Reporter',
      reportId: '3v98abbp8ya9n3va8yr8oa3ya',
      begin: 302832000,
      end: 302918399,
      generator: 'Example DMARC Aggregate Reporter v1.2',
      policy: {
        domain: 'example.com',
        policy: 'quarantine',
        subdomains: 'none',
        missing: 'none',
        percent: '',
        testing: 'n',
        discovery: 'treewalk',
      },
    })
    const view = dmarcViewOf(reports)
    expect(view.messages).toBe(123)
    expect(view.passing).toBe(123)
    expect(view.rows[0]).toMatchObject({
      address: '192.0.2.123',
      disposition: 'none',
      kind: 'dkim-only',
      dkim: { state: 'aligned', domain: 'example.com', detail: 'abc123' },
      spf: { state: 'failed', result: 'fail' },
    })
  })

  test('a prefix, elements of an extension and test mode', () => {
    const { reports, error } = reportsInText(PREFIXED)
    expect(error).toBeNull()
    expect(reports[0]).toMatchObject({
      form: 'rfc9990',
      reporter: 'Prefixed Reporter',
      policy: { domain: 'example.org', policy: 'reject', testing: 'y', discovery: 'psl' },
    })
    expect(reports[0].records[0]).toMatchObject({
      address: '2001:db8::1',
      count: 7,
      from: 'news.example.org',
      envelopeFrom: '',
      signatures: [],
      reasons: [{ type: 'policy_test_mode', comment: '' }],
    })
    const ids = dmarcFindings(dmarcViewOf(reports)).map(({ id }: any) => id)
    expect(ids).toEqual(['advice-example.org', 'testing-example.org', 'neither', 'override'])
  })

  test('the second example: a mailing list is not taken for a service', () => {
    const view = dmarcViewOf(reportsInText(DMARC_EXAMPLE_NEW).reports)
    expect([view.messages, view.passing, view.quarantined, view.rejected]).toEqual([
      1141, 960, 159, 0,
    ])
    expect(dmarcShare(view.passing, view.messages)).toBe('84.1%')
    expect(view.rows.map(({ kind }: any) => kind)).toEqual([
      DMARC_ROW_KINDS.BOTH,
      DMARC_ROW_KINDS.UNALIGNED,
      DMARC_ROW_KINDS.NEITHER,
      DMARC_ROW_KINDS.CHANGED,
    ])
    const override = dmarcFindings(view).find(({ id }: any) => id === 'override')
    expect(override.line).toContain('mailing list (22)')
  })

  test('every example of the page is read without an error', () => {
    for (const { texts } of SITE_TOOL_DMARC_EXAMPLES) {
      const { reports, error } = reportsInText(texts.join(''))
      expect(error).toBeNull()
      expect(reports).toHaveLength(texts.length)
    }
  })
})

describe('several reports', () => {
  test('add up into one view, with the newest policy and a note that it changed', () => {
    const { reports } = reportsInText(`${DMARC_EXAMPLE_OLD}\n${DMARC_EXAMPLE_NEW}`)
    const view = dmarcViewOf(reports)
    expect(view.messages).toBe(2111 + 1141)
    expect(view.rows[0]).toMatchObject({
      address: '203.0.113.10',
      count: 2800,
      reporters: ['First Mailbox Provider', 'Second Mailbox Provider'],
    })
    expect(view.domains).toHaveLength(1)
    expect(view.domains[0]).toMatchObject({ changed: true, days: 2, failing: 226 + 181 })
    expect(view.domains[0].policy.policy).toBe('quarantine')
    const counts = view.rows.map(({ count }: any) => count)
    expect(counts).toEqual(counts.toSorted((left: number, right: number) => right - left))
  })

  test('one record seen by an old and a new reporter is not called a change', () => {
    const changed = (left: string, right: string) => dmarcViewOf([
      ...reportsInText(left).reports,
      ...reportsInText(right).reports,
    ]).domains[0].changed
    const old = (policy: string) =>
      `<feedback><report_metadata><report_id>1</report_id></report_metadata><policy_published>
      <domain>example.com</domain>${policy}</policy_published></feedback>`
    const fresh = (policy: string, id = '2') =>
      `<feedback xmlns="urn:ietf:params:xml:ns:dmarc-2.0"><report_metadata><report_id>${id}</report_id>
      </report_metadata><policy_published><domain>example.com</domain>${policy}</policy_published>
      </feedback>`
    const reject = '<p>reject</p><np>reject</np><testing>n</testing>'
    expect(changed(old('<p>reject</p><sp>reject</sp><pct>100</pct>'), fresh(reject))).toBeFalse()
    expect(changed(fresh(reject), old('<p>reject</p><sp>reject</sp>'))).toBeFalse()
    expect(changed(fresh(reject), fresh('<p>reject</p>', '3'))).toBeFalse()
    expect(changed(old('<p>reject</p><sp>none</sp>'), fresh(reject))).toBeTrue()
    expect(changed(fresh(reject), fresh('<p>reject</p><testing>y</testing>', '3'))).toBeTrue()
    expect(changed(fresh(reject), fresh('<p>reject</p><np>none</np>', '3'))).toBeTrue()
  })

  test('the same report opened twice is counted once', () => {
    const { reports } = reportsInText(DMARC_EXAMPLE_OLD)
    const view = dmarcViewOf([...reports, ...reportsInText(DMARC_EXAMPLE_OLD).reports])
    expect(view.messages).toBe(2111)
    expect(view.repeated).toBe(1)
    expect(dmarcFindings(view).at(-1).title).toBe('1 report was opened twice')
  })

  test('two domains each get their own advice', () => {
    const other = DMARC_EXAMPLE_OLD.replaceAll('example.com', 'example.net').replace(
      '7391046528817442',
      'another',
    )
    const view = dmarcViewOf([
      ...reportsInText(DMARC_EXAMPLE_NEW).reports,
      ...reportsInText(other).reports,
    ])
    expect(view.domains.map(({ domain, advice }: any) => [domain, advice])).toEqual([
      ['example.net', 'none-failing'],
      ['example.com', 'quarantine-failing'],
    ])
  })
})

describe('the policy a report speaks for', () => {
  const clean = (policy: string, more = '') =>
    dmarcViewOf(
      reportsInText(`<feedback><policy_published><domain>example.com</domain><p>${policy}</p>${more}
        </policy_published><record><row><source_ip>203.0.113.10</source_ip><count>5</count>
        <policy_evaluated><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row></record>
        </feedback>`).reports,
    )

  test('nothing fails', () => {
    expect(clean('none').domains[0].advice).toBe('none-clean')
    expect(clean('quarantine').domains[0].advice).toBe('quarantine-clean')
    expect(clean('reject').domains[0].advice).toBe('reject-clean')
    expect(clean('').domains[0].advice).toBe('none-clean')
  })

  test('no advice names the pct tag, which the new standard removed', () => {
    for (const policy of ['none', 'quarantine', 'reject']) {
      for (const { title, line } of dmarcFindings(clean(policy))) {
        expect(`${title} ${line}`).not.toContain('pct')
      }
    }
    expect(dmarcFindings(clean('none', '<pct>100</pct>'))).toHaveLength(1)
  })

  test('the two tags only one standard knows are explained for both kinds of receiver', () => {
    const lineOf = (more: string, id: string, policy = 'reject') =>
      dmarcFindings(clean(policy, more)).find((entry: any) => entry.id === `${id}-example.com`)?.line
    expect(lineOf('<pct>25</pct>', 'percent')).toContain('apply the policy to all mail that fails')
    expect(lineOf('<pct>25</pct>', 'percent')).toContain('Older ones apply it to about 25%')
    expect(lineOf('<testing>y</testing>', 'testing')).toContain('Older ones do not know the tag')
    expect(lineOf('<pct>25</pct>', 'percent', 'none')).toBeUndefined()
    expect(lineOf('<testing>y</testing>', 'testing', 'none')).toBeUndefined()
    expect(lineOf('<testing>n</testing>', 'testing')).toBeUndefined()
    expect(dmarcFindings(clean('quarantine'))[0].line).toContain('Older ones ignore the tag')
  })

  test('a pass for a subdomain under a strict record is no service of somebody else', () => {
    const related = (modes: string) =>
      dmarcFindings(
        dmarcViewOf(
          reportsInText(`<feedback><policy_published><domain>example.com</domain>${modes}<p>none</p>
          </policy_published><record><row><source_ip>203.0.113.10</source_ip><count>5</count>
          <policy_evaluated><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row><identifiers>
          <header_from>example.com</header_from></identifiers><auth_results><dkim>
          <domain>other.example</domain><result>pass</result></dkim><dkim>
          <domain>mail.example.com</domain><result>pass</result></dkim></auth_results></record>
          </feedback>`).reports,
        ),
      )
        .slice(1)
        .map(({ id, line }: any) => [id, line.includes('mail.example.com')])
    expect(related('<adkim>s</adkim>')).toEqual([['strict', true]])
    expect(related('<aspf>s</aspf>')).toEqual([['unaligned', true]])
    expect(related('')).toEqual([['unaligned', true]])
  })

  test('a signature in the own name that did not pass is named, whatever the result is called', () => {
    for (const result of ['fail', 'permerror', 'temperror', 'neutral', 'policy', 'invalid']) {
      const view = dmarcViewOf(
        reportsInText(`<feedback><policy_published><domain>example.com</domain><p>none</p>
        </policy_published><record><row><source_ip>203.0.113.10</source_ip><count>5</count></row>
        <identifiers><header_from>example.com</header_from></identifiers><auth_results><dkim>
        <domain>example.com</domain><result>${result}</result></dkim></auth_results></record>
        </feedback>`).reports,
      )
      expect(view.rows[0].kind).toBe(DMARC_ROW_KINDS.CHANGED)
      expect(dmarcFindings(view)[1].line).toContain('check that the key in your DNS')
    }
  })

  test('open subdomains are named, unless np covers the made-up ones', () => {
    const ids = (more: string) => dmarcFindings(clean('reject', more)).map(({ id }: any) => id)
    expect(ids('<sp>none</sp>')).toContain('subdomains-example.com')
    expect(ids('<sp>none</sp><np>reject</np>')).not.toContain('subdomains-example.com')
    expect(ids('')).not.toContain('subdomains-example.com')
  })
})

describe('files as they come', () => {
  test('plain, with a byte order mark, as UTF-16 and in a named encoding', async () => {
    expect((await open(encode(DMARC_EXAMPLE_OLD))).reports).toHaveLength(1)
    expect((await open(encode(`\uFEFF${DMARC_EXAMPLE_OLD}`))).reports).toHaveLength(1)
    const wide = new Uint8Array(Buffer.from(`\uFEFF${DMARC_EXAMPLE_OLD}`, 'utf16le'))
    expect((await open(wide)).reports).toHaveLength(1)
    const latin = Buffer.from(
      `<?xml version="1.0" encoding="ISO-8859-1"?>${RFC9990_SAMPLE.replace('Sample Reporter', 'Empf\u00e4nger')}`,
      'latin1',
    )
    expect((await open(new Uint8Array(latin))).reports[0].reporter).toBe('Empf\u00e4nger')
  })

  test('gzip, and gzip in gzip', async () => {
    const packed = new Uint8Array(gzipSync(DMARC_EXAMPLE_NEW))
    expect((await open(packed)).reports).toHaveLength(1)
    expect((await open(new Uint8Array(gzipSync(packed)))).reports).toHaveLength(1)
  })

  test('zip: packed, stored, with a comment, with something before it, with many files', async () => {
    const one = { name: 'a!example.com!1!2.xml', content: DMARC_EXAMPLE_OLD }
    expect((await open(zipOf([one]))).reports).toHaveLength(1)
    expect((await open(zipOf([{ ...one, stored: true }]))).reports).toHaveLength(1)
    expect((await open(zipOf([one], { comment: 'PK\u0005\u0006 and more' }))).reports).toHaveLength(1)
    const mixed = await open(
      zipOf([
        one,
        { name: '__MACOSX/._a.xml', content: 'x' },
        { name: 'folder/', content: '', stored: true },
        { name: 'read me.txt', content: 'hello' },
        { name: 'folder/b.xml.gz', content: gzipSync(DMARC_EXAMPLE_NEW), stored: true },
        { name: 'c.xml', content: '<feedback' },
      ]),
    )
    expect(mixed.reports).toHaveLength(2)
    expect(mixed.error).toBe(DMARC_FILE_ERRORS.CUT_OFF)
    expect(dmarcFileLine({ id: '1', name: 'x', ...mixed })).toStartWith(
      '2 reports, 3,252 messages. One file in it could not be read: The report ends in the middle',
    )
  })

  test('an email with the report attached, also inside a forwarded one', async () => {
    const attached = gzipSync(DMARC_EXAMPLE_NEW).toString('base64').replace(/(.{76})/g, '$1\r\n')
    const email = [
      'Received: from mail.example.net',
      'From: reports@second-provider.example',
      'Subject: Report Domain: example.com',
      'Content-Type: multipart/mixed;',
      '\tboundary="b1"',
      '',
      '--b1',
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from('<p>This is a DMARC report.</p>').toString('base64'),
      '--b1',
      'Content-Type: application/gzip; name="r.xml.gz"',
      'Content-Transfer-Encoding:',
      ' base64',
      '',
      attached,
      '--b1--',
      '',
    ].join('\r\n')
    expect((await open(encode(email))).reports).toHaveLength(1)
    const forwarded = `Subject: Fwd\r\nContent-Type: multipart/mixed; boundary=x\r\n\r\n--x\r\nContent-Type: message/rfc822\r\n\r\n${email}\r\n--x--`
    expect((await open(encode(forwarded))).reports).toHaveLength(1)
    const whole = `From: a@b.example\r\nContent-Type: application/zip\r\nContent-Transfer-Encoding: base64\r\n\r\n${Buffer.from(zipOf([{ name: 'r.xml', content: DMARC_EXAMPLE_OLD }])).toString('base64')}`
    expect((await open(encode(whole))).reports).toHaveLength(1)
    const quoted = `From: a@b.example\nContent-Type: text/xml\nContent-Transfer-Encoding: quoted-printable\n\n${DMARC_EXAMPLE_OLD.replaceAll('=', '=3D').replace('<record>', '<rec=\nord>')}`
    expect((await open(encode(quoted))).reports).toHaveLength(1)
  })

  test('what is no report says what it is', async () => {
    const error = async (content: Uint8Array | string) =>
      (await open(typeof content === 'string' ? encode(content) : content)).error
    expect(await error('')).toBe(DMARC_FILE_ERRORS.EMPTY)
    expect(await error(' \n ')).toBe(DMARC_FILE_ERRORS.EMPTY)
    expect(await error('hello')).toBe(DMARC_FILE_ERRORS.NOT_A_REPORT)
    expect(await error(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(
      DMARC_FILE_ERRORS.NOT_A_REPORT,
    )
    expect(await error('<html><body>no</body></html>')).toBe(DMARC_FILE_ERRORS.OTHER_XML)
    expect(await error('<feedback></feedback>')).toBe(DMARC_FILE_ERRORS.OTHER_XML)
    expect(await error('<!DOCTYPE html><html></html>')).toBe(DMARC_FILE_ERRORS.ENTITIES)
    expect(await error('{"organization-name":"Example","policies":[]}')).toBe(
      DMARC_FILE_ERRORS.TLS_REPORT,
    )
    expect(await error(new Uint8Array(gzipSync('{"report-id":"x"}')))).toBe(
      DMARC_FILE_ERRORS.TLS_REPORT,
    )
    expect(await error('From: a@b.example\nSubject: hi\n\nhello')).toBe(
      DMARC_FILE_ERRORS.EMAIL_WITHOUT,
    )
    expect(
      await error(
        'From: a@b.example\nContent-Type: multipart/report; boundary=x\n\n--x\nContent-Type: message/feedback-report\n\nFeedback-Type: auth-failure\n--x--',
      ),
    ).toBe(DMARC_FILE_ERRORS.FAILURE_REPORT)
    expect(await error(new Uint8Array(gzipSync(DMARC_EXAMPLE_OLD).subarray(0, 200)))).toBe(
      DMARC_FILE_ERRORS.DAMAGED,
    )
    const zip = zipOf([{ name: 'r.xml', content: DMARC_EXAMPLE_OLD }])
    expect(await error(zip.subarray(0, zip.length - 40))).toBe(DMARC_FILE_ERRORS.DAMAGED)
    expect(await error(zipOf([{ name: 'r.xml', content: 'x', locked: true }]))).toBe(
      DMARC_FILE_ERRORS.LOCKED,
    )
    expect(await error(zipOf([{ name: 'r.xml', content: 'x' }], { method: 14 }))).toBe(
      DMARC_FILE_ERRORS.ZIP_KIND,
    )
    expect(await error(zipOf([{ name: 'r.txt', content: 'x' }]))).toBe(
      DMARC_FILE_ERRORS.ZIP_WITHOUT,
    )
    expect(await error(zipOf([]))).toBe(DMARC_FILE_ERRORS.ZIP_WITHOUT)
  })

  test('a cut or broken report names the line', async () => {
    const cut = DMARC_EXAMPLE_OLD.slice(0, DMARC_EXAMPLE_OLD.indexOf('<sp>') + 8)
    const read = await open(encode(cut))
    expect(read).toMatchObject({ error: DMARC_FILE_ERRORS.CUT_OFF, line: 18, reports: [] })
    expect(dmarcFileLine({ id: '1', name: 'x', ...read })).toContain('at line 18')
    const broken = await open(encode('<feedback>\n<record>\n</row>\n</feedback>'))
    expect(broken).toMatchObject({ error: DMARC_FILE_ERRORS.BROKEN, line: 3 })
  })

  test('the limits hold: unpacked size, a bomb of zeros, the number of files', async () => {
    const small = { ...dmarcBudget(), bytes: 1000 }
    expect((await open(new Uint8Array(gzipSync(DMARC_EXAMPLE_OLD)), small)).error).toBe(
      DMARC_FILE_ERRORS.UNPACKS_TOO_BIG,
    )
    const begun = performance.now()
    const bomb = new Uint8Array(gzipSync(Buffer.alloc(DMARC_MAX_BYTES * 4)))
    expect(bomb.length).toBeLessThan(1_000_000)
    expect((await open(bomb)).error).toBe(DMARC_FILE_ERRORS.UNPACKS_TOO_BIG)
    expect((await open(zipOf([{ name: 'b.xml', content: Buffer.alloc(DMARC_MAX_BYTES * 2) }]))).error)
      .toBe(DMARC_FILE_ERRORS.UNPACKS_TOO_BIG)
    expect(performance.now() - begun).toBeLessThan(5000)
    const many = Array.from({ length: DMARC_MAX_FILES + 3 }, (_unused, index) => ({
      name: `${index}.xml`,
      content: RFC9990_SAMPLE.replace('3v98abbp8ya9n3va8yr8oa3ya', `id-${index}`),
    }))
    const read = await open(zipOf(many))
    expect(read.error).toBe(DMARC_FILE_ERRORS.TOO_MANY)
    expect(read.reports).toHaveLength(DMARC_MAX_FILES - 1)
  })
})

describe('the small XML reader', () => {
  test('reads comments, CDATA, instructions, entities and quotes in attributes', () => {
    const { root, error } = readXml(
      `<?xml version="1.0"?><!-- a > b --><a x='>' y="'"><!-- <b> --><b><![CDATA[1 < 2 & 3]]></b><c>&lt;&#65;&#x42;&apos;</c><d/></a> after`,
    )
    expect(error).toBeNull()
    expect(root.children.map(({ name, text }: any) => [name, text])).toEqual([
      ['b', '1 < 2 & 3'],
      ['c', "<AB'"],
      ['d', ''],
    ])
  })

  test('refuses a document type, entities of its own and deep nesting', () => {
    expect(readXml('<!DOCTYPE a [<!ENTITY b "c">]><a>&b;</a>').error).toBe('doctype')
    expect(readXml('<a>&xxe;</a>').error).toBe('entity')
    expect(readXml('<a>'.repeat(40)).error).toBe('too-deep')
    expect(readXml('<a>Fish & chips</a>').root.text).toBe('Fish & chips')
    expect(readXml('<a>&#0;&#xD800;&#x110000;</a>').root.text).toBe('\uFFFD\uFFFD\uFFFD')
  })

  test('names where it breaks', () => {
    for (const broken of ['<a></b>', '<a b></a>', '<a b=c></a>', '<1/>', '<a></a', '<a', '<']) {
      expect(readXml(broken).root).toBeNull()
      expect(['broken', 'cut-off']).toContain(readXml(broken).error)
    }
    expect(xmlLineAt('a\nb\nc', 4)).toBe(3)
  })

  test('long hostile input ends within a second', async () => {
    const size = 4_000_000
    const inputs = [
      '&'.repeat(size),
      '<'.repeat(size),
      '<a>'.repeat(size / 4),
      `<feedback>${'<record></record>'.repeat(size / 17)}</feedback>`,
      `<feedback ${'a="b" '.repeat(size / 6)}`,
      `<feedback ${'xmlns:a="b" '.repeat(50_000)}>${'<x xmlns:b="c"/>'.repeat(200_000)}</feedback>`,
      `<feedback><policy_published><domain>${'a.'.repeat(size / 2)}</domain></policy_published></feedback>`,
      '<!--'.repeat(size / 4),
      ' '.repeat(size),
      'From: a\n'.repeat(size / 8),
      `From: a\n\n${'--\n'.repeat(size / 3)}`,
      `Content-Type: x\nContent-Transfer-Encoding: base64\n\n${'A\n'.repeat(size / 2)}`,
      '{'.repeat(size),
      `<feedback><policy_published><domain>a.b</domain><adkim>s</adkim></policy_published>${Array.from(
        { length: 20_000 },
        (_unused, index) =>
          `<record><row><source_ip>${index}</source_ip><count>1</count></row><identifiers><header_from>a.b</header_from></identifiers><auth_results><dkim><domain>c.a.b</domain><result>pass</result></dkim></auth_results></record>`,
      ).join('')}</feedback>`,
    ]
    for (const input of inputs) {
      const begun = performance.now()
      const { reports } = await open(encode(input))
      if (reports.length > 0) dmarcFindings(dmarcViewOf(reports))
      expect(performance.now() - begun).toBeLessThan(1000)
    }
  })
})

describe('the table and the file people save', () => {
  const view = dmarcViewOf(reportsInText(DMARC_EXAMPLE_OLD).reports)

  test('filters and searches', () => {
    const count = (query: string, filter: string) => dmarcRowsShown(view.rows, query, filter).length
    expect(count('', SITE_TOOL_DMARC_FILTERS.ALL)).toBe(5)
    expect(count('', SITE_TOOL_DMARC_FILTERS.FAILING)).toBe(2)
    expect(count('', SITE_TOOL_DMARC_FILTERS.PASSING)).toBe(3)
    expect(count(' NEWSLETTER ', SITE_TOOL_DMARC_FILTERS.ALL)).toBe(1)
    expect(count('newsletter', SITE_TOOL_DMARC_FILTERS.PASSING)).toBe(0)
  })

  test('a cell that starts like a formula is made harmless', () => {
    const { reports } = reportsInText(
      RFC9990_SAMPLE.replace('<source_ip>192.0.2.123', '<source_ip>=cmd|calc')
        .replace('<envelope_from>example.com', '<envelope_from>@sum(1)')
        .replace('Sample Reporter', '+1,"a"'),
    )
    const csv = csvOf(
      Object.values(SITE_TOOL_DMARC_CSV_COLUMNS) as string[],
      dmarcCsvRows(dmarcViewOf(reports).rows),
    )
    const [head, row] = csv.split('\r\n')
    expect(head).toBe(
      'source_ip,count,header_from,dmarc,disposition,dkim_aligned,dkim_results,spf_aligned,spf_results,envelope_from,envelope_to,reasons,reported_by',
    )
    expect(row).toBe(
      `'=cmd|calc,123,example.com,pass,none,pass,example.com abc123 pass,fail,example.com fail,'@sum(1),,,"'+1,""a"""`,
    )
  })

  test('a command to copy is only made of a real address', () => {
    expect(dmarcLookupAddress(view.rows)).toBe('198.51.100.24')
    const hostile = reportsInText(
      RFC9990_SAMPLE.replace('192.0.2.123', '192.0.2.1; rm -rf ~'),
    ).reports
    expect(dmarcLookupAddress(dmarcViewOf(hostile).rows)).toBeNull()
  })

  test('shares never round a failure away', () => {
    expect(dmarcShare(99_999, 100_000)).toBe('99.9%')
    expect(dmarcShare(1, 100_000)).toBe('under 0.1%')
    expect(dmarcShare(7, 7)).toBe('100%')
    expect(dmarcShare(0, 0)).toBe('0%')
    expect(dmarcList(['a', 'b', 'a', 'c', 'd', 'e'])).toBe('a, b, c and 2 more')
    expect(dmarcList(['a', 'b'])).toBe('a and b')
    expect(dmarcList(['a'])).toBe('a')
  })
})

describe('the page around it', () => {
  test('the questions are answered in 30 to 80 words, with every number filled in', () => {
    const questions = SITE_TOOL_DMARC_REPORT_VIEWER_COPY.questions()

    expect(questions.length).toBeGreaterThanOrEqual(4)
    for (const { q, a } of questions) {
      const words = a.split(' ').length
      expect({ q, fits: words >= 30 && words <= 80 }).toEqual({ q, fits: true })
      expect(a).not.toContain('undefined')
      expect(a).not.toContain('{')
    }
  })

  test('the links under it lead to pages of the site, each with a title of its own', async () => {
    const pages: string[] = await Bun.file(
      resolve(import.meta.dir, '../../web/prerender-routes.json'),
    ).json()
    const cells = SITE_TOOL_DMARC_REPORT_VIEWER_COPY.more()
    const titles = cells.map(({ title }: { title: string }) => title)

    expect(cells.map(({ id }: { id: string }) => id)).toEqual([
      'docs-dns',
      'feature-metrics',
      'post-what-startups-send-email-with',
      'post-dns-record-not-found',
    ])
    expect(new Set(titles).size).toBe(titles.length)
    for (const { to } of cells) expect(pages).toContain(to)
  })
})
