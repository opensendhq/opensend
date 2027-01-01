import type { DashboardMailRead } from '@repo/api/types/interfaces/dashboard-host'
import type { DashboardBytes } from '@repo/api/types/types/dashboard-images'
import { describe, expect, test } from 'bun:test'
import {
  MAIL_TEST_BODY_BYTES,
  MAIL_TEST_BODY_TYPES,
  MAIL_TEST_BOUNDARY,
  MAIL_TEST_FIELDS_BYTES,
  MAIL_TEST_FIELDS_MANY,
  MAIL_TEST_GROUP,
  MAIL_TEST_GROUP_AUTHORS,
  MAIL_TEST_HOSTILE_BODIES,
  MAIL_TEST_HOSTILE_MS,
  MAIL_TEST_HOSTILE_VALUES,
  MAIL_TEST_LINE_END,
  MAIL_TEST_MEGABYTE,
  MAIL_TEST_NESTED,
  MAIL_TEST_NOTHING,
  MAIL_TEST_PART,
  MAIL_TEST_PARTS,
  MAIL_TEST_PARTS_END,
  MAIL_TEST_PARTS_HEAD,
  MAIL_TEST_PARTS_TOO_MANY,
  MAIL_TEST_PICTURE_BYTES,
  MAIL_TEST_PLAIN,
  MAIL_TEST_PLAIN_AUTHORS,
  MAIL_TEST_PLAIN_FIELDS,
  MAIL_TEST_TWO_AUTHORS,
  MAIL_TEST_WORDS_ONLY,
} from '#server/constants/mail-reader-tests'
import { mailReader } from '#server/lib/mail-reader'

const reads = mailReader()

const mailOf = (lines: readonly string[]): DashboardBytes =>
  new TextEncoder().encode(lines.join(MAIL_TEST_LINE_END))

const read = async (lines: readonly string[]): Promise<DashboardMailRead> => {
  const mail = await reads(mailOf(lines))
  if (!mail) throw new Error(lines.join(MAIL_TEST_LINE_END))
  return mail
}

const quickly = async (lines: readonly string[]): Promise<DashboardMailRead | null> => {
  const bytes = mailOf(lines)
  const began = performance.now()
  const mail = await reads(bytes)
  expect(performance.now() - began).toBeLessThan(MAIL_TEST_HOSTILE_MS)
  return mail
}

const filled = (piece: string, length: number): string =>
  piece.repeat(Math.ceil(length / piece.length))

const words = (bytes: Uint8Array | undefined): string => new TextDecoder().decode(bytes)

describe('a mail as it arrived', () => {
  test('is read with its fields in their order, unfolded, and its words decoded', async () => {
    const mail = await read(MAIL_TEST_PLAIN)
    expect(mail.fields.slice(0, MAIL_TEST_PLAIN_FIELDS.length)).toEqual(MAIL_TEST_PLAIN_FIELDS)
    expect(mail.fields).toContainEqual({ name: 'message-id', value: '<a1@example.net>' })
    expect(mail.fields).toContainEqual({ name: 'x-raw', value: 'Zoë' })
    expect(mail.from).toEqual(MAIL_TEST_PLAIN_AUTHORS)
    expect(mail.subject).toBe('Grüße aus Köln')
    expect(mail.text?.trim()).toBe('Schöne Grüße')
    expect(mail.html).toBeNull()
    expect(mail.files).toEqual([])
  })

  test('hands over its files as they came, the letters inside it included', async () => {
    const mail = await read(MAIL_TEST_PARTS)
    expect(mail.text?.trim()).toBe('See the picture.')
    expect(mail.html).toContain('<img src="cid:logo@example">')
    const [logo, report, letter, status] = mail.files
    expect(mail.files).toHaveLength(4)
    expect(logo).toMatchObject({
      contentType: 'image/png',
      contentId: 'logo@example',
      inline: true,
      content: new Uint8Array(MAIL_TEST_PICTURE_BYTES),
    })
    expect(report).toMatchObject({
      filename: '.._.._Jänner 2026.pdf',
      contentType: 'application/pdf',
      contentId: null,
      inline: false,
    })
    expect(words(report?.content)).toBe('%PDF')
    expect(letter).toMatchObject({ contentType: 'message/rfc822', inline: false })
    expect(words(letter?.content)).toContain('An older letter')
    expect(status?.contentType).toBe('message/delivery-status')
    expect(words(status?.content)).toContain('Status: 5.1.1')
    expect(mail.files.every(({ filename }) => filename !== '')).toBe(true)
  })

  test('shows every author it names, so that nobody can hide one behind another', async () => {
    const two = await read(MAIL_TEST_TWO_AUTHORS)
    expect(two.fields.filter(({ name }) => name === 'from')).toHaveLength(2)
    const group = await read(MAIL_TEST_GROUP)
    expect(group.from).toEqual(MAIL_TEST_GROUP_AUTHORS)
  })

  test('is taken without a subject, an author, a date or any words', async () => {
    const mail = await read(MAIL_TEST_WORDS_ONLY)
    expect(mail).toMatchObject({ subject: '', text: null, files: [] })
    expect(mail.html).toContain('<b>HTML</b>')
    expect(await read(MAIL_TEST_NOTHING)).toEqual({
      fields: [],
      from: [],
      subject: '',
      text: null,
      html: null,
      files: [],
    })
  })
})

describe('a mail that is made to take long', () => {
  test('is read in time that grows with its length, whatever its headers hold', async () => {
    for (const { name, piece } of MAIL_TEST_HOSTILE_VALUES) {
      await quickly([`${name}: a${filled(piece, MAIL_TEST_FIELDS_BYTES)}`, '', 'Hello'])
    }
    await quickly([filled(`a: b${MAIL_TEST_LINE_END}`, MAIL_TEST_FIELDS_BYTES), 'Hello'])
    const many = Array.from({ length: MAIL_TEST_FIELDS_MANY }, (_, index) => `x-${index}: b`)
    expect((await quickly([...many, '', 'Hello']))?.fields).toHaveLength(MAIL_TEST_FIELDS_MANY)
    await quickly([`Subject: a${filled(`${MAIL_TEST_LINE_END} `, MAIL_TEST_FIELDS_BYTES)}b`, '', 'Hello'])
  })

  test('is read once, whatever its text and its HTML hold', async () => {
    for (const type of MAIL_TEST_BODY_TYPES) {
      for (const piece of MAIL_TEST_HOSTILE_BODIES) {
        const mail = await quickly([`Content-Type: ${type}`, '', filled(piece, MAIL_TEST_BODY_BYTES)])
        expect(mail).not.toBeNull()
      }
    }
  }, 60_000)

  test('is refused with more parts, or a longer header, than any letter has', async () => {
    const parts = Array.from({ length: MAIL_TEST_PARTS_TOO_MANY }, () => MAIL_TEST_PART).flat()
    expect(await quickly([...MAIL_TEST_PARTS_HEAD, ...parts, MAIL_TEST_PARTS_END])).toBeNull()
    expect(await quickly([`Subject: ${filled('a', 2 * MAIL_TEST_MEGABYTE)}`, '', 'Hello'])).toBeNull()
  })

  test('is read however deep its parts lie in one another', async () => {
    const opened = Array.from({ length: MAIL_TEST_NESTED }, (_, depth) => [
      `Content-Type: multipart/mixed; boundary=${MAIL_TEST_BOUNDARY}${depth}`,
      '',
      `--${MAIL_TEST_BOUNDARY}${depth}`,
    ]).flat()
    await quickly([...opened, '', 'Hello'])
  })
})
