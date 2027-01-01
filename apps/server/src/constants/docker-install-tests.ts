import { APP_NAME } from '@repo/api/constants/app-config'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import {
  PRODUCT_IMAGE,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import type { StdioOptions } from 'node:child_process'
import { SERVER_PATHS } from '#server/constants/server-paths'

export const DOCKER_TEST_GIVEN: string = 'https://Mail.Acme.test/'

export const DOCKER_TEST_HOST: string = 'mail.acme.test'

export const DOCKER_TEST_OTHER_HOST: string = 'post.acme.test'

export const DOCKER_TEST_EXAMPLE: string = 'mail.example.com'

export const DOCKER_TEST_NOT_HOSTS: string[] = ['localhost', 'mail acme.test', 'mail..acme.test']

export const DOCKER_TEST_DOCKER_SCRIPT: string = 'https://get.docker.acme.test'

export const DOCKER_TEST_VERSION: string = '9.8.7'

export const DOCKER_TEST_OWN_CODE: string = 'Blue-Kettle-Harbor-42'

export const DOCKER_TEST_SHORT_CODE: string = 'too-short'

export const DOCKER_TEST_UNSAFE_CODE: string = 'a phrase; with a shell in it'

export const DOCKER_TEST_SETTINGS_FILE: string = '.env'

export const DOCKER_TEST_GROUP_FILE: string = 'compose.yaml'

export const DOCKER_TEST_FORMER_GROUP_FILE: string = 'compose.yaml.old'

export const DOCKER_TEST_OWN_GROUP_FILE: string = 'compose.override.yaml'

export const DOCKER_TEST_LATER_SETTING: string =
  '      SERVER_PRIVATE_HOSTS: ${SERVER_PRIVATE_HOSTS:-}\n'

export const DOCKER_TEST_GROUP_LACKS: string = 'It lacks:'

export const DOCKER_TEST_GROUP_ADVICE: string = 'Run the install line again'

export const DOCKER_TEST_APP_FOLDER: string = `opt/${PRODUCT_SLUG}`

export const DOCKER_TEST_BARE_FOLDER: string = 'node_modules'

export const DOCKER_TEST_COMMAND_FILE: string = `usr/local/bin/${PRODUCT_SERVER_COMMAND}`

export const DOCKER_TEST_LATER_DOCKER: string = 'later-docker'

export const DOCKER_TEST_CONTAINER: string = 'c0ffee'

export const DOCKER_TEST_SETTINGS_MODE: number = 0o600

export const DOCKER_TEST_SETUP_LINE: string =
  'Set it up in a browser at https://mail.acme.test/setup?code=1a2b-3c4d-5e6f-7a8b (the setup code is 1a2b-3c4d-5e6f-7a8b)'

export const DOCKER_TEST_REFUSALS: Record<string, string> = {
  EXAMPLE: 'your own name',
  NOT_HOST: 'is not a host name',
  NO_NAME: 'Say which name',
  SHORT_CODE: 'at least 12',
  UNSAFE_CODE: 'nothing else',
  PORT: 'Port 80 is taken',
  BARE: 'without Docker',
}

export const DOCKER_TEST_NO_OWNER: string = 'nobody owns it yet'

export const DOCKER_TEST_COMPOSE_OPEN: string = "<<'COMPOSE'\n"

export const DOCKER_TEST_COMPOSE_CLOSE: string = 'COMPOSE\n'

export const DOCKER_TEST_IMAGE_LINE: string = `IMAGE="\${OPENSEND_IMAGE:-${PRODUCT_IMAGE}}"`

export const DOCKER_TEST_CALLS: Record<string, string> = {
  DOCKER_SCRIPT: `curl -fsSL ${DOCKER_TEST_DOCKER_SCRIPT}`,
  ENABLE: 'systemctl enable --now docker',
  PULL: 'docker compose pull',
  UP: 'docker compose up -d --remove-orphans',
  OWNER: `docker compose exec -T ${PRODUCT_SLUG} ${PRODUCT_SERVER_COMMAND} owner`,
  PASSWORD: `docker compose exec -T ${PRODUCT_SLUG} ${PRODUCT_SERVER_COMMAND} password owner@acme.test`,
  PRUNE: 'docker image prune -f',
  GROUP: `docker compose exec -T ${PRODUCT_SLUG} cat ${SERVER_PATHS.CONTAINER_SHIPPED_GROUP}`,
}

export const DOCKER_TEST_PASSWORD_WORDS: string[] = ['password', 'owner@acme.test']

export const DOCKER_TEST_UPGRADE_WORD: string = 'upgrade'

export const DOCKER_TEST_STDIN_FLAG: string = '-s'

export const DOCKER_TEST_PIPED_STDIO: StdioOptions = ['pipe', 'pipe', 'pipe']

export const DOCKER_TEST_LAST_LINE: string = `commands: ${PRODUCT_SERVER_COMMAND} status`

export const DOCKER_TEST_SEND_LINE: string = `or ${APP_NAME} or ${OPEN_EMAIL_NAME} with an API key`

export const DOCKER_TEST_CLOUDFLARE_LINE: string = `or ${APP_NAME}, ${OPEN_EMAIL_NAME}, ${CLOUDFLARE_EMAIL_NAME} or ${AMAZON_SES_NAME} with a key`

export const DOCKER_TEST_UNHEALTHY: string = 'starting'

export const DOCKER_TEST_FIRST_SERVER: string = '0.1.0'

export const DOCKER_TEST_FIRST_SEND_LINE: string = `to send: choose ${APP_NAME} on the setup page`

export const DOCKER_TEST_STUB_DOCKER: string = [
  '#!/bin/sh',
  'echo "docker $*" >>"$CALLS"',
  'case "$*" in',
  `  "compose ps -q ${PRODUCT_SLUG}") echo ${DOCKER_TEST_CONTAINER} ;;`,
  '  inspect*) echo "${HEALTH:-healthy}" ;;',
  `  *"cat ${SERVER_PATHS.CONTAINER_SHIPPED_GROUP}") cat "\${SHIPS:-/dev/null}" ;;`,
  `  *"${PRODUCT_SERVER_COMMAND} owner")`,
  '    cat >/dev/null',
  '    if [ -n "${OWNED:-}" ]; then echo "owner@acme.test owns this server."; exit 0; fi',
  '    echo "Nobody owns this server yet."',
  `    echo "${DOCKER_TEST_SETUP_LINE}"`,
  '    exit 1 ;;',
  `  *"${PRODUCT_SERVER_COMMAND} version")`,
  '    cat >/dev/null',
  '    echo "${SERVES:-}"',
  '    exit 0 ;;',
  'esac',
  'exit 0',
  '',
].join('\n')

export const DOCKER_TEST_STUBS: Record<string, string> = {
  id: ['#!/bin/sh', '[ "$*" = "-u" ] || exit 1', 'echo 0', ''].join('\n'),
  uname: ['#!/bin/sh', 'echo Linux', ''].join('\n'),
  curl: [
    '#!/bin/sh',
    'echo "curl $*" >>"$CALLS"',
    'out=/dev/stdout',
    'while [ $# -gt 0 ]; do',
    '  case "$1" in -o) out="$2"; shift 2 ;; *) shift ;; esac',
    'done',
    'tries=$(cat "$BUSY" 2>/dev/null || echo 0)',
    'if [ "$tries" -lt "${BUSY_TRIES:-0}" ]; then',
    '  echo $((tries + 1)) >"$BUSY"',
    "  echo 'exit 1' >\"$out\"",
    '  exit 0',
    'fi',
    `echo 'cp "$STUBS/${DOCKER_TEST_LATER_DOCKER}" "$STUBS/docker"' >"$out"`,
    '',
  ].join('\n'),
  systemctl: ['#!/bin/sh', 'echo "systemctl $*" >>"$CALLS"', ''].join('\n'),
  sleep: ['#!/bin/sh', 'exit 0', ''].join('\n'),
  getent: ['#!/bin/sh', '[ -n "${RESOLVES:-}" ] && echo "203.0.113.7 $2"', 'exit 0', ''].join('\n'),
  ss: [
    '#!/bin/sh',
    'case "$*" in',
    '  *":${TAKEN:-none}") echo "LISTEN 0 4096 0.0.0.0:$TAKEN 0.0.0.0:*" ;;',
    'esac',
    'exit 0',
    '',
  ].join('\n'),
}

export const DOCKER_TEST_TAKEN_PORT: string = '80'

export const DOCKER_TEST_FIRST_SETTINGS: string[] = [`SERVER_NAME=${DOCKER_TEST_HOST}`]

export const DOCKER_TEST_KEPT_SETTINGS: string[] = [
  `SERVER_NAME=${DOCKER_TEST_HOST}`,
  `SETUP_CODE=${DOCKER_TEST_OWN_CODE}`,
  `OPENSEND_VERSION=${DOCKER_TEST_VERSION}`,
]

export const DOCKER_TEST_RENAMED_SETTING: string = `SERVER_NAME=${DOCKER_TEST_OTHER_HOST}`

export const DOCKER_TEST_BUSY_TRIES: string = '2'

export const DOCKER_TEST_RETRY_SAID: string = 'trying again'

export const DOCKER_TEST_FIRST_BOOT_SETTINGS: string[] = [
  `SERVER_NAME=${DOCKER_TEST_HOST}`,
  `SETUP_CODE=${DOCKER_TEST_OWN_CODE}`,
]

export const DOCKER_TEST_FIRST_BOOT_URL: string = `https://${DOCKER_TEST_HOST}`
