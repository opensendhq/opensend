import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_PLATFORM_TENANCIES } from '@repo/api/constants/dashboard-sets'
import type { FakeOpenEmailDomain } from '@repo/api/types/interfaces/fake-open-email'
import type { ServerEnv } from '#server/types/types/server'

export const SERVER_TEST_URL: string = 'http://localhost:3999'

export const SERVER_TEST_SETUP_ADDRESS: string = `${SERVER_TEST_URL}${APP_PATHS.DASHBOARD_SETUP}?code=`

export const SERVER_TEST_SECRET: string = 'a-test-secret-that-is-long-enough-to-be-taken'

export const SERVER_TEST_SETTINGS: ServerEnv = {
  SERVER_URL: SERVER_TEST_URL,
  AUTH_SECRET: SERVER_TEST_SECRET,
  SERVER_PORT: '0',
  SERVER_ENGINE: 'off',
  AUTH_DEV_CODES: 'on',
  NEXTMAIL_API_URL: 'http://127.0.0.1:1',
  OPENEMAIL_API_URL: 'http://127.0.0.1:1',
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

export const SERVER_TEST_SENDING_DOMAIN: string = 'send.example.com'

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

export const SERVER_TEST_CONTAINER_PEER: string = '172.18.0.4'

export const SERVER_TEST_MAPPED_PEER: string = '::ffff:172.18.0.4'

export const SERVER_TEST_LAN_PEER: string = '192.168.1.20'

export const SERVER_TEST_PRIVATE_RANGES: string[] = ['10.0.0.0/8', '172.16.0.0/12', 'fc00::/7']

export const SERVER_TEST_RANGE_SETTING: string = '10.0.0.0/8, 172.16.0.0/12 ,fc00::/7,'

export const SERVER_TEST_BAD_RANGES: string = '172.16.0.0/40,not-an-address,10.0.0.0/8'

export const SERVER_TEST_UNREAD_RANGES: string[] = ['172.16.0.0/40', 'not-an-address']

export const SERVER_TEST_HEX: RegExp = /^[0-9a-f]{64}$/
