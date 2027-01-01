import {
  PRODUCT_CLASS,
  PRODUCT_ENV_PREFIX,
  PRODUCT_IMAGE,
  PRODUCT_KEY_PREFIX,
  PRODUCT_PACKAGE,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import {
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_PLAIN_PORT,
  DASHBOARD_SMTP_PORT,
  DASHBOARD_SMTP_USER,
} from '@repo/api/constants/dashboard-smtp'
import { DASHBOARD_PLATFORM_KEY_SCOPES } from '@repo/api/constants/dashboard-platform'
import { DOCS_KEY_ENV, DOCS_URL_ENV } from '@/constants/docs'
import type { DocsWaySections } from '@/types/interfaces/docs'
import { APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { GITHUB_WEB_PATHS } from '@repo/api/constants/vendor-paths'

export const DOCS_HOSTING_COMMAND: string = PRODUCT_SERVER_COMMAND

export const DOCS_HOSTING_PACKAGE: string = PRODUCT_SERVER_PACKAGE

export const DOCS_HOSTING_ENGINE: string = `@${APP_SLUG}/engine`

export const DOCS_HOSTING_PLATFORM_KEY: string = `${APP_SLUG.toUpperCase()}_API_KEY`

export const DOCS_HOSTING_PLATFORM_TENANCY: string = 'PLATFORM_TENANCY'

export const DOCS_HOSTING_OPEN_EMAIL_KEY: string = 'OPENEMAIL_API_KEY'

export const DOCS_HOSTING_OPEN_EMAIL_URL: string = 'OPENEMAIL_API_URL'

export const DOCS_HOSTING_CLOUDFLARE_TOKEN: string = 'CLOUDFLARE_EMAIL_TOKEN'

export const DOCS_HOSTING_CLOUDFLARE_URL: string = 'CLOUDFLARE_EMAIL_API_URL'

export const DOCS_HOSTING_AMAZON_SES_REGION: string = 'AWS_SES_REGION'

export const DOCS_HOSTING_AMAZON_SES_KEY_ID: string = 'AWS_SES_ACCESS_KEY_ID'

export const DOCS_HOSTING_AMAZON_SES_SECRET: string = 'AWS_SES_SECRET_ACCESS_KEY'

export const DOCS_HOSTING_AMAZON_SES_URL: string = 'AWS_SES_API_URL'

export const DOCS_HOSTING_AMAZON_SES_REGION_SAMPLE: string = 'eu-central-1'

export const DOCS_HOSTING_AMAZON_SES_PRODUCTION: string =
  'https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html'

export const DOCS_HOSTING_AMAZON_SES_FILES: string =
  'https://docs.aws.amazon.com/ses/latest/dg/header-fields.html#mime-types'

export const DOCS_HOSTING_PRIVATE_HOSTS: string = 'SERVER_PRIVATE_HOSTS'

export const DOCS_WAY_SECTIONS: DocsWaySections = {
  WHAT: 'what',
  SETUP: 'setup',
  TOKEN: 'token',
  POLICY: 'policy',
  RECORDS: 'records',
  SERVER_RECORDS: 'server-records',
  MAILBOX: 'mailbox',
  PRODUCTION: 'production',
  COST: 'cost',
  LIMITS: 'limits',
  REGIONS: 'regions',
  MARKETING: 'marketing',
  DELIVERY: 'delivery',
  RECEIVING: 'receiving',
  SUPPRESSIONS: 'suppressions',
  WORKSPACES: 'workspaces',
  DOMAINS: 'domains',
  ACCOUNT: 'account',
  REMOVING: 'removing',
  DIFFERENCES: 'differences',
  SETTINGS: 'settings',
  RELAY: 'relay',
  CLIENT: 'client',
  MESSAGE: 'message',
  REPLIES: 'replies',
  REACH: 'reach',
}

export const DOCS_HOSTING_LAST_OPEN_VERSION: string = '0.3.0'

export const DOCS_HOSTING_OPEN_EMAIL_SECTION: string = 'openemail'

export const DOCS_HOSTING_CLOUDFLARE_SECTION: string = 'cloudflare'

export const DOCS_HOSTING_AMAZON_SES_SECTION: string = 'amazon-ses'

export const DOCS_HOSTING_CHOOSE_SECTION: string = 'choose'

export const DOCS_HOSTING_PLATFORM_SECTION: string = APP_SLUG

export const DOCS_HOSTING_ENGINE_SECTION: string = 'engine'

export const DOCS_HOSTING_ENGINE_SOURCE: string = `https://github.com/${APP_SLUG}hq/engine`

export const DOCS_HOSTING_ENGINE_PORT: string = 'nc -vz gmail-smtp-in.l.google.com 25'

export const DOCS_HOSTING_ENGINE_RELAY: string = `ENGINE_DELIVERY=relay
ENGINE_RELAY_URL=smtp://user:password@smtp.example.net:587
ENGINE_SPF_INCLUDE=spf.example.net`

export const DOCS_HOSTING_ENGINE_COMPOSE: string = `services:
  ${PRODUCT_SLUG}:
    environment:
      ENGINE_DELIVERY: relay
      ENGINE_RELAY_URL: smtp://user:password@smtp.example.net:587
      ENGINE_SPF_INCLUDE: spf.example.net`

export const DOCS_HOSTING_ENGINE_ANSWERS: string = 'What the other mail server answers, and what follows'

export const DOCS_HOSTING_ENGINE_NAME_RECORDS: string = 'The records of the name of your server'

export const DOCS_HOSTING_ENGINE_DOMAIN_RECORDS: string = 'The records of a domain with the engine'

export const DOCS_HOSTING_PLATFORM_SCOPES: string = DASHBOARD_PLATFORM_KEY_SCOPES.map(
  (scope) => `\`${scope}\``,
).join(', ')

export const DOCS_HOSTING_PERCENT: number = 100

export const DOCS_HOSTING_INSTALL_FILE: string = 'install.sh'

export const DOCS_HOSTING_INSTALL: string = `curl -fsSL ${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.DEPLOY_SCRIPT, { file: DOCS_HOSTING_INSTALL_FILE })} \\
  | sudo bash -s https://mail.example.com`

export const DOCS_HOSTING_SETUP_PAGE: string = 'https://mail.example.com/setup'

export const DOCS_HOSTING_BOOT_FILE: string = 'cloud-init-docker.sh'

export const DOCS_HOSTING_HETZNER: string = `hcloud server create --name mail --type <type> --image <image> --ssh-key <key> --user-data-from-file ${DOCS_HOSTING_BOOT_FILE}`

export const DOCS_HOSTING_DIGITALOCEAN: string = `doctl compute droplet create mail --image <image> --size <size> --ssh-keys <key> --user-data-file ${DOCS_HOSTING_BOOT_FILE}`

export const DOCS_HOSTING_FIRST_BOOT: string = `${DOCS_HOSTING_HETZNER}
${DOCS_HOSTING_DIGITALOCEAN}`

export const DOCS_HOSTING_CONTAINERS_SECTION: string = 'containers'

export const DOCS_HOSTING_PLATFORMS_SECTION: string = 'platforms'

export const DOCS_HOSTING_INSTALL_SECTION: string = 'install'

export const DOCS_HOSTING_CLOUD_SECTION: string = 'cloud'

export const DOCS_HOSTING_OWNER: string = `ssh root@<server> ${DOCS_HOSTING_COMMAND} owner`

export const DOCS_HOSTING_OWNER_BY_COMMAND: string = `${DOCS_HOSTING_COMMAND} owner you@example.com`

export const DOCS_HOSTING_ONE_LINE: string = `curl -fsSL ${PRODUCT_SITE_URL}${APP_PATHS.SELF_HOST_INSTALLER} | sudo bash`

export const DOCS_HOSTING_DOCKER_INSTALL: string = `${DOCS_HOSTING_ONE_LINE} -s mail.example.com`

export const DOCS_HOSTING_DOCKER_COMMANDS: string = `${DOCS_HOSTING_COMMAND} status
${DOCS_HOSTING_COMMAND} logs
${DOCS_HOSTING_COMMAND} upgrade
${DOCS_HOSTING_COMMAND} password someone@example.com`

export const DOCS_HOSTING_CONTAINERS: string = `echo SERVER_NAME=mail.example.com > .env
docker compose up -d
docker compose exec ${PRODUCT_SLUG} ${DOCS_HOSTING_COMMAND} owner`

export const DOCS_HOSTING_RUN_IMAGE: string = `docker run -d --name ${PRODUCT_SLUG} -p 127.0.0.1:3000:3000 -v ${PRODUCT_SLUG}-data:/data \\
  -e SERVER_URL=https://mail.example.com ${PRODUCT_IMAGE}`

export const DOCS_HOSTING_IMAGE_VERSION: string = `${PRODUCT_ENV_PREFIX}_VERSION`

export const DOCS_HOSTING_BY_HAND: string = `bun add ${DOCS_HOSTING_PACKAGE}

export SERVER_URL=https://mail.example.com
export AUTH_SECRET="$(openssl rand -hex 32)"

bunx -p ${DOCS_HOSTING_PACKAGE} ${DOCS_HOSTING_COMMAND} start`

export const DOCS_HOSTING_COMMANDS: string = `${DOCS_HOSTING_COMMAND} status
${DOCS_HOSTING_COMMAND} logs
${DOCS_HOSTING_COMMAND} restart
${DOCS_HOSTING_COMMAND} upgrade`

export const DOCS_HOSTING_MAIL_FROM: string = `MAIL_FROM="Acme <hello@mail.example.com>"`

export const DOCS_HOSTING_ADDRESS: string = 'https://mail.example.com'

export const DOCS_HOSTING_SDK: string = `import { ${PRODUCT_CLASS} } from '${PRODUCT_PACKAGE}'

const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}(process.env.${DOCS_KEY_ENV}, { baseUrl: '${DOCS_HOSTING_ADDRESS}' })`

export const DOCS_HOSTING_CLIENTS_ENV: string = `export ${DOCS_KEY_ENV}=${PRODUCT_KEY_PREFIX}...
export ${DOCS_URL_ENV}=${DOCS_HOSTING_ADDRESS}`

export const DOCS_HOSTING_CLI_LOGIN: string = `${PRODUCT_SLUG} login --api-url ${DOCS_HOSTING_ADDRESS}`

export const DOCS_HOSTING_SMTP_SECTION: string = 'smtp'

export const DOCS_HOSTING_SMTP_ENV: string = `SERVER_SMTP_PORT=${DASHBOARD_SMTP_PORT}`

export const DOCS_HOSTING_SMTP_CLIENT: string = `import nodemailer from 'nodemailer'

const transport = nodemailer.createTransport({
  host: 'mail.example.com',
  port: ${DASHBOARD_SMTP_PORT},
  secure: true,
  auth: { user: '${DASHBOARD_SMTP_USER}', pass: process.env.${DOCS_KEY_ENV} },
})

const sent = await transport.sendMail({
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt for November',
  text: 'Thanks for your order.',
  headers: { '${DASHBOARD_SMTP_IDEMPOTENCY_HEADER}': 'receipt-1042' },
})

console.log(sent.response)`

export const DOCS_HOSTING_SMTP_RELAY: string = `SERVER_SMTP_API_URL=${DOCS_HOSTING_ADDRESS} SERVER_SMTP_PLAIN_PORT=${DASHBOARD_SMTP_PLAIN_PORT} ${DOCS_HOSTING_COMMAND} relay`
