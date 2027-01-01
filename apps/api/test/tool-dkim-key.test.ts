import { describe, expect, test } from 'bun:test'
import { createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import type { KeyObject } from 'node:crypto'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const {
  bytesOfPem,
  derPartAt,
  dkimDomainOf,
  dkimFileName,
  dkimHalvesMatch,
  dkimNamesOf,
  dkimPublicKeyIn,
  dkimRsaSelectorBeside,
  dkimSelectorOf,
  dkimValueOf,
  dkimZoneLine,
  ed25519SeedOf,
  makeDkimKey,
  pemOf,
  pkcs1Of,
} = await import(join(PRODUCT_CODE, 'lib/dkim-key'))
const { dkimLookupCommand, dkimPublicKeyCommand, dkimServerFiles } = await import(
  join(PRODUCT_CODE, 'lib/dkim-server')
)
const { dkimFindings, dkimMasked, dkimRecordRows, dkimServerLines } = await import(
  join(PRODUCT_CODE, 'lib/dkim-key-text')
)
const { base64Of, bytesOfBase64, bytesOfHex, hexOf } = await import(
  join(PRODUCT_CODE, 'lib/site-tool-bytes')
)
const { dnsPieces } = await import(join(PRODUCT_CODE, 'lib/dns-names'))
const {
  DKIM_KEY_ERRORS,
  DKIM_KEY_TYPES,
  DKIM_NAME_ERRORS,
  DKIM_SELECTORS,
  DKIM_SERVERS,
  DKIM_VALUE_LENGTHS,
} = await import(join(PRODUCT_CODE, 'constants/dkim-key'))
const { SITE_TOOL_DKIM_EXAMPLES, SITE_TOOL_DKIM_KEY_GENERATOR_COPY } = await import(
  join(PRODUCT_CODE, 'constants/site-tool-dkim-key-generator')
)
const { siteToolDkimTagsRows, siteToolDkimTypesRows } = await import(
  join(PRODUCT_CODE, 'constants/site-tool-dkim-key-reference')
)

const RFC_ED25519_SEED = 'nWGxne/9WmC6hEr0kuwsxERJxWl7MmkZcDusAxyuf2A='

const RFC_ED25519_RECORD = 'v=DKIM1; k=ed25519; p=11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo='

const RFC_RSA_KEY = `-----BEGIN RSA PRIVATE KEY-----
MIICXQIBAAKBgQDkHlOQoBTzWRiGs5V6NpP3idY6Wk08a5qhdR6wy5bdOKb2jLQi
Y/J16JYi0Qvx/byYzCNb3W91y3FutACDfzwQ/BC/e/8uBsCR+yz1Lxj+PL6lHvqM
KrM3rG4hstT5QjvHO9PzoxZyVYLzBfO2EeC3Ip3G+2kryOTIKT+l/K4w3QIDAQAB
AoGAH0cxOhFZDgzXWhDhnAJDw5s4roOXN4OhjiXa8W7Y3rhX3FJqmJSPuC8N9vQm
6SVbaLAE4SG5mLMueHlh4KXffEpuLEiNp9Ss3O4YfLiQpbRqE7Tm5SxKjvvQoZZe
zHorimOaChRL2it47iuWxzxSiRMv4c+j70GiWdxXnxe4UoECQQDzJB/0U58W7RZy
6enGVj2kWF732CoWFZWzi1FicudrBFoy63QwcowpoCazKtvZGMNlPWnC7x/6o8Gc
uSe0ga2xAkEA8C7PipPm1/1fTRQvj1o/dDmZp243044ZNyxjg+/OPN0oWCbXIGxy
WvmZbXriOWoSALJTjExEgraHEgnXssuk7QJBALl5ICsYMu6hMxO73gnfNayNgPxd
WFV6Z7ULnKyV7HSVYF0hgYOHjeYe9gaMtiJYoo0zGN+L3AAtNP9huqkWlzECQE1a
licIeVlo1e+qJ6Mgqr0Q7Aa7falZ448ccbSFYEPD6oFxiOl9Y9se9iYHZKKfIcst
o7DUw1/hz2Ck4N5JrgUCQQCyKveNvjzkkd8HjYs0SwM0fPjK16//5qDZ2UiDGnOe
uEzxBDAr518Z8VFbR41in3W4Y3yCDgQlLlcETrS+zYcL
-----END RSA PRIVATE KEY-----
`

const RFC_RSA_RECORD = [
  'v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDkHlOQoBTzWR',
  'iGs5V6NpP3idY6Wk08a5qhdR6wy5bdOKb2jLQiY/J16JYi0Qvx/byYzCNb3W91y3FutAC',
  'DfzwQ/BC/e/8uBsCR+yz1Lxj+PL6lHvqMKrM3rG4hstT5QjvHO9PzoxZyVYLzBfO2EeC3',
  'Ip3G+2kryOTIKT+l/K4w3QIDAQAB',
].join('')

const TYPES: string[] = Object.values(DKIM_KEY_TYPES)

const RSA_TYPES = TYPES.filter((type) => type !== DKIM_KEY_TYPES.ED25519)

const made = Object.fromEntries(
  await Promise.all(TYPES.map(async (type) => [type, await makeDkimKey(type, crypto.subtle)])),
)

const keyOf = (type: string) => made[type].key

const spkiOf = (key: KeyObject): Buffer =>
  createPublicKey(key).export({ type: 'spki', format: 'der' })

const pkcs8Of = (key: KeyObject): Buffer => key.export({ type: 'pkcs8', format: 'der' })

const ed25519Key = (seed: Buffer): KeyObject =>
  createPrivateKey({
    key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]),
    format: 'der',
    type: 'pkcs8',
  })

const inRecord = (type: string, key: KeyObject): Buffer =>
  type === DKIM_KEY_TYPES.ED25519 ? spkiOf(key).subarray(-32) : spkiOf(key)

const namesOf = (domain: string, selector = 's1') => dkimNamesOf(domain, selector).names

const subtleWith = (given: Record<string, unknown>): SubtleCrypto =>
  new Proxy(crypto.subtle, {
    get: (target, name: string) => {
      const own = given[name]
      if (own) return own
      const method = Reflect.get(target, name)
      return typeof method === 'function' ? method.bind(target) : method
    },
  })

describe('the key pair', () => {
  for (const type of TYPES) {
    test(`${type}: node reads the private key, and its public key is the one in the record`, () => {
      const key = keyOf(type)
      const read = createPrivateKey(key.pkcs8)
      const wanted = inRecord(type, read).toString('base64')
      const tag = type === DKIM_KEY_TYPES.ED25519 ? 'ed25519' : 'rsa'

      expect(made[type].error).toBeNull()
      expect(key.checked).toBe(true)
      expect(key.value).toBe(`v=DKIM1; k=${tag}; p=${wanted}`)
      expect(String(read.asymmetricKeyType)).toBe(tag)
      expect(key.pkcs8).toBe(read.export({ type: 'pkcs8', format: 'pem' }) as string)
    })

    test(`${type}: the record has the length the page names`, () => {
      const { value } = keyOf(type)
      const pieces = dnsPieces(value)

      expect(value.length).toBe(DKIM_VALUE_LENGTHS[type])
      expect(pieces.length).toBe(Math.ceil(value.length / 255))
      expect(pieces.join('')).toBe(value)
      expect(pieces.every((piece: string) => piece.length <= 255)).toBe(true)
    })

    test(`${type}: what the private key signs, the key in the record verifies`, () => {
      const key = keyOf(type)
      const message = Buffer.from('from:ada@example.com\r\nsubject:hello')
      const isEd25519 = type === DKIM_KEY_TYPES.ED25519
      const signature = sign(isEd25519 ? null : 'sha256', message, createPrivateKey(key.pkcs8))
      const shared = Buffer.from(dkimPublicKeyIn(key.value))
      const publicKey = createPublicKey({
        key: isEd25519
          ? Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), shared])
          : shared,
        format: 'der',
        type: 'spki',
      })

      expect(verify(isEd25519 ? null : 'sha256', message, publicKey, signature)).toBe(true)
    })
  }

  for (const type of RSA_TYPES) {
    test(`${type}: the PKCS#1 file is the one node writes, with the size asked for`, () => {
      const { pkcs8, pkcs1, seed } = keyOf(type)
      const read = createPrivateKey(pkcs8)

      expect(pkcs1).toBe(read.export({ type: 'pkcs1', format: 'pem' }) as string)
      expect(createPrivateKey(pkcs1).equals(read)).toBe(true)
      expect(read.asymmetricKeyDetails?.modulusLength).toBe(Number(type.slice(4)))
      expect(read.asymmetricKeyDetails?.publicExponent).toBe(65537n)
      expect(seed).toBeNull()
    })
  }

  test('the Ed25519 seed rebuilds the same key, and there is no PKCS#1 form', () => {
    const { value, pkcs8, pkcs1, seed } = keyOf(DKIM_KEY_TYPES.ED25519)
    const bytes = Buffer.from(seed, 'base64')

    expect(bytes.length).toBe(32)
    expect(ed25519Key(bytes).equals(createPrivateKey(pkcs8))).toBe(true)
    expect(spkiOf(ed25519Key(bytes)).subarray(-32).toString('base64')).toBe(value.slice(22))
    expect(pkcs1).toBeNull()
  })

  test('two pairs are never the same', async () => {
    const again = await makeDkimKey(DKIM_KEY_TYPES.ED25519, crypto.subtle)

    expect(again.key.value).not.toBe(keyOf(DKIM_KEY_TYPES.ED25519).value)
  })
})

describe('the vectors of RFC 8463', () => {
  const rsa = createPrivateKey(RFC_RSA_KEY)
  const ed25519 = ed25519Key(Buffer.from(RFC_ED25519_SEED, 'base64'))

  test('the RSA key gives its PEM file and its record to the letter', () => {
    expect(pemOf('RSA PRIVATE KEY', pkcs1Of(pkcs8Of(rsa)))).toBe(RFC_RSA_KEY)
    expect(dkimValueOf(DKIM_KEY_TYPES.RSA_1024, spkiOf(rsa))).toBe(RFC_RSA_RECORD)
  })

  test('the Ed25519 key gives its secret and its record to the letter', () => {
    expect(base64Of(ed25519SeedOf(pkcs8Of(ed25519)))).toBe(RFC_ED25519_SEED)
    expect(dkimValueOf(DKIM_KEY_TYPES.ED25519, spkiOf(ed25519).subarray(-32))).toBe(
      RFC_ED25519_RECORD,
    )
  })

  test('the check of the two halves passes for a pair and fails for a mix', async () => {
    const pairs = [
      { type: DKIM_KEY_TYPES.RSA_1024, value: RFC_RSA_RECORD, key: rsa },
      { type: DKIM_KEY_TYPES.ED25519, value: RFC_ED25519_RECORD, key: ed25519 },
    ]
    for (const { type, value, key } of pairs) {
      const pkcs8 = key.export({ type: 'pkcs8', format: 'pem' })
      const other = keyOf(type)

      expect(await dkimHalvesMatch(crypto.subtle, { type, value, pkcs8 })).toBe(true)
      expect(await dkimHalvesMatch(crypto.subtle, { type, value: other.value, pkcs8 })).toBe(false)
      expect(await dkimHalvesMatch(crypto.subtle, { type, value, pkcs8: other.pkcs8 })).toBe(false)
      expect(await dkimHalvesMatch(crypto.subtle, { type, value: 'p=%%', pkcs8 })).toBe(false)
      expect(await dkimHalvesMatch(crypto.subtle, { type, value, pkcs8: 'nothing' })).toBe(false)
    }
  })
})

describe('a browser that cannot', () => {
  test('without Web Crypto the page says so', async () => {
    expect(await makeDkimKey(DKIM_KEY_TYPES.RSA_2048, undefined)).toEqual({
      key: null,
      error: DKIM_KEY_ERRORS.NO_CRYPTO,
    })
  })

  test('without Ed25519 it names Ed25519, and another failure stays a failure', async () => {
    const refusing = subtleWith({
      generateKey: () => Promise.reject(new DOMException('no', 'NotSupportedError')),
    })

    expect((await makeDkimKey(DKIM_KEY_TYPES.ED25519, refusing)).error).toBe(
      DKIM_KEY_ERRORS.NO_ED25519,
    )
    expect((await makeDkimKey(DKIM_KEY_TYPES.RSA_2048, refusing)).error).toBe(
      DKIM_KEY_ERRORS.FAILED,
    )
  })

  test('a pair whose halves do not belong together is never shown', async () => {
    const other = Buffer.from(dkimPublicKeyIn(keyOf(DKIM_KEY_TYPES.RSA_1024).value))
    const mixed = subtleWith({
      exportKey: (form: KeyFormat, key: CryptoKey) =>
        form === 'spki' ? Promise.resolve(other) : crypto.subtle.exportKey('pkcs8', key),
    })

    expect(await makeDkimKey(DKIM_KEY_TYPES.RSA_1024, mixed)).toEqual({
      key: null,
      error: DKIM_KEY_ERRORS.FAILED,
    })
  })
})

describe('reading DER', () => {
  test('a key cut at any byte gives nothing and never throws', () => {
    for (const type of TYPES) {
      const whole = bytesOfPem(keyOf(type).pkcs8)
      for (let length = 0; length < whole.length; length += 1) {
        const cut = whole.subarray(0, length)
        expect(pkcs1Of(cut)).toBeNull()
        expect(ed25519SeedOf(cut)).toBeNull()
      }
    }
  })

  test('each reader takes only its own kind of key', () => {
    const rsa = bytesOfPem(keyOf(DKIM_KEY_TYPES.RSA_1024).pkcs8)
    const ed25519 = bytesOfPem(keyOf(DKIM_KEY_TYPES.ED25519).pkcs8)

    expect(ed25519SeedOf(rsa)).toBeNull()
    expect(pkcs1Of(ed25519)).toBeNull()
  })

  test('a length that lies, an endless length and a length of too many bytes are refused', () => {
    expect(derPartAt(Uint8Array.of(0x30, 0x05, 0x00), 0, 3)).toBeNull()
    expect(derPartAt(Uint8Array.of(0x30, 0x80, 0x00, 0x00), 0, 4)).toBeNull()
    expect(derPartAt(Uint8Array.of(0x30, 0x84, 0xff, 0xff, 0xff, 0xff), 0, 6)).toBeNull()
    expect(derPartAt(Uint8Array.of(0x30, 0x85, 0, 0, 0, 0, 1, 0), 0, 8)).toBeNull()
    expect(derPartAt(Uint8Array.of(), 0, 0)).toBeNull()
    expect(derPartAt(Uint8Array.of(0x30, 0x81, 0x01, 0x07), 0, 4)).toEqual({
      tag: 0x30,
      from: 3,
      end: 4,
    })
  })
})

describe('the bytes the tools share', () => {
  test('base64 and hex go there and back, for every byte and for more than one chunk', () => {
    const bytes = Uint8Array.from({ length: 70_000 }, (_, at) => at % 256)

    expect(base64Of(bytes)).toBe(Buffer.from(bytes).toString('base64'))
    expect(Buffer.from(bytesOfBase64(base64Of(bytes))).equals(Buffer.from(bytes))).toBe(true)
    expect(hexOf(bytes)).toBe(Buffer.from(bytes).toString('hex'))
    expect(Buffer.from(bytesOfHex(hexOf(bytes))).equals(Buffer.from(bytes))).toBe(true)
  })

  test('the URL alphabet reads like the other one, and wrong text gives nothing', () => {
    expect(bytesOfBase64('-_-_')).toEqual(bytesOfBase64('+/+/'))
    expect(bytesOfBase64('a')).toBeNull()
    expect(bytesOfBase64('%%%%')).toBeNull()
    expect(bytesOfHex('abc')).toBeNull()
    expect(bytesOfHex('zz')).toBeNull()
    expect(bytesOfHex('')).toBeNull()
  })
})

describe('the names', () => {
  test('a domain is read out of what people paste', () => {
    const typed: Record<string, string | null> = {
      'example.com': 'example.com',
      ' Example.COM. ': 'example.com',
      'https://www.example.com/a?b#c': 'www.example.com',
      'ada@example.com': 'example.com',
      'mailto:ada@example.com': 'example.com',
      'example.com:25': 'example.com',
      'Ada Lovelace <ada@example.com>': 'example.com',
      '"example.com"': 'example.com',
      'exam\u200bple.com': 'example.com',
      'münchen.example': 'xn--mnchen-3ya.example',
      'xn--mnchen-3ya.example': 'xn--mnchen-3ya.example',
      localhost: null,
      '192.0.2.1': null,
      '2001:db8::1': null,
      '0x7f.1': null,
      'a..example.com': null,
      '-a.example.com': null,
      'a_b.example.com': null,
      'two words.com': null,
      'example.123': null,
      '.': null,
      '@': null,
      '': null,
    }
    for (const [given, wanted] of Object.entries(typed)) {
      expect({ given, read: dkimDomainOf(given) }).toEqual({ given, read: wanted })
    }
  })

  test('a selector is one or more labels of letters, digits and hyphens', () => {
    const typed: Record<string, string | null> = {
      s1: 's1',
      ' S1 ': 's1',
      '2027.march': '2027.march',
      's1._domainkey': 's1',
      's1._domainkey.example.com': 's1',
      's\u200b1': 's1',
      a_b: null,
      '-a': null,
      'a-': null,
      'a b': null,
      "'s1'": 's1',
      "s'1": null,
      's1"; x': null,
      '': null,
      [`${'x'.repeat(63)}`]: 'x'.repeat(63),
      [`${'x'.repeat(64)}`]: null,
    }
    for (const [given, wanted] of Object.entries(typed)) {
      expect({ given, read: dkimSelectorOf(given) }).toEqual({ given, read: wanted })
    }
  })

  test('the short name leaves out the main domain, also under a shared ending', () => {
    expect(namesOf('example.com')).toEqual({
      domain: 'example.com',
      selector: 's1',
      zone: 'example.com',
      host: 's1._domainkey',
      full: 's1._domainkey.example.com',
    })
    expect(namesOf('mail.example.com')).toMatchObject({
      zone: 'example.com',
      host: 's1._domainkey.mail',
      full: 's1._domainkey.mail.example.com',
    })
    expect(namesOf('example.co.uk')).toMatchObject({
      zone: 'example.co.uk',
      host: 's1._domainkey',
    })
  })

  test('each wrong field gets its own reason', () => {
    const reasons = (domain: string, selector: string) => {
      const { names, domainError, selectorError } = dkimNamesOf(domain, selector)
      return [names, domainError, selectorError]
    }
    const label = 'a'.repeat(60)

    expect(reasons('', '')).toEqual([null, DKIM_NAME_ERRORS.NO_DOMAIN, DKIM_NAME_ERRORS.NO_SELECTOR])
    expect(reasons('x', 'a b')).toEqual([null, DKIM_NAME_ERRORS.DOMAIN, DKIM_NAME_ERRORS.SELECTOR])
    expect(reasons(`${label}.${label}.${label}.${label}`, 'march')).toEqual([
      null,
      null,
      DKIM_NAME_ERRORS.TOO_LONG,
    ])
  })

  test('a very long paste is read at once', () => {
    const begun = performance.now()
    for (const piece of ['a', 'a.', '.', '/', '@', ':', '1', '-', '_domainkey.', '\u200b', ' ']) {
      dkimNamesOf(piece.repeat(1_000_000), piece.repeat(1_000_000))
    }

    expect(performance.now() - begun).toBeLessThan(1_000)
  })
})

describe('the record in a zone file', () => {
  test('a long value stands in quoted strings that join to it, a short one in one', () => {
    for (const type of TYPES) {
      const { value } = keyOf(type)
      const line: string = dkimZoneLine('s1._domainkey.example.com', value)
      const strings = [...line.matchAll(/"([^"]*)"/g)].map(([, text]) => text ?? '')

      expect(line.startsWith('s1._domainkey.example.com. IN TXT ')).toBe(true)
      expect(strings.join('')).toBe(value)
      expect(strings.every((text) => text.length <= 255)).toBe(true)
      expect(line.includes('(')).toBe(strings.length > 1)
      expect(line.endsWith(')')).toBe(strings.length > 1)
    }
  })
})

describe('the settings of a mail server', () => {
  const names = namesOf('example.com')
  const textOf = (server: string, type: string, given = names): string =>
    dkimServerFiles(server, type, given)
      .map(({ name, code }: { name: string; code: string }) => `${name}\n${code}`)
      .join('\n\n')

  test('OpenDKIM with one RSA key', () => {
    expect(textOf(DKIM_SERVERS.OPENDKIM, DKIM_KEY_TYPES.RSA_2048)).toBe(`opendkim.conf
Domain      example.com
Selector    s1
KeyFile     /etc/opendkim/keys/example.com.s1.key`)
  })

  test('OpenDKIM with Ed25519 beside an RSA key, as its manual writes the tables', () => {
    const both = namesOf('example.com', 'ed1')

    expect(textOf(DKIM_SERVERS.OPENDKIM, DKIM_KEY_TYPES.ED25519, both)).toBe(`opendkim.conf
KeyTable              file:/etc/opendkim/KeyTable
SigningTable          refile:/etc/opendkim/SigningTable
MultipleSignatures    yes

/etc/opendkim/KeyTable
rsa-key    example.com:s1:/etc/opendkim/keys/example.com.s1.key:rsa-sha256
ed-key     example.com:ed1:/etc/opendkim/keys/example.com.ed1.key:ed25519-sha256

/etc/opendkim/SigningTable
*@example.com    rsa-key
*@example.com    ed-key`)
  })

  test('Rspamd with one key, and with use_esld off only for a subdomain', () => {
    const plain = textOf(DKIM_SERVERS.RSPAMD, DKIM_KEY_TYPES.RSA_2048)
    const under = textOf(DKIM_SERVERS.RSPAMD, DKIM_KEY_TYPES.RSA_2048, namesOf('mail.example.com'))

    expect(plain).toBe(`local.d/dkim_signing.conf
domain {
  example.com {
    path = "/var/lib/rspamd/dkim/example.com.s1.key";
    selector = "s1";
  }
}`)
    expect(under.startsWith('local.d/dkim_signing.conf\nuse_esld = false;\n\ndomain {')).toBe(true)
    expect(under).toContain('  mail.example.com {')
  })

  test('the RSA key beside an Ed25519 one never has the same selector', () => {
    expect(dkimRsaSelectorBeside('ed1')).toBe('s1')
    expect(dkimRsaSelectorBeside('s1')).toBe('s2')
    for (const server of [DKIM_SERVERS.OPENDKIM, DKIM_SERVERS.RSPAMD]) {
      const code = textOf(server, DKIM_KEY_TYPES.ED25519)
      expect(code).toContain('example.com.s1.key')
      expect(code).toContain('example.com.s2.key')
    }
  })

  test('Nodemailer gets code that parses, and none for a key it cannot use', () => {
    const [file] = dkimServerFiles(DKIM_SERVERS.NODEMAILER, DKIM_KEY_TYPES.RSA_2048, names)

    expect(new Bun.Transpiler({ loader: 'js' }).scanImports(file.code).map(({ path }) => path)).toEqual([
      'node:fs',
      'nodemailer',
    ])
    expect(file.code).toContain("keySelector: 's1'")
    expect(file.code).toContain("readFileSync('./example.com.s1.key', 'utf8')")
    expect(dkimServerFiles(DKIM_SERVERS.NODEMAILER, DKIM_KEY_TYPES.ED25519, names)).toEqual([])
  })

  test('every server names the file the page lets a person download', () => {
    for (const server of Object.values<string>(DKIM_SERVERS)) {
      for (const type of TYPES) {
        const code = textOf(server, type)
        if (code) expect(code).toContain(dkimFileName(names, 'pkcs8'))
        expect(code).not.toContain('undefined')
      }
    }
  })

  test('the two commands that check a key', () => {
    expect(dkimLookupCommand(names)).toBe('nslookup -type=TXT s1._domainkey.example.com')
    expect(dkimPublicKeyCommand(DKIM_KEY_TYPES.RSA_2048, names)).toBe(
      'openssl pkey -in example.com.s1.key -pubout -outform DER | openssl base64 -A',
    )
    expect(dkimPublicKeyCommand(DKIM_KEY_TYPES.ED25519, names)).toBe(
      'openssl pkey -in example.com.s1.key -pubout -outform DER | tail -c 32 | openssl base64 -A',
    )
  })
})

describe('what the page says', () => {
  const answer = (type: string, count = 1, domain = 'example.com') => ({
    key: keyOf(type),
    names: namesOf(domain, DKIM_SELECTORS[type]),
    count,
  })

  test('the record lists the names, and the value in one piece', () => {
    const rows = dkimRecordRows(answer(DKIM_KEY_TYPES.RSA_2048, 1, 'mail.example.com'))

    expect(rows.map(({ label, value }: { label: string; value: string }) => [label, value])).toEqual([
      ['Key', 'RSA 2048'],
      ['Type', 'TXT'],
      ['Name, without example.com', 's1._domainkey.mail'],
      ['Full name', 's1._domainkey.mail.example.com'],
      ['Value', keyOf(DKIM_KEY_TYPES.RSA_2048).value],
    ])
  })

  test('each kind of key gets its own advice, and only the usual one is called good', () => {
    const kinds = TYPES.map((type) => {
      const advice = dkimFindings(answer(type), false).find(
        ({ id }: { id: string }) => id === 'type',
      )
      return [type, advice.kind, advice.title]
    })

    expect(kinds).toEqual([
      ['rsa-2048', 'good', '2048 bits is the length to take'],
      ['rsa-4096', 'warn', 'Check that your DNS provider takes 4096 bits'],
      ['ed25519', 'warn', 'Sign with an RSA key as well'],
      ['rsa-1024', 'warn', '1024 bits is weak'],
    ])
    expect(dkimFindings(answer(DKIM_KEY_TYPES.RSA_2048), false).at(-1).line).toContain(
      '410 characters, so a zone file holds it in 2 strings',
    )
  })

  test('only an Ed25519 pair is told that RSA alone may do', () => {
    for (const type of TYPES) {
      const ids = dkimFindings(answer(type), false).map(({ id }: { id: string }) => id)
      const isEd25519 = type === DKIM_KEY_TYPES.ED25519
      expect(ids).toEqual(['checked', 'type', ...(isEd25519 ? ['alone'] : [])])
    }
  })

  test('a second pair and a changed form are pointed out first', () => {
    const findings = dkimFindings(answer(DKIM_KEY_TYPES.RSA_2048, 2), true)

    expect(findings.map(({ id }: { id: string }) => id)).toEqual([
      'changed',
      'again',
      'checked',
      'type',
    ])
    expect(findings[0].line).toBe(
      'This is still the RSA 2048 pair for s1._domainkey.example.com. Make a new one for what the form says now.',
    )
  })

  test('the hidden private key shows nothing of the key', () => {
    for (const type of TYPES) {
      const { pkcs8, pkcs1, seed } = keyOf(type)
      for (const text of [pkcs8, pkcs1, seed].filter(Boolean)) {
        const masked: string = dkimMasked(text)
        const body = text.trimEnd().split('\n').filter((line: string) => !line.startsWith('-----'))
        expect(masked).toContain('•')
        for (const line of body) expect(masked).not.toContain(line)
        expect(masked.replace(/-----[A-Z ]+-----/g, '').replace(/[•\n]/g, '')).toBe('')
      }
    }
  })

  test('the lines about a server fit the key and the domain', () => {
    const lines = (server: string, type: string, domain = 'example.com'): string =>
      dkimServerLines(server, type, namesOf(domain, DKIM_SELECTORS[type])).join(' ')

    expect(lines(DKIM_SERVERS.OPENDKIM, DKIM_KEY_TYPES.ED25519)).toContain('the selector s1')
    expect(lines(DKIM_SERVERS.RSPAMD, DKIM_KEY_TYPES.RSA_2048)).not.toContain('use_esld')
    expect(lines(DKIM_SERVERS.RSPAMD, DKIM_KEY_TYPES.RSA_2048, 'mail.example.com')).toContain(
      'mail.example.com is a subdomain',
    )
    expect(lines(DKIM_SERVERS.NODEMAILER, DKIM_KEY_TYPES.ED25519)).toBe('')
  })

  test('the table of keys holds the lengths of real records', () => {
    expect(siteToolDkimTypesRows().map(([key, length]: string[]) => [key, length])).toEqual([
      ['RSA 2048', '410 characters, 2 strings'],
      ['RSA 4096', '754 characters, 3 strings'],
      ['Ed25519', '66 characters, 1 string'],
      ['RSA 1024', '234 characters, 1 string'],
    ])
    expect(siteToolDkimTagsRows().map(([tag]: string[]) => tag)).toEqual([
      'v',
      'k',
      'p',
      'h',
      's',
      't',
      'n',
    ])
  })

  test('every example makes the pair it names', () => {
    for (const { label, domain, type } of SITE_TOOL_DKIM_EXAMPLES) {
      expect(label()).toContain(domain)
      expect(namesOf(domain, DKIM_SELECTORS[type])).not.toBeNull()
    }
  })

  test('the questions are answered in 30 to 80 words, with every number filled in', () => {
    const questions = SITE_TOOL_DKIM_KEY_GENERATOR_COPY.questions()

    expect(questions.length).toBeGreaterThanOrEqual(4)
    for (const { q, a } of questions) {
      const words = a.split(' ').length
      expect({ q, fits: words >= 30 && words <= 80 }).toEqual({ q, fits: true })
      expect(a).not.toContain('undefined')
      expect(a).not.toContain('{')
    }
    expect(questions[1].a).toContain('the value of a 2048-bit key has 410')
  })

  test('the links under it lead to pages of the site, each with a title of its own', async () => {
    const pages: string[] = await Bun.file(
      resolve(import.meta.dir, '../../web/prerender-routes.json'),
    ).json()
    const cells = SITE_TOOL_DKIM_KEY_GENERATOR_COPY.more()
    const titles = cells.map(({ title }: { title: string }) => title)

    expect(cells.map(({ id }: { id: string }) => id)).toEqual([
      'docs-dns',
      'feature-domains',
      'post-self-hosted-email-api',
    ])
    expect(new Set(titles).size).toBe(titles.length)
    for (const { to } of cells) expect(pages).toContain(to)
  })
})
