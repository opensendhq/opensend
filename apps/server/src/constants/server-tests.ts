import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_PLATFORM_TENANCIES } from '@repo/api/constants/dashboard-sets'
import type { AwsKey } from '@repo/api/types/interfaces/aws'
import type { FakeOpenEmailDomain } from '@repo/api/types/interfaces/fake-open-email'
import type { ServerEnv } from '#server/types/types/server'

export const SERVER_TEST_URL: string = 'http://localhost:3999'

export const SERVER_TEST_SECURE_URL: string = 'https://mail.acme.test'

export const SERVER_TEST_SETUP_ADDRESS: string = `${SERVER_TEST_URL}${APP_PATHS.DASHBOARD_SETUP}?code=`

export const SERVER_TEST_OPEN_HOST: string = '192.0.2.10'

export const SERVER_TEST_SECRET: string = 'a-test-secret-that-is-long-enough-to-be-taken'

export const SERVER_TEST_SETTINGS: ServerEnv = {
  SERVER_URL: SERVER_TEST_URL,
  AUTH_SECRET: SERVER_TEST_SECRET,
  SERVER_PORT: '0',
  SERVER_ENGINE: 'off',
  AUTH_DEV_CODES: 'on',
  NEXTMAIL_API_URL: 'http://127.0.0.1:1',
  OPENEMAIL_API_URL: 'http://127.0.0.1:1',
  CLOUDFLARE_EMAIL_API_URL: 'http://127.0.0.1:1',
  AWS_SES_API_URL: 'http://127.0.0.1:1',
}

export const SERVER_TEST_DOCUMENT_LINE: string = 'Total due: 120 EUR'

export const SERVER_TEST_DOCUMENT_TEXT: string = `[Page 1]\n${SERVER_TEST_DOCUMENT_LINE}`

export const SERVER_TEST_DOCUMENT_NAME: string = 'invoice.pdf'

export const SERVER_TEST_SWELLING_MEGABYTES: number = 1500

export const SERVER_TEST_SWELLING_BYTES_MAX: number = 10_000

export const SERVER_TEST_GROWTH_MAX_KILOBYTES: number = 300 * 1024

export const SERVER_TEST_ASK_SETTINGS: ServerEnv = {
  OPEN_ROUTER_API_KEY: 'a-key-that-is-never-used',
  OPEN_ROUTER_API_URL: 'http://127.0.0.1:1',
}

export const SERVER_TEST_MINIMAL: ServerEnv = {
  SERVER_URL: 'https://Mail.Example.com/',
  AUTH_SECRET: SERVER_TEST_SECRET,
  ENGINE_SMTP_PORT: '2525',
  MAIL_FROM: 'hello@example.com',
  UNRELATED: 'ignored',
}

export const SERVER_TEST_MINIMAL_URL: string = 'https://mail.example.com'

export const SERVER_TEST_BROKEN: ServerEnv = {
  SERVER_URL: 'https://mail.example.com/app',
  AUTH_SECRET: 'short',
  SERVER_PORT: '70000',
  SERVER_ENGINE: 'maybe',
  SERVER_SETUP_CODE: 'too-short',
}

export const SERVER_TEST_BROKEN_NAMES: string[] = [
  'SERVER_URL',
  'AUTH_SECRET',
  'SERVER_PORT',
  'SERVER_ENGINE',
  'SERVER_SETUP_CODE',
]

export const SERVER_TEST_TEMP_PREFIX: string = 'server-test-'

export const SERVER_TEST_SETUP_CODE: RegExp = /^[0-9a-f]{4}(-[0-9a-f]{4}){3}$/

export const SERVER_TEST_OWN_SETUP_CODE: string = 'Blue-Kettle-Harbor-42'

export const SERVER_TEST_COMPANY: string = 'Acme Mail'

export const SERVER_TEST_EMAIL: string = 'owner@example.com'

export const SERVER_TEST_STRANGER: string = 'stranger@example.com'

export const SERVER_TEST_STRANGER_CODE: string = `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=${SERVER_TEST_STRANGER}`

export const SERVER_TEST_PASSWORD: string = 'Correct-horse-9'

export const SERVER_TEST_NEXT_PASSWORD: string = 'Another-horse-7'

export const SERVER_TEST_WEAK_PASSWORD: string = 'short'

export const SERVER_TEST_PLAN_LIMITS: string = 'members=3'

export const SERVER_TEST_INVITED: string = 'grace@example.com'

export const SERVER_TEST_INVITED_NAME: string = 'Grace Hopper'

export const SERVER_TEST_TOKEN_PARAM: string = 'token'

export const SERVER_TEST_DOMAIN: string = 'mail.example.com'

export const SERVER_TEST_INDEX: string = '<!doctype html><title>the site</title>'

export const SERVER_TEST_PAGE: string = '<!doctype html><title>a page made at build time</title>'

export const SERVER_TEST_SHELL: string = '<!doctype html><title>the empty shell</title>'

export const SERVER_TEST_PAGE_DIR: string = 'blog'

export const SERVER_TEST_MCP_ADDRESS: RegExp = /^https?:\/\/[^/]+\/mcp$/

export const SERVER_TEST_ASSET: string = 'console.log("asset")'

export const SERVER_TEST_ASSETS_DIR: string = 'assets'

export const SERVER_TEST_ASSET_FILE: string = 'app.js'

export const SERVER_TEST_FONT: string = 'wOF2'

export const SERVER_TEST_FONTS_DIR: string = 'fonts'

export const SERVER_TEST_FONT_FILE: string = 'inter.woff2'

export const SERVER_TEST_SECRET_FILE: string = 'secret.txt'

export const SERVER_TEST_SECRET_TEXT: string = 'outside the site'

export const SERVER_TEST_KNOWN_TABLE: string = 'dashboard_rows'

export const SERVER_TEST_FILE_KEY: string = '../outside/logo.png'

export const SERVER_TEST_FILE_TYPE: string = 'image/png'

export const SERVER_TEST_FILE_BYTES: number[] = [137, 80, 78, 71]

export const SERVER_TEST_STREAM_KEY: string = 'inbound/ws_1/in_1/att_1_0'

export const SERVER_TEST_BROKEN_KEY: string = 'inbound/ws_1/in_1/att_1_1'

export const SERVER_TEST_OTHER_KEY: string = 'inbound/ws_10/in_2/att_2_0'

export const SERVER_TEST_STREAM_PREFIX: string = 'inbound/ws_1/'

export const SERVER_TEST_STREAM_ERROR: string = 'the stream broke'

export const SERVER_TEST_OTHERS_MODE: number = 0o077

export const SERVER_TEST_ENGINE_KEY: string =
  'nm_live_0123456789abcdef01234567_0123456789abcdefghijABCDEFGHIJ0123456789abc'

export const SERVER_TEST_ENGINE_MARK: string = 'answered by the engine'

export const SERVER_TEST_ENGINE_FAILURE: string = 'The engine could not take its port.'

export const SERVER_TEST_PLATFORM_KEY: string =
  'nm_live_89abcdef0123456789abcdef_ABCDEFGHIJ0123456789abcdefghij0123456789abc'

export const SERVER_TEST_OPEN_EMAIL_KEY: string = 'oek_0123456789abcdef0123456789abcdef0123456789'

export const SERVER_TEST_CLOUDFLARE_TOKEN: string = 'cf_test_token_0123456789abcdef0123456789'

export const SERVER_TEST_OTHER_SECRET: string = 'another secret that is long enough to be taken'

export const SERVER_TEST_OTHER_CLOUDFLARE_TOKEN: string = 'cf_another_token_0123456789abcdef0123456'

export const SERVER_TEST_CLOUDFLARE_ZONE: string = 'example.com'

export const SERVER_TEST_CLOUDFLARE_HOOKS: string[] = [
  API_PATHS.DASHBOARD_HOOK_CLOUDFLARE,
  API_PATHS.DASHBOARD_HOOK_CLOUDFLARE_MAIL,
]

export const SERVER_TEST_AMAZON_SES_KEY: AwsKey = {
  region: 'eu-west-1',
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}

export const SERVER_TEST_AMAZON_SES_ENV: ServerEnv = {
  AWS_SES_REGION: SERVER_TEST_AMAZON_SES_KEY.region,
  AWS_SES_ACCESS_KEY_ID: SERVER_TEST_AMAZON_SES_KEY.accessKeyId,
  AWS_SES_SECRET_ACCESS_KEY: SERVER_TEST_AMAZON_SES_KEY.secretAccessKey,
}

export const SERVER_TEST_HALF_KEY: ServerEnv = {
  AWS_SES_REGION: 'eu-middle-1',
  AWS_SES_SECRET_ACCESS_KEY: SERVER_TEST_AMAZON_SES_KEY.secretAccessKey,
}

export const SERVER_TEST_HALF_KEY_PROBLEMS: string[] = [
  'AWS_SES_ACCESS_KEY_ID has no value. AWS_SES_REGION, AWS_SES_ACCESS_KEY_ID, AWS_SES_SECRET_ACCESS_KEY are given together, or not at all.',
  'AWS_SES_REGION is "eu-middle-1", which is not an AWS Region this server offers for Amazon SES. Name another one, such as us-east-1.',
]

export const SERVER_TEST_OTHER_ACCESS_KEY_ID: string = 'AKIAI44QH8DHBEXAMPLE'

export const SERVER_TEST_QUEUE_WAIT_MS: number = 8_000

export const SERVER_TEST_QUEUE_LOOK_MS: number = 50

export const SERVER_TEST_QUEUE_QUIET_MS: number = 1_500

export const SERVER_TEST_RAW: BufferEncoding = 'latin1'

export const SERVER_TEST_SENDING_DOMAIN: string = 'send.example.com'

export const SERVER_TEST_SUPPORT: string = `support@${SERVER_TEST_SENDING_DOMAIN}`

export const SERVER_TEST_RECEIVING_DOMAIN: FakeOpenEmailDomain = {
  domain: SERVER_TEST_SENDING_DOMAIN,
  sendVerified: false,
  sendHold: null,
  sendOnly: false,
}

export const SERVER_TEST_LETTER: Record<string, string> = {
  from: `Acme <hello@${SERVER_TEST_SENDING_DOMAIN}>`,
  to: 'ada@example.org',
  subject: 'Your receipt',
  text: 'Thanks for your order.',
}

export const SERVER_TEST_OPEN_EMAIL_RECORDS: string[] = ['ownership', 'send']

export const SERVER_TEST_OPEN_EMAIL_BATCH: string = 'batch_over_the_wire'

export const SERVER_TEST_ARRIVAL_FILE: string = 'note.txt'

export const SERVER_TEST_ARRIVAL_BYTES: string = 'kept on the disk of the server'

export const SERVER_TEST_ARRIVAL: Record<string, unknown> = {
  deliveryId: 'dlv_over_the_wire',
  from: 'bounce@mailer.example.net',
  to: `support@${SERVER_TEST_SENDING_DOMAIN}`,
  size: 2048,
  message: {
    from: [{ email: 'grace@example.net', name: 'Grace Hopper' }],
    to: [{ email: `support@${SERVER_TEST_SENDING_DOMAIN}`, name: null }],
    subject: 'A question',
    text: 'See the note.',
    messageId: '<q1@example.net>',
    auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass', junk: false },
    attachments: [
      {
        filename: SERVER_TEST_ARRIVAL_FILE,
        contentType: 'text/plain',
        size: SERVER_TEST_ARRIVAL_BYTES.length,
        content: btoa(SERVER_TEST_ARRIVAL_BYTES),
        contentId: null,
        inline: false,
      },
    ],
  },
}

export const SERVER_TEST_MAIL: string = [
  'Authentication-Results: mx.cloudflare.net; dkim=pass header.d=example.net; dmarc=pass; spf=pass smtp.mailfrom=bounce@mailer.example.net',
  'From: Grace Hopper <grace@example.net>',
  `To: ${SERVER_TEST_SUPPORT}`,
  'Subject: =?utf-8?q?A_question_f=C3=BCr_you?=',
  'Message-ID: <q1@example.net>',
  'Date: Wed, 30 Dec 2026 10:00:00 +0000',
  'Content-Type: multipart/mixed; boundary=part',
  '',
  '--part',
  'Content-Type: text/plain; charset=utf-8',
  '',
  'See the note.',
  '--part',
  'Content-Type: text/plain',
  `Content-Disposition: attachment; filename=${SERVER_TEST_ARRIVAL_FILE}`,
  'Content-Transfer-Encoding: base64',
  '',
  btoa(SERVER_TEST_ARRIVAL_BYTES),
  '--part--',
  '',
].join('\r\n')

export const SERVER_TEST_MAIL_SUBJECT: string = 'A question für you'

export const SERVER_TEST_WORKSPACE_IN_HOOK: RegExp = /\/webhooks\/openemail\/([^/]+)$/

export const SERVER_TEST_PLATFORM_SETTINGS: ServerEnv = {
  NEXTMAIL_API_KEY: SERVER_TEST_PLATFORM_KEY,
}

export const SERVER_TEST_OWN_TENANCY_SETTINGS: ServerEnv = {
  ...SERVER_TEST_PLATFORM_SETTINGS,
  PLATFORM_TENANCY: DASHBOARD_PLATFORM_TENANCIES.OWN,
}

export const SERVER_TEST_PROXY_PEER: string = '127.0.0.1'

export const SERVER_TEST_REMOTE_PEER: string = '203.0.113.7'

export const SERVER_TEST_FORWARDED: string = '198.51.100.1, 203.0.113.9'

export const SERVER_TEST_NEAREST: string = '203.0.113.9'

export const SERVER_TEST_FORWARDED_READ: Record<string, string> = {
  '203.0.113.9:51234': '203.0.113.9',
  '[2001:db8::9]:443': '2001:db8::9',
  '[2001:db8::9]': '2001:db8::9',
  '2001:db8::9': '2001:db8::9',
  '::ffff:203.0.113.9': '203.0.113.9',
  'visitor-42': SERVER_TEST_PROXY_PEER,
  '203.0.113.9, unknown': SERVER_TEST_PROXY_PEER,
  '203.0.113.999': SERVER_TEST_PROXY_PEER,
  '203.0.113.9:x': SERVER_TEST_PROXY_PEER,
  '198.51.100.1,': SERVER_TEST_PROXY_PEER,
}

export const SERVER_TEST_PUBLIC_ADDRESSES: string[] = [
  '8.8.8.8',
  '100.63.255.255',
  '172.32.0.1',
  '192.169.0.1',
  '2a00:1450:4001:81b::200e',
  '64:ff9b::808:808',
  '::ffff:8.8.8.8',
]

export const SERVER_TEST_PRIVATE_ADDRESSES: string[] = [
  '0.0.0.0',
  '10.0.0.9',
  '100.64.0.1',
  '127.0.0.1',
  '127.8.8.8',
  '169.254.169.254',
  '172.16.0.1',
  '172.31.255.255',
  '192.168.1.1',
  '198.18.0.1',
  '224.0.0.1',
  '255.255.255.255',
  '::',
  '::1',
  '::ffff:10.0.0.9',
  '64:ff9b::a00:9',
  '64:ff9b::169.254.169.254',
  'fc00::1',
  'fd12:3456::1',
  'fe80::1',
  'ff02::1',
  '2001:db8::1',
  '2002:a00:9::1',
  'not an address',
  '',
]

export const SERVER_TEST_INSIDE_HOST: string = 'inside.example.com'

export const SERVER_TEST_HOOK_HOST: string = 'hooks.example.com'

export const SERVER_TEST_HOOK_URL: string = `https://${SERVER_TEST_HOOK_HOST}:8443/hook?id=1`

export const SERVER_TEST_HOOK_PINNED: string[] = [
  'https://8.8.8.8:8443/hook?id=1',
  'https://[2a00:1450:4001:81b::200e]:8443/hook?id=1',
]

export const SERVER_TEST_HOOK_REFUSED: string = 'ECONNREFUSED'

export const SERVER_TEST_HOOK_RESET: string = 'ECONNRESET'

export const SERVER_TEST_HOOK_MISNAMED: string = 'ERR_TLS_CERT_ALTNAME_INVALID'

export const SERVER_TEST_LOOPBACK: string = '127.0.0.1'

export const SERVER_TEST_LOOKUPS: Record<string, string[]> = {
  [SERVER_TEST_HOOK_HOST]: ['2a00:1450:4001:81b::200e', '8.8.8.8'],
  'mixed.example.com': ['8.8.8.8', '10.0.0.9'],
  'nowhere.example.com': [],
  [SERVER_TEST_INSIDE_HOST]: ['10.0.0.9'],
}

export const SERVER_TEST_CONTAINER_PEER: string = '172.18.0.4'

export const SERVER_TEST_MAPPED_PEER: string = '::ffff:172.18.0.4'

export const SERVER_TEST_LAN_PEER: string = '192.168.1.20'

export const SERVER_TEST_PRIVATE_RANGES: string[] = ['10.0.0.0/8', '172.16.0.0/12', 'fc00::/7']

export const SERVER_TEST_RANGE_SETTING: string = '10.0.0.0/8, 172.16.0.0/12 ,fc00::/7,'

export const SERVER_TEST_BAD_RANGES: string = '172.16.0.0/40,not-an-address,10.0.0.0/8'

export const SERVER_TEST_UNREAD_RANGES: string[] = ['172.16.0.0/40', 'not-an-address']

export const SERVER_TEST_HEX: RegExp = /^[0-9a-f]{64}$/

export const SERVER_TEST_SLOW_MS: number = 16_000

export const SERVER_TEST_SLOW_TIMEOUT_MS: number = 30_000

export const SERVER_TEST_SLOW_MAIL_MS: number = 14_000

export const SERVER_TEST_SLOW_MAIL_PARTS: number = 28

export const SERVER_TEST_SLOW_MAILS: number = 2

export const SERVER_TEST_CHECK_MS: number = 300

export const SERVER_TEST_STOP_GRACE_MS: number = 300

export const SERVER_TEST_STOP_MOST_MS: number = 3_000

export const SERVER_TEST_SETTLE_MS: number = 5

export const SERVER_TEST_HALF_HEADER: string = 'GET / HTTP/1.1\r\nHost: localhost\r\nX-Half: '

export const SERVER_TEST_HALF_BODY: string = [
  `POST ${API_PATHS.DASHBOARD_EMAILS} HTTP/1.1`,
  'Host: localhost',
  'Content-Type: application/json',
  'Content-Length: 1000',
  '',
  '{"half":',
].join('\r\n')

export const SERVER_TEST_WHOLE_REQUEST: string = 'GET / HTTP/1.1\r\nHost: localhost\r\n\r\n'

export const SERVER_TEST_BODY_PARTS: string[] = ['{"half":', '1}']
