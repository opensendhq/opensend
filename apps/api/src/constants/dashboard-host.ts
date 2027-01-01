import { AMAZON_SES_NAME } from '#api/constants/amazon-ses-names'
import { APP_NAME } from '#api/constants/app-config'
import { CLOUDFLARE_NAME } from '#api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import type {
  DashboardHost,
  DashboardHostObjects,
  DashboardServerSendingProblems,
  DashboardServerSendings,
} from '#api/types/interfaces/dashboard-host'

export const DASHBOARD_HOST_NONE: DashboardHost = {
  setupCode: null,
  engine: false,
  running: null,
  platformUrl: null,
  smtp: null,
}

export const DASHBOARD_PRIVATE_ADDRESS: string =
  'This address leads into a private network, so nothing was sent to it. The owner of this server can allow such addresses with SERVER_PRIVATE_HOSTS=on.'

export const DASHBOARD_SERVER_SENDINGS: DashboardServerSendings = {
  PLATFORM: 'platform',
  ENGINE: 'engine',
  OPENEMAIL: 'openemail',
  CLOUDFLARE: 'cloudflare',
  SES: 'ses',
}

export const DASHBOARD_HOST_OBJECTS: DashboardHostObjects = {
  SERVER_SENDING: 'server_sending',
}

export const DASHBOARD_SERVER_KEY_MAX: number = 512

export const DASHBOARD_SERVER_ACCESS_KEY_ID: RegExp = /^\w{16,128}$/

export const DASHBOARD_SERVER_SENDING_PROBLEMS: DashboardServerSendingProblems = {
  noEngine: 'The engine is not installed on this server, so it cannot be chosen.',
  noKey: `Send the API key of ${APP_NAME} as platformKey: this server holds none yet.`,
  noOpenEmailKey: `Send the account API key of ${OPEN_EMAIL_NAME} as openEmailKey: this server holds none yet.`,
  noCloudflareToken: `Send the API token of ${CLOUDFLARE_NAME} as cloudflareToken: this server holds none yet.`,
  noAmazonSesKey: `Send the access key of ${AMAZON_SES_NAME} as amazonSesKey: this server holds none yet.`,
  noVault: 'This server cannot keep a key, because its secret is too short.',
  keyRefused: `${APP_NAME} did not accept the key sent as platformKey. Check that it is whole and still active.`,
  domains: (count) =>
    `This server has ${count} ${count === 1 ? 'domain' : 'domains'} registered with the way it sends now. A domain belongs to one way of sending, with DNS records of its own, so remove ${count === 1 ? 'it' : 'them'} first and add ${count === 1 ? 'it' : 'them'} again after the change.`,
  otherDomains: (count) =>
    `This server has ${count} ${count === 1 ? 'domain' : 'domains'} from another way of sending. A domain belongs to one way of sending, with DNS records of its own, so remove ${count === 1 ? 'it' : 'them'} first and add ${count === 1 ? 'it' : 'them'} again after the change.`,
  accountDomains: (count) =>
    `This server has ${count} ${count === 1 ? 'domain' : 'domains'} registered in the AWS account and Region it sends from now. A domain belongs to one Region of one account, with DNS records of its own, so remove ${count === 1 ? 'it' : 'them'} first and add ${count === 1 ? 'it' : 'them'} again after the change.`,
}

export const DASHBOARD_SERVER_KEY_UNFIT: string = 'errors.dashboard.sendingKeyUnfit'

export const DASHBOARD_SETUP_SIGNED: string = 'setup'

export const DASHBOARD_SETUP_CODE_LENGTH: number = 16

export const DASHBOARD_SETUP_CODE_GROUPS: RegExp = /.{1,4}/g

export const DASHBOARD_SETUP_CODE_SPLIT: string = '-'

export const DASHBOARD_SETUP_CODE_NOISE: RegExp = /[\s-]+/g

export const DASHBOARD_SETUP_CODE_MIN: number = 12

export const DASHBOARD_SETUP_CODE_MAX: number = 128

export const DASHBOARD_SETUP_CODE_SAFE: RegExp = /^[a-z0-9._-]+$/i

export const dashboardSetupCodePlain = (code: string): string =>
  code.replace(DASHBOARD_SETUP_CODE_NOISE, '').toLowerCase()

export const dashboardSetupCodeFits = (code: string): boolean =>
  DASHBOARD_SETUP_CODE_SAFE.test(code) &&
  code.length <= DASHBOARD_SETUP_CODE_MAX &&
  dashboardSetupCodePlain(code).length >= DASHBOARD_SETUP_CODE_MIN

export const DASHBOARD_SETUP_CODE_PARAM: string = 'code'

export const DASHBOARD_SETUP_THROTTLE: string = 'setup'

export const DASHBOARD_SETUP_NETWORK_THROTTLE: string = 'setup-network'

export const DASHBOARD_SETUP_EVERYONE: string = 'everyone'

export const DASHBOARD_SETUP_ATTEMPTS: number = 200

export const DASHBOARD_SETUP_NETWORK_ATTEMPTS: number = 10

export const DASHBOARD_SETUP_CREATED: number = 201

export const DASHBOARD_SETUP_STATUS: Record<string, number> = {
  setup_done: 409,
  setup_code_wrong: 403,
  too_many_attempts: 429,
  account_exists: 409,
  password_weak: 422,
}

export const DASHBOARD_SETUP_MESSAGES: Record<string, string> = {
  setup_done: 'This server is set up already. Sign in with the account that owns it.',
  setup_code_wrong:
    'That is not the setup code of this server. The server prints it when it starts, and its owner command shows it.',
  too_many_attempts: 'Too many tries at the setup code. Wait a few minutes and try again.',
  account_exists: 'This address already has an account here. The owner command hands it the server.',
  password_weak: 'That password does not meet the rules.',
}

export const DASHBOARD_RESET_MINUTES: number = 30

export const DASHBOARD_RESET_MS: number = DASHBOARD_RESET_MINUTES * 60_000

export const DASHBOARD_RESET_SIGNED: string = 'password-reset'

export const DASHBOARD_RESET_SIGNED_JOIN: string = '\n'

export const DASHBOARD_RESET_TOKEN_SPLIT: string = '.'

export const DASHBOARD_RESET_TOKEN_PARTS: number = 3

export const DASHBOARD_RESET_TOKEN_PARAM: string = 'token'

export const DASHBOARD_RESET_TOKEN_MAX: number = 512

export const DASHBOARD_RESET_LINK_SLOT: string = 'link'

export const DASHBOARD_RESET_NETWORK_THROTTLE: string = 'password-reset-network'

export const DASHBOARD_RESET_ADDRESS_THROTTLE: string = 'password-reset-address'

export const DASHBOARD_RESET_NETWORK_ASKS: number = 10

export const DASHBOARD_RESET_ADDRESS_ASKS: number = 3

export const DASHBOARD_RESET_ASKED: number = 202

export const DASHBOARD_RESET_STATUS: Record<string, number> = {
  reset_off: 409,
  reset_gone: 410,
  too_many_attempts: 429,
  password_weak: 422,
}

export const DASHBOARD_RESET_MESSAGES: Record<string, string> = {
  reset_off:
    'This server cannot email a link for a new password. Its owner sets one with the password command.',
  reset_gone:
    'This link no longer works. A password was chosen with it or after it, or it is older than it may be. Ask for a new one.',
  too_many_attempts: 'Too many links were asked for. Wait a few minutes and try again.',
  password_weak: 'That password does not meet the rules.',
}
