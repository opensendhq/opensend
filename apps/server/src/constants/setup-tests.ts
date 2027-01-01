import { APP_NAME } from '@repo/api/constants/app-config'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_IMAGE } from '@repo/api/constants/product-config'
import type { StdioOptions } from 'node:child_process'
import { SERVER_COMMANDS, SERVER_ENV } from '#server/constants/server'
import { SERVER_ENGINE_PACKAGE } from '#server/constants/server-setup'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'

export const SETUP_TEST_URL: string = 'https://Mail.Example.com/'

export const SETUP_TEST_ORIGIN: string = 'https://mail.example.com'

export const SETUP_TEST_HOST: string = 'mail.example.com'

export const SETUP_TEST_SECRET: string = 'a-test-secret-that-is-long-enough-to-be-taken'

export const SETUP_TEST_REFUSED_URLS: string[] = [
  'http://mail.example.com',
  'https://localhost',
  'https://mail.example.com/app',
  'https://mail.example.com:8443',
  'https://user@mail.example.com',
  'not an address',
]

export const SETUP_TEST_TEMP_PREFIX: string = 'setup-test-'

export const SETUP_TEST_PROXY_TARGET: string = '127.0.0.1:3000'

export const SETUP_TEST_PORT_LINE: string = 'SERVER_PORT=3000'

export const SETUP_TEST_UNIT_LINES: string[] = [
  'AmbientCapabilities=CAP_NET_BIND_SERVICE',
  'CapabilityBoundingSet=CAP_NET_BIND_SERVICE',
  'NoNewPrivileges=true',
  'PrivateDevices=true',
  'ProtectKernelTunables=true',
  'ProtectSystem=strict',
  'Restart=on-failure',
  'RestrictAddressFamilies=AF_INET AF_INET6 AF_NETLINK AF_UNIX',
  'RestrictNamespaces=true',
  'SystemCallArchitectures=native',
]

export const SETUP_TEST_CERTIFICATE_LINES: string[] = [
  'CapabilityBoundingSet=CAP_CHOWN CAP_DAC_OVERRIDE CAP_FOWNER',
  'NoNewPrivileges=true',
  'PrivateNetwork=true',
  'PrivateTmp=true',
  'ProtectHome=true',
  'ProtectSystem=strict',
  'Restart=on-failure',
  'RestartSec=30',
  'RestrictAddressFamilies=AF_UNIX',
  'RestrictNamespaces=true',
  'StartLimitIntervalSec=0',
]

export const SETUP_TEST_SHELLS: string[] = ['sh', 'bash']

export const SETUP_TEST_SYNTAX_FLAG: string = '-n'

export const SETUP_TEST_FILE_MODE_MASK: number = 0o777

export const SETUP_TEST_WALK_URL: string = 'https://mail.acme.test'

export const SETUP_TEST_WALK_EMAIL: string = 'owner@acme.test'

export const SETUP_TEST_STUBS_DIR: string = 'stubs'

export const SETUP_TEST_CALLS_FILE: string = 'calls'

export const SETUP_TEST_BUSY_FILE: string = 'busy'

export const SETUP_TEST_COPY_FILE: string = 'user-data.sh'

export const SETUP_TEST_STDIO: StdioOptions = ['ignore', 'pipe', 'pipe']

export const SETUP_TEST_QUIET_COMMANDS: string[] = [
  'apt-get',
  'systemctl',
  'useradd',
  'runuser',
  'caddy',
  'gpg',
  'sleep',
]

export const SETUP_TEST_ROOT_IN_DATA: RegExp = /^(?:install|chown|chmod|mkdir|cp|mv)\b.*\$DATA_DIR\//m

export const SETUP_TEST_PACKAGE_COMMAND: string = 'apt-get'

export const SETUP_TEST_BUSY_TRIES: number = 2

export const SETUP_TEST_STUB_QUIET: string = [
  '#!/bin/sh',
  'echo "$(basename "$0") $*" >>"$CALLS"',
  '',
].join('\n')

export const SETUP_TEST_STUB_BUSY: string = [
  '#!/bin/sh',
  'echo "apt-get $*" >>"$CALLS"',
  'tries=$(cat "$BUSY" 2>/dev/null || echo 0)',
  `[ "$tries" -ge ${SETUP_TEST_BUSY_TRIES} ] && exit 0`,
  'echo $((tries + 1)) >"$BUSY"',
  'exit 1',
  '',
].join('\n')

export const SETUP_TEST_STUB_VERSION: string =
  'case "$*" in "-e "*version*) printf %s "$SERVES" ;; esac'

export const SETUP_TEST_STUB_RUNTIME: string = [
  '#!/bin/sh',
  'echo "bun HOME=$HOME $*" >>"$CALLS"',
  SETUP_TEST_STUB_VERSION,
  '',
].join('\n')

export const SETUP_TEST_HEALTHY: string = '{"status":"ok"}'

export const SETUP_TEST_UNWELL: string[] = ['', '<title>another program</title>']

export const SETUP_TEST_UNWELL_SAID: string = 'The server does not answer.'

export const SETUP_TEST_RUNNING_SAID: string = 'it is running'

export const SETUP_TEST_SAID_FILE: string = 'said'

export const SETUP_TEST_STUBS: Record<string, string> = {
  mktemp: ['#!/bin/sh', ': >"$SAID"', 'echo "$SAID"', ''].join('\n'),
  curl: [
    '#!/bin/sh',
    'echo "curl $*" >>"$CALLS"',
    'case "$*" in *"/v1/health") echo "$HEALTH" ;; esac',
    '',
  ].join('\n'),
  id: ['#!/bin/sh', '[ "$*" = "-u" ] || exit 1', 'echo 0', ''].join('\n'),
  install: [
    '#!/bin/sh',
    'for word in "$@"; do',
    '  case "$word" in /*) mkdir -p "$word" ;; esac',
    'done',
    '',
  ].join('\n'),
}

export const SETUP_TEST_STUBS_UNPOINTED: Record<string, string> = {
  getent: ['#!/bin/sh', 'exit 2', ''].join('\n'),
}

export const SETUP_TEST_STUBS_OFFLINE: Record<string, string> = {
  curl: ['#!/bin/sh', 'echo "curl: (6) Could not resolve host" >&2', 'exit 6', ''].join('\n'),
}

export const SETUP_TEST_SLOW_STARTED: string = 'the runtime starts'

export const SETUP_TEST_SLOW_DONE: string = 'the runtime is done'

export const SETUP_TEST_SLOW_SECONDS: number = 1

export const SETUP_TEST_LOOK_MS: number = 10

export const SETUP_TEST_STOP: NodeJS.Signals = 'SIGINT'

export const SETUP_TEST_PROXY_COMMAND: string = 'caddy'

export const SETUP_TEST_STUBS_SLOW: Record<string, string> = {
  curl: [
    '#!/bin/sh',
    'case "$*" in',
    `  *bun.sh*) echo 'echo "${SETUP_TEST_SLOW_STARTED}" >>"$CALLS"; ${SERVER_TEST_PATHS.WAIT} ${SETUP_TEST_SLOW_SECONDS}; echo "${SETUP_TEST_SLOW_DONE}" >>"$CALLS"' ;;`,
    'esac',
    '',
  ].join('\n'),
  gpg: ['#!/bin/sh', `${SERVER_TEST_PATHS.WAIT} 0.3`, 'exit 1', ''].join('\n'),
}

export const SETUP_TEST_UNPOINTED_SAID: string = 'mail.acme.test does not point anywhere yet'

export const SETUP_TEST_CERTIFICATE_SAID: string = 'waiting for the certificate'

export const SETUP_TEST_OFFLINE_SAID: string[] = [
  'Could not resolve host',
  'The runtime could not be fetched from bun.sh',
]

export const SETUP_TEST_EXAMPLE_REFUSAL: string = 'your own address'

export const SETUP_TEST_NO_OWNER: string = 'nobody owns it yet'

export const SETUP_TEST_STUB_OWNED: string = [
  '#!/bin/sh',
  '[ "$*" = "owner" ] && exit 0',
  'exit 1',
  '',
].join('\n')

export const SETUP_TEST_SETUP_LINE: string =
  'Set it up in a browser at https://mail.acme.test/setup?code=1a2b-3c4d-5e6f-7a8b (the setup code is 1a2b-3c4d-5e6f-7a8b)'

export const SETUP_TEST_COMMAND_LINE: string = 'Or make that account here with a command'

export const SETUP_TEST_STUB_UNOWNED: string = [
  '#!/bin/sh',
  'echo "Nobody owns this server yet."',
  `echo "${SETUP_TEST_SETUP_LINE}"`,
  `echo "${SETUP_TEST_COMMAND_LINE}"`,
  'exit 1',
  '',
].join('\n')

export const SETUP_TEST_OWN_CODE: string = 'Blue-Kettle-Harbor-42'

export const SETUP_TEST_SHORT_CODE: string = 'too-short'

export const SETUP_TEST_UNSAFE_CODE: string = 'a phrase; with a shell in it'

export const SETUP_TEST_CODE_REFUSALS: string[] = ['at least 12', 'nothing else']

export const SETUP_TEST_CODE_VARIABLE: string = 'SETUP_CODE'

export const SETUP_TEST_STUB_COPY: string = ['#!/bin/sh', 'shift 6', 'cp "$1" "$2"', ''].join('\n')

export const SETUP_TEST_COPY_COMMAND: string = 'install'

export const SETUP_TEST_ISSUERS: string[] = [
  'acme-v02.api.letsencrypt.org-directory',
  'acme.zerossl.com-v2-dv90',
]

export const SETUP_TEST_CERTIFICATE_KINDS: string[] = ['crt', 'key']

export const SETUP_TEST_OLD_AGE_MS: number = 3_600_000

export const CONTAINER_TEST_HOST: string = 'mail.acme.test'

export const CONTAINER_TEST_SECRET: string = 'a-secret-the-operator-gave-that-is-long-enough'

export const CONTAINER_TEST_SECRET_FILE: string = 'auth-secret'

export const CONTAINER_TEST_SECRET_SHAPE: RegExp = /^[0-9a-f]{64}$/

export const CONTAINER_TEST_PROGRAM: string = 'server.js'

export const CONTAINER_TEST_RUNTIME: string = 'bun'

export const CONTAINER_TEST_STUB_RUNTIME: string = [
  '#!/bin/sh',
  'echo "bun AUTH_SECRET=$AUTH_SECRET $*" >>"$CALLS"',
  '',
].join('\n')

export const CONTAINER_TEST_DATA_DIR: string = 'data'

export const CONTAINER_TEST_STORE_DIR: string = 'store'

export const CONTAINER_TEST_TLS_DIR: string = 'tls'

export const CONTAINER_TEST_CERT_FILE: string = 'cert.pem'

export const CONTAINER_TEST_KEY_FILE: string = 'key.pem'

export const CONTAINER_TEST_ONCE: string = 'yes'

export const CONTAINER_TEST_CERTIFICATE_COMMAND: string = 'certificate'

export const CONTAINER_TEST_LOOK_MS: number = 20

export const CONTAINER_TEST_REST_SECONDS: string = '20'

export const CONTAINER_TEST_CERTIFICATE_WORDS: string[] = [
  CONTAINER_TEST_CERTIFICATE_COMMAND,
  CONTAINER_TEST_HOST,
]

export const CONTAINER_TEST_NAME_REFUSAL: string = 'host name'

export const CONTAINER_TEST_SETUP_CODE: string = '${SETUP_CODE:-}'

export const CONTAINER_TEST_TRUSTED: string = '10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,fc00::/7'

export const CONTAINER_TEST_SETTINGS: string[] = [
  'NEXTMAIL_API_KEY',
  'OPENEMAIL_API_KEY',
  'CLOUDFLARE_EMAIL_TOKEN',
  'AWS_SES_REGION',
  'AWS_SES_ACCESS_KEY_ID',
  'AWS_SES_SECRET_ACCESS_KEY',
  'MAIL_FROM',
  'SUPPORT_EMAIL',
  'FORWARDING_DOMAIN',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
  'OPEN_ROUTER_API_KEY',
  'AI_CHAT_MODEL',
  'TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
  'SERVER_SIGN_UPS',
  'SERVER_PLAN_LIMITS',
  'SERVER_PRIVATE_HOSTS',
]

export const CONTAINER_TEST_SMTP_PORT: string = '${SMTP_PORT:-}'

export const CONTAINER_TEST_EXPOSE: string = 'EXPOSE '

export const CONTAINER_TEST_WORD_GAP: string = ' '

export const SETUP_TEST_SETTING_EQUALS: string = '='

export const SETUP_TEST_UNIT_START: string = "ExecStart=/bin/sh -c '"

export const SETUP_TEST_UNIT_ESCAPES: string[][] = [
  ['$$', '$'],
  ['%%', '%'],
]

export const CONTAINER_TEST_STUB_PORT_RUNTIME: string = [
  '#!/bin/sh',
  'echo "bun SERVER_PORT=$SERVER_PORT $*" >>"$CALLS"',
  '',
].join('\n')

export const CONTAINER_TEST_PLATFORM_PORT: string = '8080'

export const CONTAINER_TEST_LOCKED_MODE: number = 0o555

export const CONTAINER_TEST_LOCKED_REFUSAL: string = 'cannot be written'

export const CONTAINER_TEST_IMAGE_TAG: string = '${OPENSEND_VERSION:-latest}'

export const CONTAINER_TEST_IMAGE_NAME: string = '${OPENSEND_IMAGE:-'

export const CONTAINER_TEST_BUILD_LINES: string[] = [
  'context: ../../..',
  'dockerfile: apps/server/deploy/Dockerfile',
]

export const CONTAINER_TEST_BUILD_KEY: string = 'build:'

export const CONTAINER_TEST_SITE_PORT: string = '3000'

export const CONTAINER_TEST_PORT_CALLS: string[] = [
  `bun ${SERVER_ENV.PORT}=${CONTAINER_TEST_PLATFORM_PORT} ${CONTAINER_TEST_PROGRAM} ${SERVER_COMMANDS.START}`,
]

export const CONTAINER_TEST_PULLED_LINE: string = `image: ${CONTAINER_TEST_IMAGE_NAME}${PRODUCT_IMAGE}}:${CONTAINER_TEST_IMAGE_TAG}\n`

export const SETUP_TEST_STUB_RUNTIME_NO_ENGINE: string = [
  '#!/bin/sh',
  'echo "bun HOME=$HOME $*" >>"$CALLS"',
  `case "$*" in *"${SERVER_ENGINE_PACKAGE}"*) exit 1 ;; esac`,
  '',
].join('\n')

export const SETUP_TEST_NO_ENGINE_SAID: string = 'the engine could not be installed'

export const SETUP_TEST_STUB_RUNTIME_ENGINE: string = [
  '#!/bin/sh',
  'echo "bun HOME=$HOME $*" >>"$CALLS"',
  `case "$*" in "add ${SERVER_ENGINE_PACKAGE}") mkdir -p "node_modules/${SERVER_ENGINE_PACKAGE}" ;; esac`,
  '',
].join('\n')

export const SETUP_TEST_ENGINE_VARIABLE: string = 'ENGINE_PACKAGE'

export const SETUP_TEST_ENGINE_SAID: string = 'installed the engine, which sends from this server'

export const SETUP_TEST_ENGINE_LINE: string = 'next: open port 25 both ways'

export const SETUP_TEST_PLATFORM_LINE: string = `to send: choose ${APP_NAME} or ${OPEN_EMAIL_NAME} on the setup page`

export const SETUP_TEST_CLOUDFLARE_LINE: string = `to send: choose ${APP_NAME}, ${OPEN_EMAIL_NAME}, ${CLOUDFLARE_EMAIL_NAME} or ${AMAZON_SES_NAME} on the setup page`

export const SETUP_TEST_BEFORE_CLOUDFLARE: string = '0.5.0'

export const SETUP_TEST_SINCE_CLOUDFLARE: string[] = ['0.6.0', '0.10.0', '1.0.0']
