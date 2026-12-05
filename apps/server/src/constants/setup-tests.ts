import type { StdioOptions } from 'node:child_process'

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
  'NoNewPrivileges=true',
  'ProtectSystem=strict',
  'Restart=on-failure',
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
  'caddy',
  'gpg',
  'curl',
  'sleep',
]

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

export const SETUP_TEST_STUB_RUNTIME: string = [
  '#!/bin/sh',
  'echo "bun HOME=$HOME $*" >>"$CALLS"',
  '',
].join('\n')

export const SETUP_TEST_STUBS: Record<string, string> = {
  id: ['#!/bin/sh', '[ "$*" = "-u" ] || exit 1', 'echo 0', ''].join('\n'),
  install: [
    '#!/bin/sh',
    'for word in "$@"; do',
    '  case "$word" in /*) mkdir -p "$word" ;; esac',
    'done',
    '',
  ].join('\n'),
}

export const SETUP_TEST_EXAMPLE_REFUSAL: string = 'your own address'

export const SETUP_TEST_NO_OWNER: string = 'nobody owns it yet'
