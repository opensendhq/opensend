import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const load = (file: string) => import(join(PRODUCT_CODE, file))

const { dnsHelperAnswer, dnsHelperProviderOf, dnsHelperRead } = await load('lib/dns-helper')
const { dnsHelperRowOf } = await load('lib/dns-helper-row')
const { dnsHelperTypeFor } = await load('lib/dns-helper-value')
const { spfJoin, spfRecordsIn } = await load('lib/dns-helper-spf')
const { dnsHelperAfter, dnsHelperEmpty, dnsHelperFields, dnsHelperTermsRows } =
  await load('lib/dns-helper-text')
const {
  DNS_HELPER_BLANK,
  DNS_HELPER_NOTES,
  DNS_HELPER_PROVIDERS,
  DNS_HELPER_TEXT_LIMIT,
  DNS_HELPER_TRAITS,
  SPF_LOOKUP_LIMIT,
  SPF_LOOKUP_TERMS,
} = await load('constants/dns-helper')
const {
  DNS_HELPER_EXAMPLES,
  DNS_HELPER_LONG_KEY,
  DNS_HELPER_NOTE_FACES,
  DNS_HELPER_PROBLEM_TEXTS,
  SITE_TOOL_DNS_RECORD_HELPER_COPY,
  dnsHelperGuidePath,
  dnsHelperProvidersHead,
  dnsHelperProvidersRows,
  dnsHelperSpfRows,
} = await load('constants/site-tool-dns-record-helper')
const { DNS_PROVIDERS } = await load('constants/dns-providers')
const { DOCS_DNS_HEADS } = await load('constants/docs-dns-heads')
const { DNS_NAME_FORMS } = await load('constants/dns-names')

interface Texts {
  type?: string
  host?: string
  value?: string
  priority?: string
  domain?: string
  zone?: string
  held?: string
}

const SPF = 'v=spf1 include:spf.example.net ~all'
const DKIM = 'v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCB'
const DMARC = 'v=DMARC1; p=none;'

const providerOf = (id: string) => dnsHelperProviderOf(id)

const read = (texts: Texts) => dnsHelperRead({ ...DNS_HELPER_BLANK, ...texts })

const at = (id: string, texts: Texts) => {
  const reading = read(texts)
  expect([texts, reading.missing, reading.troubles]).toEqual([texts, null, {}])
  return dnsHelperAnswer(reading, providerOf(id))
}

const typedAt = (id: string, texts: Texts) => {
  const { typed, notes } = at(id, texts)
  return { ...typed, notes }
}

const merged = (held: string, added = SPF) =>
  spfJoin(spfRecordsIn(held), spfRecordsIn(added)[0] ?? [])

describe('the name at a provider', () => {
  test('is right at every provider for a domain that is not the one of the examples', () => {
    const roots: Record<string, string> = {
      azure: '@',
      bluehost: '@',
      cloudflare: '@',
      cpanel: 'acme.test.',
      digitalocean: '@',
      dnsimple: '',
      gandi: '',
      godaddy: '@',
      'google-cloud': '',
      hetzner: '@',
      hostinger: '@',
      ionos: '@',
      'name-com': '',
      namecheap: '@',
      netlify: '@',
      ovhcloud: '@',
      porkbun: '',
      'route-53': '',
      spaceship: '@',
      squarespace: '@',
      vercel: '',
      wix: '',
    }
    const apex = { value: SPF, held: 'v=spf1 mx ~all', domain: 'acme.test' }
    const found = DNS_HELPER_PROVIDERS.map(({ id }: { id: string }) => [
      id,
      at(id, { ...apex, host: '@' }).typed.name,
    ])
    expect(Object.fromEntries(found)).toEqual(roots)

    for (const { id } of DNS_HELPER_PROVIDERS) {
      for (const host of ['', 'acme.test', 'ACME.test.']) {
        expect([id, at(id, { ...apex, host }).typed.name]).toEqual([id, roots[id] as string])
      }
      const hosts = ['key1._domainkey', 'key1._domainkey.mail', 'key1._domainkey.mail.acme.test.']
      for (const host of hosts) {
        const answer = at(id, { host, value: DKIM, domain: 'mail.acme.test', zone: 'acme.test' })
        expect([id, host, answer.typed.name, answer.full]).toEqual([
          id,
          host,
          'key1._domainkey.mail',
          'key1._domainkey.mail.acme.test',
        ])
      }
    }
  })

  test('is the full one where a provider asks for it, which none of the list does', () => {
    expect(DNS_PROVIDERS.every(({ form }: { form: string }) => form === DNS_NAME_FORMS.PART)).toBe(
      true,
    )
    const full = { ...providerOf('godaddy'), id: 'made-up', form: DNS_NAME_FORMS.FULL }
    const short = dnsHelperAnswer(read({ host: '_dmarc', value: DMARC, domain: 'acme.test' }), full)
    expect([short.typed.name, short.notes]).toEqual([
      '_dmarc.acme.test',
      [DNS_HELPER_NOTES.FULL_WANTED],
    ])
    const whole = dnsHelperAnswer(
      read({ host: '_dmarc.acme.test', value: DMARC, domain: 'acme.test' }),
      full,
    )
    expect([whole.typed.name, whole.notes]).toEqual(['_dmarc.acme.test', [DNS_HELPER_NOTES.READY]])
  })

  test('warns of the domain that would stand in it twice', () => {
    const whole = at('godaddy', {
      host: 'key1._domainkey.example.com',
      value: DKIM,
      domain: 'example.com',
    })
    expect(whole.typed.name).toBe('key1._domainkey')
    expect(whole.notes).toEqual([DNS_HELPER_NOTES.HOST_FULL])
    expect(whole.facts.doubled).toBe('key1._domainkey.example.com.example.com')

    for (const host of [
      'key1._domainkey.example.com.example.com',
      'key1._domainkey.example.com.example.com.example.com',
    ]) {
      const twice = at('godaddy', { host, value: DKIM, domain: 'example.com' })
      expect([twice.typed.name, twice.notes]).toEqual([
        'key1._domainkey',
        [DNS_HELPER_NOTES.ZONE_TWICE],
      ])
    }
    expect(
      typedAt('godaddy', { host: 'example.com', value: DKIM, domain: 'example.com' }).notes,
    ).toContain(DNS_HELPER_NOTES.ROOT_SIGN)
  })

  test('takes the subdomain along, and says when the host holds it already', () => {
    const records = { value: DKIM, domain: 'mail.example.com', zone: 'example.com' }
    expect(typedAt('porkbun', { ...records, host: 'key1._domainkey' })).toEqual({
      name: 'key1._domainkey.mail',
      value: DKIM,
      priority: null,
      notes: [DNS_HELPER_NOTES.SUBDOMAIN],
    })
    expect(typedAt('porkbun', { ...records, host: 'key1._domainkey.mail' }).notes).toEqual([
      DNS_HELPER_NOTES.HOST_ZONE,
    ])
    const parent = { value: DMARC, domain: 'mail.example.com', host: '_dmarc.example.com' }
    expect(typedAt('porkbun', parent).name).toBe('_dmarc')
  })

  test('finds a host that belongs to another domain, or to no key and no policy', () => {
    const notes = (host: string, value: string) =>
      typedAt('godaddy', { host, value, domain: 'example.com' }).notes
    expect(notes('key1._domainkey.exampel.com', DKIM)).toEqual([DNS_HELPER_NOTES.OTHER_DOMAIN])
    expect(notes('key1._domainkey.other.net', DKIM)).toEqual([DNS_HELPER_NOTES.OTHER_DOMAIN])
    expect(notes('key1._domainkey.eu.mail', DKIM)).toEqual([DNS_HELPER_NOTES.READY])
    expect(notes('key1', DKIM)).toEqual([DNS_HELPER_NOTES.DKIM_HOST])
    expect(notes('@', DMARC)).toEqual([DNS_HELPER_NOTES.DMARC_HOST])
    expect(notes('_dmarc', DMARC)).toEqual([DNS_HELPER_NOTES.READY])
  })

  test('knows the domain and the zone from a host that carries them', () => {
    const { domain, zone, domainGuessed, zoneGuessed, missing } = read({
      host: 'key1._domainkey.mail.example.co.uk',
      value: DKIM,
    })
    expect([domain, zone, domainGuessed, zoneGuessed, missing]).toEqual([
      'mail.example.co.uk',
      'example.co.uk',
      true,
      true,
      null,
    ])
  })
})

describe('what is missing or wrong', () => {
  test('is one field at a time, in the order of the form', () => {
    const missing = (texts: Texts) => {
      const reading = read(texts)
      expect(reading.troubles).toEqual({})
      return reading.missing
    }
    expect(missing({})).toBe('value')
    expect(missing({ value: DKIM })).toBe('host')
    expect(missing({ value: DKIM, host: 'key1._domainkey' })).toBe('domain')
    expect(missing({ value: DKIM, host: 'key1._domainkey', domain: 'mail.example' })).toBe(null)
    expect(missing({ value: SPF })).toBe('domain')
    expect(missing({ type: 'MX', value: 'mx.example.net', domain: 'example.com' })).toBe('priority')
    expect(missing({ value: SPF, domain: 'mail.example.com', zone: 'exam' })).toBe('zone')
  })

  test('is never the host for the lack of a domain', () => {
    for (const domain of ['', 'example', '-', '??']) {
      expect(read({ value: DKIM, host: 'key1._domainkey', domain }).troubles.host).toBeUndefined()
    }
  })

  test('is named at the field it is in', () => {
    const given = { value: SPF, domain: 'example.com' }
    const mail = { type: 'MX', value: 'mx.example.net', priority: '10', domain: 'example.com' }
    const troubles: [Texts, Record<string, string>][] = [
      [{ ...given, host: 'two words' }, { host: 'host-shape' }],
      [{ ...given, host: `${'a'.repeat(64)}._domainkey` }, { host: 'host-shape' }],
      [{ ...given, host: `${'a.'.repeat(130)}b` }, { host: 'host-shape' }],
      [{ ...given, domain: 'exa mple.com' }, { domain: 'domain-shape' }],
      [{ ...given, domain: '192.0.2.1' }, { domain: 'domain-shape' }],
      [{ ...given, zone: 'example.org' }, { zone: 'zone-apart' }],
      [{ ...given, zone: '!' }, { zone: 'zone-shape' }],
      [{ ...given, held: 'google-site-verification=abc' }, { held: 'held-shape' }],
      [{ ...mail, value: '192.0.2.1' }, { value: 'target-address' }],
      [{ ...mail, value: '2001:db8::1' }, { value: 'target-address' }],
      [{ ...mail, value: 'mail server' }, { value: 'target-shape' }],
      [{ ...mail, priority: '65536' }, { priority: 'priority-shape' }],
      [{ ...mail, priority: 'ten' }, { priority: 'priority-shape' }],
      [{ ...given, value: 'x'.repeat(DNS_HELPER_TEXT_LIMIT + 1) }, { value: 'value-size' }],
    ]
    for (const [texts, expected] of troubles) {
      const reading = read(texts)
      expect([texts, reading.troubles]).toEqual([texts, expected])
      for (const problem of Object.values(reading.troubles) as string[]) {
        expect(DNS_HELPER_PROBLEM_TEXTS[problem](reading)).toMatch(/^[^{}]+\.$/)
      }
      expect(dnsHelperEmpty(reading).title()).toBe('One field needs a look')
    }
    expect(read({ ...mail, priority: '65535' }).troubles).toEqual({})
    expect(read({ ...given, held: 'v=sp' }).troubles).toEqual({})
  })
})

describe('the value at a provider', () => {
  const long = { host: 'key1._domainkey', value: DNS_HELPER_LONG_KEY, domain: 'example.com' }

  test('is cut into pieces of 255 characters where nobody else does it', () => {
    const cut = DNS_HELPER_PROVIDERS.filter(({ pieces }: { pieces: boolean }) => pieces)
    expect(cut.map(({ id }: { id: string }) => id).sort()).toEqual([
      'gandi',
      'google-cloud',
      'hetzner',
      'route-53',
    ])
    for (const { id } of cut) {
      const { value, notes } = typedAt(id, long)
      const pieces = [...value.matchAll(/"([^"]*)"/g)].map(([, piece]) => piece as string)
      expect([id, pieces.length, pieces[0]?.length]).toEqual([id, 2, 255])
      expect(pieces.join('')).toBe(DNS_HELPER_LONG_KEY)
      expect(value).toBe(pieces.map((piece) => `"${piece}"`).join(id === 'gandi' ? '' : ' '))
      expect(notes).toContain(DNS_HELPER_NOTES.PIECES)
    }
  })

  test('stays in one piece at the others, or is too long for them', () => {
    expect(DNS_HELPER_LONG_KEY.length).toBe(410)
    for (const { id, pieces } of DNS_HELPER_PROVIDERS) {
      if (pieces) continue
      const { value, notes } = typedAt(id, long)
      expect([id, value]).toEqual([id, DNS_HELPER_LONG_KEY])
      expect([id, notes]).toEqual([
        id,
        [id === 'netlify' ? DNS_HELPER_NOTES.TOO_LONG : DNS_HELPER_NOTES.WHOLE],
      ])
    }
  })

  test('is held to the length each provider names', () => {
    const limits = Object.entries(DNS_HELPER_TRAITS as Record<string, { limit?: number }>)
    expect(Object.fromEntries(limits.map(([id, { limit }]) => [id, limit]))).toEqual({
      azure: 4096,
      cloudflare: 4096,
      dnsimple: 1000,
      godaddy: 1024,
      'google-cloud': 1000,
      hetzner: 4096,
      namecheap: 2500,
      netlify: 255,
      'route-53': 4000,
    })
    for (const [id, { limit }] of limits) {
      expect(providerOf(id)).not.toBeNull()
      if (!limit) continue
      const notes = (length: number) =>
        typedAt(id, { host: 'note', value: 'x'.repeat(length), domain: 'example.com' }).notes
      expect([id, notes(limit).includes(DNS_HELPER_NOTES.TOO_LONG)]).toEqual([id, false])
      expect([id, notes(limit + 1).includes(DNS_HELPER_NOTES.TOO_LONG)]).toEqual([id, true])
    }
    const tooLong = (length: number) => {
      const value = `v=spf1 ip4:192.0.2.1 exp=${'x'.repeat(length - 30)} ~all`
      expect(value.length).toBe(length)
      return typedAt('godaddy', { value, domain: 'example.com', host: '@' }).notes.includes(
        DNS_HELPER_NOTES.TOO_LONG,
      )
    }
    expect([tooLong(512), tooLong(513)]).toEqual([false, true])
  })

  test('loses what copying brought along, and nothing else', () => {
    const typed = (value: string, id = 'porkbun') =>
      typedAt(id, { host: 'key1._domainkey', value, domain: 'example.com' })
    const clean = [DNS_HELPER_NOTES.CLEANED]
    expect(typed(DKIM.replaceAll(';', '\\;'))).toMatchObject({ value: DKIM, notes: clean })
    expect(typed(`${DKIM.slice(0, 30)}\n  ${DKIM.slice(30)}`)).toMatchObject({
      value: DKIM,
      notes: clean,
    })
    expect(typed(`\u200b${DKIM.replace(' ', '\u00a0')}`)).toMatchObject({
      value: DKIM,
      notes: clean,
    })
    expect(typed(`“${DKIM}”`)).toMatchObject({
      value: DKIM,
      notes: [DNS_HELPER_NOTES.QUOTES_OFF],
    })
    expect(typed(`"${DKIM.slice(0, 30)}" "${DKIM.slice(30)}"`).value).toBe(DKIM)
    expect(typed(DKIM, 'route-53')).toMatchObject({
      value: `"${DKIM}"`,
      notes: [DNS_HELPER_NOTES.QUOTES],
    })
    const plain = typedAt('porkbun', {
      host: '@',
      value: 'google-site-verification=a"b  c',
      domain: 'example.com',
    })
    expect(plain.value).toBe('google-site-verification=a"b  c')
  })
})

describe('a mail server', () => {
  const mail = { type: 'MX', host: '@', domain: 'example.com' }

  test('has its priority in a field of its own, or in front of it', () => {
    const inFront: string[] = []
    for (const { id, fields } of DNS_HELPER_PROVIDERS) {
      for (const texts of [
        { value: 'mx.example.net', priority: '10' },
        { value: '10 mx.example.net.', priority: '' },
      ]) {
        const { value, priority, notes } = typedAt(id, { ...mail, ...texts })
        const own = Boolean(fields.priority)
        if (!own && !inFront.includes(id)) inFront.push(id)
        expect([id, value.replace(/\.$/, ''), priority]).toEqual([
          id,
          own ? 'mx.example.net' : '10 mx.example.net',
          own ? '10' : null,
        ])
        expect([id, notes.includes(DNS_HELPER_NOTES.PRIORITY_IN_VALUE)]).toEqual([id, !own])
        expect([id, notes.includes(DNS_HELPER_NOTES.PRIORITY_OWN)]).toEqual([
          id,
          own && !texts.priority,
        ])
      }
    }
    expect(inFront.sort()).toEqual(['google-cloud', 'hetzner', 'route-53'])
  })

  test('ends in a dot where the provider needs one', () => {
    for (const { id, dot } of DNS_HELPER_PROVIDERS) {
      const { value, notes } = typedAt(id, { ...mail, value: 'mx.example.net', priority: '10' })
      expect([id, value.endsWith('.'), notes.includes(DNS_HELPER_NOTES.DOT)]).toEqual([
        id,
        dot,
        dot,
      ])
    }
  })

  test('is told apart from the other types by what is pasted', () => {
    expect(dnsHelperTypeFor(SPF, 'MX')).toBe('TXT')
    expect(dnsHelperTypeFor(DNS_HELPER_LONG_KEY, 'CNAME')).toBe('TXT')
    expect(dnsHelperTypeFor('10 mx.example.net.', 'TXT')).toBe('MX')
    expect(dnsHelperTypeFor('10 green bottles', 'TXT')).toBe('TXT')
    expect(dnsHelperTypeFor('key1.dkim.example.net', 'CNAME')).toBe('CNAME')
  })
})

describe('a CNAME', () => {
  test('is kept off the proxy of Cloudflare and off the domain itself', () => {
    const alias = { type: 'CNAME', value: 'key1.dkim.example.net', domain: 'example.com' }
    expect(typedAt('cloudflare', { ...alias, host: 'key1._domainkey' }).notes).toEqual([
      DNS_HELPER_NOTES.PROXY,
    ])
    expect(typedAt('porkbun', { ...alias, host: 'key1._domainkey' }).notes).toEqual([
      DNS_HELPER_NOTES.READY,
    ])
    expect(typedAt('porkbun', { ...alias, host: 'example.com' }).notes).toContain(
      DNS_HELPER_NOTES.CNAME_ROOT,
    )
  })
})

describe('two SPF records', () => {
  test('become one with every sender, one ending and nothing behind it', () => {
    const held = [
      'v=spf1 mx include:_spf.example.org -all',
      'v=spf1 a mx ip4:192.0.2.0/24 ip6:2001:db8::/32 ?all',
      'v=spf1 +a +mx ~all exp=why.example.com',
      'v=spf1 include:_spf.example.org +all include:late.example.org',
      'v=spf1 redirect=_spf.example.com',
      'v=spf1 include:_spf.example.org redirect=_spf.example.com',
      'v=spf1 exists:%{i}._spf.Example.org ptr',
      'V=SPF1   INCLUDE:SPF.EXAMPLE.NET   ~ALL',
      '"v=spf1 include:_spf.exam" "ple.org ~all"',
      'example.com. 300 IN TXT "v=spf1 a -all"\nexample.com. 300 IN TXT "v=spf1 mx ~all"',
      'v=spf1',
    ]
    const added = [
      SPF,
      'v=spf1 include:spf.example.net -all',
      'v=spf1 a mx include:spf.example.net',
      'v=spf1 redirect=spf.example.net',
      'v=spf1 ip4:198.51.100.7 a:mail.example.net/24 ~all',
    ]
    for (const one of held) {
      for (const other of added) {
        const spf = merged(one, other)
        const pair = `${one} + ${other}: ${spf.value}`
        const [version, ...words] = spf.value.split(' ')
        const ends = words.filter((word: string) => /^[+\-~?]?all$/i.test(word))
        const last = words.findLast((word: string) => !/^[a-z]+=/i.test(word)) ?? ''
        expect([pair, version, spf.value.match(/v=spf1/gi)?.length]).toEqual([pair, 'v=spf1', 1])
        expect([pair, ends.length <= 1]).toEqual([pair, true])
        if (ends.length) expect([pair, last]).toEqual([pair, ends[0]])
        expect([pair, ends.length && /redirect=/i.test(spf.value)]).toEqual([
          pair,
          ends.length ? false : 0,
        ])
        expect([pair, new Set(words).size]).toEqual([pair, words.length])
        for (const source of [...spfRecordsIn(one), ...spfRecordsIn(other)]) {
          for (const word of source) {
            if (/all$/i.test(word) || /^redirect=/i.test(word)) continue
            const bare = (text: string) => text.toLowerCase().replace(/^\+/, '')
            expect([pair, words.map(bare)]).toEqual([pair, expect.arrayContaining([bare(word)])])
          }
        }
      }
    }
  })

  test('are written out as the page says', () => {
    expect(merged('v=spf1 mx include:_spf.example.org -all').value).toBe(
      'v=spf1 mx include:_spf.example.org include:spf.example.net -all',
    )
    expect(merged('v=spf1 redirect=_spf.example.com').value).toBe(
      'v=spf1 include:spf.example.net redirect=_spf.example.com',
    )
    expect(merged('v=spf1 mx -all', 'v=spf1 redirect=spf.example.net')).toMatchObject({
      value: 'v=spf1 mx include:spf.example.net -all',
      turned: 'redirect=spf.example.net',
      included: 'include:spf.example.net',
    })
    expect(merged('v=spf1 a +all include:late.example.org')).toMatchObject({
      value: 'v=spf1 a include:late.example.org include:spf.example.net ~all',
      moved: ['include:late.example.org'],
      kept: '~all',
      replaced: '+all',
      open: false,
    })
    expect(merged('v=spf1 mx ?all')).toMatchObject({
      value: 'v=spf1 mx include:spf.example.net ?all',
      kept: '?all',
      dropped: '~all',
      replaced: '',
    })
    expect(merged('v=spf1 mx ~all redirect=_spf.example.com')).toMatchObject({
      value: 'v=spf1 mx include:spf.example.net ~all',
      idle: true,
    })
  })

  test('leave a record alone that has every sender already', () => {
    const held = 'v=spf1  include:SPF.example.net mx ~all'
    const answer = at('porkbun', { host: '@', value: SPF, domain: 'example.com', held })
    expect(answer.typed.value).toBe('v=spf1 include:SPF.example.net mx ~all')
    expect(answer.notes).toContain(DNS_HELPER_NOTES.SPF_SAME)
    expect(answer.notes).not.toContain(DNS_HELPER_NOTES.SPF_REPLACE)
  })

  test('cost what RFC 7208 counts, and not more than 10', () => {
    expect(SPF_LOOKUP_LIMIT).toBe(10)
    expect([...SPF_LOOKUP_TERMS].sort()).toEqual([
      'a',
      'exists',
      'include',
      'mx',
      'ptr',
      'redirect',
    ])
    const every =
      'v=spf1 a mx ptr exists:x.example.org include:y.example.org redirect=z.example.org'
    expect(merged(every, 'v=spf1 ip4:192.0.2.1 ip6:2001:db8::1').lookups).toBe(6)
    expect(merged('v=spf1 ip4:192.0.2.1 ip6:2001:db8::1 -all', 'v=spf1 ~all').lookups).toBe(0)

    const include = (count: number) =>
      `v=spf1 ${Array.from({ length: count }, (_, index) => `include:s${index}.example.org`).join(' ')} ~all`
    const notes = (count: number) =>
      typedAt('porkbun', { host: '@', value: SPF, domain: 'example.com', held: include(count) })
        .notes
    expect(notes(9)).toContain(DNS_HELPER_NOTES.SPF_COUNT)
    expect(notes(9)).not.toContain(DNS_HELPER_NOTES.SPF_OVER)
    expect(notes(10)).toContain(DNS_HELPER_NOTES.SPF_OVER)
    expect(notes(10)).not.toContain(DNS_HELPER_NOTES.SPF_COUNT)
  })

  test('are warned about as the standard says', () => {
    const notes = (held: string, value = SPF) =>
      typedAt('porkbun', { host: '@', value, domain: 'example.com', held }).notes
    expect(notes('')).toContain(DNS_HELPER_NOTES.SPF_LOOK)
    expect(notes('v=spf1 mx -all')).toContain(DNS_HELPER_NOTES.SPF_REPLACE)
    expect(notes('v=spf1 mx -all\nv=spf1 a -all')).toContain(DNS_HELPER_NOTES.SPF_TWO)
    expect(notes('v=spf1 ptr -all')).toContain(DNS_HELPER_NOTES.SPF_PTR)
    expect(notes('v=spf1 mx all')).toContain(DNS_HELPER_NOTES.SPF_TIGHTER)
    expect(notes('v=spf1 mx all')).not.toContain(DNS_HELPER_NOTES.SPF_OPEN)
    expect(notes('v=spf1 mx all', 'v=spf1 a +all')).toContain(DNS_HELPER_NOTES.SPF_OPEN)
    expect(notes('', 'v=spf1 a +all')).toContain(DNS_HELPER_NOTES.SPF_OPEN)
    expect(notes('v=spf1 mx', 'v=spf1 a')).toContain(DNS_HELPER_NOTES.SPF_NO_ALL)
    for (const wrong of [
      'include:',
      'ip4:192.0.2.256',
      'ip4:mail.example.com',
      'spf.example.net',
    ]) {
      expect([wrong, notes(`v=spf1 ${wrong} -all`)]).toEqual([
        wrong,
        expect.arrayContaining([DNS_HELPER_NOTES.SPF_UNKNOWN]),
      ])
    }
  })
})

describe('a pasted row', () => {
  const row = (type: string, host: string, value: string, priority = '') => ({
    type,
    host,
    value,
    priority,
  })

  test('fills the fields, whatever it was copied from', () => {
    const rows: [string, ReturnType<typeof row>][] = [
      [`TXT\tkey1._domainkey\t${DKIM}\tAuto\tPending`, row('TXT', 'key1._domainkey', DKIM)],
      [`SPF\tTXT\t@\t${SPF}`, row('TXT', '@', SPF)],
      [`Type\tName\tValue\nTXT\t@\t${SPF}`, row('TXT', '@', SPF)],
      [`Type\nTXT\nName\n@\nValue\n${SPF}\nTTL\nAuto`, row('TXT', '@', SPF)],
      [`Type\nName\nValue\nTXT\n@\n${SPF}`, row('TXT', '@', SPF)],
      [`Type: TXT\nHost: _dmarc\nValue: ${DMARC}`, row('TXT', '_dmarc', DMARC)],
      ['MX\tsend\tmx.example.net\t10\tAuto', row('MX', 'send', 'mx.example.net', '10')],
      ['MX\tsend\tmx.example.net\t3600\t10', row('MX', 'send', 'mx.example.net', '10')],
      ['MX\nsend\n10 mx.example.net\n3600', row('MX', 'send', 'mx.example.net', '10')],
      ['example.com. IN MX 10 mx.example.net.', row('MX', 'example.com.', 'mx.example.net.', '10')],
      [
        'key1._domainkey\tCNAME\tkey1.dkim.example.net',
        row('CNAME', 'key1._domainkey', 'key1.dkim.example.net'),
      ],
      [`example.com.\t\t300\tIN\tTXT\t"${SPF}"`, row('TXT', 'example.com.', `"${SPF}"`)],
      [`TXT\t@\t${SPF}\nMX\t@\tmx.example.net\t10`, row('TXT', '@', SPF)],
    ]
    for (const [text, expected] of rows)
      expect([text, dnsHelperRowOf(text)]).toEqual([text, expected])
  })

  test('reads the file a signing program writes', () => {
    const file =
      'mail._domainkey\tIN\tTXT\t( "v=DKIM1; h=sha256; k=rsa; "\n\t  "p=MIIBIjAN"\n\t  "BgkqhkiG" )  ; ----- DKIM key mail for example.com'
    const found = dnsHelperRowOf(file)
    expect([found?.type, found?.host]).toEqual(['TXT', 'mail._domainkey'])
    const answer = at('porkbun', { ...found, domain: 'example.com' })
    expect(answer.typed.value).toBe('v=DKIM1; h=sha256; k=rsa; p=MIIBIjANBgkqhkiG')
  })

  test('is not seen in a value, a host or a sentence', () => {
    for (const text of [
      '',
      SPF,
      DKIM,
      DMARC,
      `${DKIM.slice(0, 40)}\n${DKIM.slice(40)}`,
      'key1._domainkey',
      'key1._domainkey.example.com',
      'mx.example.net',
      '10 mx.example.net',
      'Hello there\nthis is not a record at all',
      `TXT\t@\t${'x'.repeat(DNS_HELPER_TEXT_LIMIT)}`,
    ]) {
      expect([text.slice(0, 60), dnsHelperRowOf(text)]).toEqual([text.slice(0, 60), null])
    }
  })
})

describe('the page', () => {
  test('answers each example as it is shown', () => {
    const answers = DNS_HELPER_EXAMPLES.map(
      ({ id, provider, texts }: { id: string; provider: string; texts: Texts }) => ({
        id,
        ...typedAt(provider, texts),
      }),
    )
    const notes = DNS_HELPER_NOTES
    expect(answers).toEqual([
      {
        id: 'key',
        name: 'key1._domainkey.mail',
        value: `"${DNS_HELPER_LONG_KEY.slice(0, 255)}" "${DNS_HELPER_LONG_KEY.slice(255)}"`,
        priority: null,
        notes: [notes.HOST_FULL, notes.PIECES],
      },
      {
        id: 'spf',
        name: '@',
        value: 'v=spf1 mx include:_spf.example.org include:spf.example.net -all',
        priority: null,
        notes: [notes.SPF_REPLACE, notes.SPF_KEPT, notes.SPF_COUNT],
      },
      {
        id: 'mail',
        name: 'mail',
        value: '10 mx.example.net.',
        priority: null,
        notes: [notes.SUBDOMAIN, notes.PRIORITY_IN_VALUE, notes.DOT],
      },
    ])
  })

  test('names the fields as the provider does, with what goes into each', () => {
    const fields = (id: string, texts: Texts) =>
      dnsHelperFields(at(id, texts)).map(
        ({ label, value, copy }: { label: string; value: string; copy?: string }) => [
          label,
          value,
          copy,
        ],
      )
    const mail = { type: 'MX', value: 'mx.example.net', priority: '10', domain: 'example.com' }
    const { fields: azure } = providerOf('azure')
    expect(fields('azure', { ...mail, host: '@' })).toEqual([
      [azure.type, 'MX', undefined],
      [azure.name, '@', '@'],
      [azure.mail ?? azure.value, 'mx.example.net', 'mx.example.net'],
      [azure.priority, '10', '10'],
      [azure.ttl, '1 hour', undefined],
    ])
    const { fields: route } = providerOf('route-53')
    expect(fields('route-53', { ...mail, host: '@' })).toEqual([
      [route.type, 'MX', undefined],
      [route.name, 'Leave it empty', undefined],
      [route.value, '10 mx.example.net', '10 mx.example.net'],
      [route.ttl, '300', '300'],
    ])
    const after = dnsHelperAfter(
      at('azure', { value: DMARC, host: '_dmarc', domain: 'example.com' }),
    )
    expect(after.map(({ value }: { value: string }) => value)).toEqual([
      '_dmarc.example.com',
      'nslookup -type=TXT _dmarc.example.com',
    ])
  })

  test('has a text for every note at every provider, with nothing left open', () => {
    const every: Texts[] = [
      ...DNS_HELPER_EXAMPLES.map(({ texts }: { texts: Texts }) => texts),
      {
        value: SPF,
        domain: 'example.com',
        held: 'v=spf1 ptr +all a\nv=spf1 redirect=x.example.org',
      },
      {
        value: 'v=spf1 redirect=x.example.org',
        domain: 'example.com',
        held: 'v=spf1 includ:a ~all',
      },
      { type: 'CNAME', host: 'a.b', value: 'x.example.net.', domain: 'b.example.com' },
    ]
    for (const provider of DNS_HELPER_PROVIDERS) {
      for (const texts of every) {
        const { facts } = dnsHelperAnswer(read(texts), provider)
        for (const note of Object.values(DNS_HELPER_NOTES) as string[]) {
          const { title, line } = DNS_HELPER_NOTE_FACES[note]
          const text = `${title(facts)} ${line(facts)}`
          expect([note, /undefined|null|[{}]|\bNaN\b/.test(text)]).toEqual([note, false])
        }
      }
    }
  })

  test('links the guide of every provider and lists each with its own rules', () => {
    expect(DNS_HELPER_PROVIDERS.length).toBe(DNS_PROVIDERS.length)
    for (const provider of DNS_HELPER_PROVIDERS) {
      expect([provider.id, Boolean(DOCS_DNS_HEADS[provider.id])]).toEqual([provider.id, true])
      expect(dnsHelperGuidePath(provider)).toBe(`/docs/${DOCS_DNS_HEADS[provider.id].slug}`)
    }
    const rows: string[][] = dnsHelperProvidersRows()
    expect(rows.length).toBe(DNS_PROVIDERS.length)
    for (const row of rows) {
      expect(row.length).toBe(dnsHelperProvidersHead().length)
      expect([row[0], row.every(Boolean)]).toEqual([row[0], true])
    }
    const named = (name: string) => rows.find(([lead]) => lead?.includes(`>${name}<`))
    expect(named('Netlify')?.at(-1)).toBe('Up to 255 characters')
    expect(named('Gandi')?.at(-1)).toBe('Cut it into pieces')
    expect(named('GoDaddy')?.at(-1)).toBe('In one piece')
  })

  test('states the cost of each SPF term as the tool counts it', () => {
    for (const [term, , cost] of dnsHelperSpfRows() as string[][]) {
      const { terms } = merged('', `v=spf1 ${term}`)
      const [, , counted] = (dnsHelperTermsRows({ terms }) as string[][])[0] ?? []
      expect([term, cost?.startsWith('1') ? '1' : cost]).toEqual([term, counted])
    }
  })

  test('answers its questions from the same list', () => {
    const answers = SITE_TOOL_DNS_RECORD_HELPER_COPY.questions().map(({ a }: { a: string }) => a)
    expect(answers.length).toBe(6)
    for (const answer of answers as string[]) {
      const words = answer.split(/\s+/).length
      expect([answer, words >= 30 && words <= 80, /[{}]|undefined/.test(answer)]).toEqual([
        answer,
        true,
        false,
      ])
    }
    for (const { to } of SITE_TOOL_DNS_RECORD_HELPER_COPY.more()) expect(to).toMatch(/^\/[a-z]/)
  })
})

describe('input nobody would type', () => {
  const shapes = [
    'a',
    '.',
    '"',
    '\\',
    '\n',
    '\t',
    '(',
    'a.',
    '"\n',
    'v=spf1 ',
    'include:x ',
    'MX ',
    'TXT\t',
    'Type: TXT\n',
    '1 ',
    '\u200b',
    '_domainkey.',
    'example.com.',
    '%{i}',
    '::',
    'redirect=x ',
    '~all ',
    '😀',
  ]

  const readAll = (text: string) => {
    for (const type of ['TXT', 'MX', 'CNAME']) {
      dnsHelperTypeFor(text, type)
      dnsHelperRowOf(text)
      const reading = dnsHelperRead({
        type,
        host: text,
        value: text,
        priority: text,
        domain: text,
        zone: text,
        held: text,
      })
      for (const id of ['route-53', 'cloudflare', 'gandi', 'cpanel']) {
        dnsHelperAnswer(reading, providerOf(id))
      }
    }
  }

  test('never throws, in any field', () => {
    for (const shape of shapes) {
      for (const count of [0, 1, 2, 3, 17, 300]) {
        for (const head of ['', 'v=spf1 ', 'v=DKIM1; p=', '"', 'x IN TXT (']) {
          readAll(`${head}${shape.repeat(count)}`)
        }
      }
    }
  })

  test('is read in time that does not grow with it', () => {
    const begun = performance.now()
    for (const shape of shapes) {
      for (const head of ['', 'v=spf1 ', '"v=DKIM1; p=']) {
        readAll(head + shape.repeat(Math.ceil(200_000 / shape.length)))
      }
    }
    readAll('v=spf1 include:a.example.org '.repeat(700_000))
    expect(performance.now() - begun).toBeLessThan(1_000)
  })
})
