import type { ParseArgsOptionsConfig } from 'node:util'

import type { EnvSetupProject } from '@/env-setup/types'
import { PRODUCT_SLUG } from '@api/constants/product-config'

export const ENV_SETUP_PRODUCT: string = PRODUCT_SLUG

export const ENV_SETUP_ENVIRONMENT: string = 'local'

export const ENV_SETUP_PROJECTS: EnvSetupProject[] = [
  { slug: 'server', example: 'envless/server.env.example' },
  { slug: 'dashboard', example: 'envless/dashboard.env.example' },
  { slug: 'web', example: 'envless/web.env.example' },
]

export const ENV_SETUP_GENERATED: Record<string, number> = {
  AUTH_SECRET: 32,
}

export const ENV_SETUP_WORKSPACE_FILE: string = '.envless-workspace'

export const ENV_SETUP_ROOT_ENV: string = 'ENV_SETUP_ROOT'

export const ENV_SETUP_FLAGS: ParseArgsOptionsConfig = {
  workspace: { type: 'string' },
  product: { type: 'string' },
}

export const ENV_SETUP_LINE: RegExp = /^([A-Z][A-Z0-9_]*)=(.*)$/

export const ENV_SETUP_JSON_START: RegExp = /[[{]/

export const ENV_SETUP_HEX: BufferEncoding = 'hex'

export const ENV_SETUP_SAID: Record<string, string> = {
  SIGN_IN: 'envless does not know you yet. Make an account and sign in with: bun run envless login. Then unlock your values with: bun run envless passphrase set. Then run this again.',
  NO_WORKSPACE: 'You have no envless workspace. Make one at envless, then run this again.',
  CHOOSE: 'You have more than one envless workspace. Say which one to use: bun run env:setup --workspace <slug>. Yours:',
  UNKNOWN: 'is not one of your envless workspaces. Yours:',
  FAILED: 'envless refused this step. Read what it said above. A locked workspace is opened with: bun run envless passphrase set',
  DONE: 'Done. Every value is in envless now. Start the product with: bun run dev:contributor',
  CONNECT: 'Every empty value is a service that stays off until you give it a value: CONTRIBUTING.md lists them.',
}

export const ENV_SETUP_WHOAMI: string[] = ['whoami']

export const ENV_SETUP_WORKSPACES: string[] = ['workspace', 'list', '--json']

export const ENV_SETUP_TEST_STUB: string = [
  '#!/bin/bash',
  'json() {',
  '  local sep="" out="["',
  '  for item in ${1//,/ }; do out="$out$sep{\\"slug\\":\\"$item\\",\\"name\\":\\"$item\\"}"; sep=","; done',
  '  printf "%s]" "$out"',
  '}',
  'case "$1 $2" in',
  '  "whoami ") [ -n "${SIGNED_IN:-}" ] && exit 0; exit 1 ;;',
  '  "workspace list") json "${WORKSPACES:-}"; exit 0 ;;',
  '  "product list") json "${PRODUCTS:-}"; exit 0 ;;',
  '  "project list") json "${PROJECTS:-}"; exit 0 ;;',
  '  "env list") json "${ENVIRONMENTS:-}"; exit 0 ;;',
  '  "var list") json "${VARIABLES:-}"; exit 0 ;;',
  'esac',
  'if [[ " $* " == *" --stdin "* ]]; then',
  '  value="$(cat)"',
  '  echo "envless $* <- ${value}" >>"$CALLS"',
  'else',
  '  echo "envless $*" >>"$CALLS"',
  'fi',
  'exit 0',
  '',
].join('\n')

export const ENV_SETUP_TEST_TEMP_PREFIX: string = 'env-setup-test-'

export const ENV_SETUP_TEST_CALLS: string = 'calls'

export const ENV_SETUP_TEST_STUBS: string = 'stubs'

export const ENV_SETUP_TEST_RUN_MODE: number = 0o755

export const ENV_SETUP_TEST_WORKSPACE: string = 'mine'

export const ENV_SETUP_TEST_TWO_WORKSPACES: string = 'mine,theirs'

export const ENV_SETUP_TEST_OTHER_WORKSPACE: string = 'theirs'

export const ENV_SETUP_TEST_PROJECTS: string = 'server,dashboard,web'

export const ENV_SETUP_TEST_STDIN_SECRET: RegExp = / <- [0-9a-f]{64}$/

export const ENV_SETUP_TEST_LOCAL_VALUE: RegExp = /^(http:\/\/localhost:\d{4}|localhost)?$/

export const ENV_SETUP_TEST_NEEDED: string[] = ['VITE_PUBLIC_BACKEND_URL']
