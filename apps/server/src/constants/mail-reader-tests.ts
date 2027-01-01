import type {
  DashboardMailAuthor,
  DashboardMailField,
} from '@repo/api/types/interfaces/dashboard-host'
import type { MailTestHostile } from '#server/types/interfaces/mail-reader-tests'

export const MAIL_TEST_LINE_END: string = '\r\n'

export const MAIL_TEST_BOUNDARY: string = 'part'

export const MAIL_TEST_PLAIN: string[] = [
  'Received: from mta.example.net by mx.cloudflare.net',
  'Authentication-Results: mx.cloudflare.net;',
  '\tdkim=pass header.d=example.net;',
  '  spf=pass smtp.mailfrom=bounce@example.net',
  'authentication-results: mx.example.net; dmarc=fail',
  'From: =?utf-8?q?Ren=C3=A9e_Hopper?= <renee@example.net>',
  'To: support@acme.test',
  'Subject: =?iso-8859-1?q?Gr=FC=DFe?= aus =?utf-8?b?S8O2bG4=?=',
  'Message-ID: <a1@example.net>',
  'Date: Wed, 30 Dec 2026 10:00:00 +0000',
  'X-Raw: Zoë',
  'Content-Type: text/plain; charset=iso-8859-1',
  'Content-Transfer-Encoding: quoted-printable',
  '',
  'Sch=F6ne Gr=FC=DFe',
  '',
]

export const MAIL_TEST_PLAIN_FIELDS: DashboardMailField[] = [
  { name: 'received', value: 'from mta.example.net by mx.cloudflare.net' },
  {
    name: 'authentication-results',
    value:
      'mx.cloudflare.net; dkim=pass header.d=example.net; spf=pass smtp.mailfrom=bounce@example.net',
  },
  { name: 'authentication-results', value: 'mx.example.net; dmarc=fail' },
]

export const MAIL_TEST_PLAIN_AUTHORS: DashboardMailAuthor[] = [
  { email: 'renee@example.net', name: 'Renée Hopper' },
]

export const MAIL_TEST_PARTS: string[] = [
  'From: Grace <grace@example.net>',
  'To: support@acme.test',
  'Subject: Two pictures and a report',
  'Content-Type: multipart/mixed; boundary=outer',
  '',
  '--outer',
  'Content-Type: multipart/related; boundary=inner',
  '',
  '--inner',
  'Content-Type: multipart/alternative; boundary=words',
  '',
  '--words',
  'Content-Type: text/plain; charset=utf-8',
  '',
  'See the picture.',
  '--words',
  'Content-Type: text/html; charset=utf-8',
  '',
  '<p>See the picture.<img src="cid:logo@example"></p>',
  '--words--',
  '--inner',
  'Content-Type: image/png',
  'Content-ID: <logo@example>',
  'Content-Transfer-Encoding: base64',
  '',
  'AAEC',
  '--inner--',
  '--outer',
  'Content-Type: application/pdf',
  "Content-Disposition: attachment; filename*=utf-8''..%2F..%2FJ%C3%A4nner%202026.pdf",
  'Content-Transfer-Encoding: base64',
  '',
  'JVBERg==',
  '--outer',
  'Content-Type: message/rfc822',
  '',
  'From: Ada <ada@example.net>',
  'Subject: The one before',
  '',
  'An older letter',
  '--outer',
  'Content-Type: message/delivery-status',
  '',
  'Reporting-MTA: dns; mta.example.net',
  '',
  'Final-Recipient: rfc822; ada@example.net',
  'Action: failed',
  'Status: 5.1.1',
  '',
  '--outer--',
  '',
]

export const MAIL_TEST_TWO_AUTHORS: string[] = [
  'From: The bank <hello@bank.test>',
  'From: Somebody <somebody@example.net>',
  'Subject: Two authors',
  '',
  'Hello',
  '',
]

export const MAIL_TEST_GROUP: string[] = [
  'From: "The team": Ada <ada@example.net>, grace@example.net;',
  'Subject: A group',
  '',
  'Hello',
  '',
]

export const MAIL_TEST_GROUP_AUTHORS: DashboardMailAuthor[] = [
  { email: 'ada@example.net', name: 'Ada' },
  { email: 'grace@example.net', name: null },
]

export const MAIL_TEST_WORDS_ONLY: string[] = [
  'From: ada@example.net',
  'Content-Type: text/html; charset=utf-8',
  '',
  '<p>Only <b>HTML</b></p>',
  '',
]

export const MAIL_TEST_NOTHING: string[] = ['', '']

export const MAIL_TEST_MEGABYTE: number = 1024 * 1024

export const MAIL_TEST_HOSTILE_MS: number = 5_000

export const MAIL_TEST_BODY_BYTES: number = 20 * MAIL_TEST_MEGABYTE

export const MAIL_TEST_BODY_TYPES: string[] = ['text/plain', 'text/html']

export const MAIL_TEST_FIELDS_BYTES: number = 1_000_000

export const MAIL_TEST_NESTED: number = 60

export const MAIL_TEST_FIELDS_MANY: number = 1_000

export const MAIL_TEST_PARTS_TOO_MANY: number = 1_100

export const MAIL_TEST_PART: string[] = [
  `--${MAIL_TEST_BOUNDARY}`,
  'Content-Type: image/png',
  '',
  'a',
]

export const MAIL_TEST_PARTS_END: string = `--${MAIL_TEST_BOUNDARY}--`

export const MAIL_TEST_PARTS_HEAD: string[] = [
  `Content-Type: multipart/mixed; boundary=${MAIL_TEST_BOUNDARY}`,
  '',
]

export const MAIL_TEST_PICTURE_BYTES: number[] = [0, 1, 2]

export const MAIL_TEST_HOSTILE_VALUES: MailTestHostile[] = [
  { name: 'Subject', piece: '=?utf-8?q?=3D?= ' },
  { name: 'Subject', piece: '=?utf-8?b?' },
  { name: 'From', piece: '"a\\' },
  { name: 'From', piece: '(' },
  { name: 'From', piece: '<' },
  { name: 'From', piece: 'a@b.c, ' },
  { name: 'From', piece: 'a: b: ' },
  { name: 'Content-Type', piece: '; a*0=b' },
  { name: 'Content-Type', piece: '; a="' },
  { name: 'Authentication-Results', piece: 'spf=pass (' },
]

export const MAIL_TEST_HOSTILE_BODIES: string[] = [
  'a ',
  '<',
  '<!--',
  '<img src="cid:',
  '<a href="',
  '&lt;',
  '=\r\n',
  'cid:a ',
  'https://a.test/ ',
]
