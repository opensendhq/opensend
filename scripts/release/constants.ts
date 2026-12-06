import {
  PRODUCT_DOMAIN,
  PRODUCT_PACKAGE,
  PRODUCT_PACKAGE_PREFIX,
  PRODUCT_SLUG,
} from '@api/constants/product-config'

import type { ReleaseOnlys, ReleasePacked, ReleaseState, ReleaseStep } from '@/release/types'

export const RELEASE_REMOTE: string = 'origin'

export const RELEASE_ONLY: ReleaseOnlys = {
  SDK: 'sdk',
  CLI: 'cli',
}

export const RELEASE_BRANCH: string = 'main'

export const RELEASE_FOLDER_PREFIX: string = `${PRODUCT_SLUG}-release-`

export const RELEASE_CLI_PACKAGE: string = `${PRODUCT_PACKAGE_PREFIX}cli`

export const RELEASE_CLI_FILE: string = `${PRODUCT_SLUG}.js`

export const RELEASE_SDK_FOLDER: string = 'packages/opensend'

export const RELEASE_CLI_FOLDER: string = 'packages/cli'

export const RELEASE_PACKAGE_FOLDER: string = 'package'

export const RELEASE_SMOKE_PREFIX: string = `${PRODUCT_SLUG}-smoke-`

export const RELEASE_MODULES_FOLDER: string = 'node_modules'

export const RELEASE_MANIFEST_FILE: string = 'package.json'

export const RELEASE_STATE_FOLDER: string = 'apps/web'

export const RELEASE_STATE_SCRIPT: string = '../../packages/app/scripts/release-state.ts'

export const RELEASE_TSC: string = 'node_modules/typescript/bin/tsc'

export const RELEASE_SETUP_STEPS: ReleaseStep[] = [
  { label: 'Install', command: ['bun', 'install', '--frozen-lockfile'], folder: '.' },
  {
    label: 'Compile the messages',
    command: ['bun', 'packages/messages/scripts/compile.ts'],
    folder: '.',
    env: { FORCE_COMPILE_MESSAGES: '1' },
  },
]

export const RELEASE_CHECK_STEPS: ReleaseStep[] = [
  { label: 'Typecheck the API', command: ['bun', 'run', 'typecheck'], folder: 'apps/api' },
  { label: 'Typecheck the SDK', command: ['bun', 'run', 'typecheck'], folder: RELEASE_SDK_FOLDER },
  { label: 'Typecheck the CLI', command: ['bun', 'run', 'typecheck'], folder: RELEASE_CLI_FOLDER },
  { label: 'Test the API', command: ['bun', 'run', 'test'], folder: 'apps/api' },
  { label: 'Build the SDK', command: ['bun', 'run', 'sdk:npm'], folder: RELEASE_SDK_FOLDER },
  { label: 'Build the CLI', command: ['bun', 'run', 'cli:npm'], folder: RELEASE_CLI_FOLDER },
]

export const RELEASE_SMOKE_MANIFEST: string = JSON.stringify({
  name: 'release-smoke',
  private: true,
  type: 'module',
})

export const RELEASE_SMOKE_ESM: string = [
  `import { OpenSend, OpenSendError } from '${PRODUCT_PACKAGE}'`,
  "const client = new OpenSend('release_check_key', { fetch: async (input) => Response.json({ id: 'em_1', url: String(input) }) })",
  "const email = await client.emails.get('em_1')",
  "if (email.id !== 'em_1') process.exit(1)",
  "try { new OpenSend('release_check_key', { baseUrl: 'http://example.com' }); process.exit(1) } catch (error) { if (!(error instanceof OpenSendError)) process.exit(1) }",
].join('\n')

export const RELEASE_SMOKE_CJS: string = `const { OpenSend } = require('${PRODUCT_PACKAGE}'); if (typeof OpenSend !== 'function') process.exit(1)`

export const RELEASE_SMOKE_TYPES: string = [
  `import { OpenSend, type OpenSendInputs } from '${PRODUCT_PACKAGE}'`,
  "const opensend = new OpenSend('release_check_key')",
  "const input: OpenSendInputs['emails']['send'] = { from: 'a@example.com', to: 'b@example.com', subject: 'Hi', text: 'Hello' }",
  "export const sent = opensend.emails.send(input, { idempotencyKey: 'release-check' })",
].join('\n')

export const RELEASE_SMOKE_TYPES_FILE: string = 'consumer.ts'

export const RELEASE_TSC_FLAGS: string[] = [
  '--noEmit',
  '--strict',
  '--module',
  'nodenext',
  '--moduleResolution',
  'nodenext',
  '--target',
  'es2022',
  '--lib',
  'es2022,dom',
]

export const RELEASE_DAY_MS: number = 86_400_000

export const RELEASE_PUBLISH_FLAG: string = '--publish'

export const RELEASE_FLAG_START: string = '--'

export const RELEASE_NPM_TOKEN_ENV: string = 'NPM_TOKEN'

export const RELEASE_NPM_CONFIG_ENV: string = 'NPM_CONFIG_USERCONFIG'

export const RELEASE_NPMRC_PREFIX: string = `${PRODUCT_SLUG}-npmrc-`

export const RELEASE_NPMRC_FILE: string = '.npmrc'

export const RELEASE_NPMRC_LINE: string = `//registry.npmjs.org/:_authToken=\${${RELEASE_NPM_TOKEN_ENV}}\n`

export const RELEASE_NPMRC_MODE: number = 0o600

export const RELEASE_VIEW_TRIES: number = 10

export const RELEASE_VIEW_WAIT_MS: number = 3_000

export const RELEASE_NO_TOKEN: string = `${RELEASE_NPM_TOKEN_ENV} is empty in envless (project sdk, environment prod). Set it with: envless var set ${RELEASE_NPM_TOKEN_ENV} --workspace bfzli --product opensend --project sdk --env prod`

export const RELEASE_WHOAMI: string[] = ['npm', 'whoami']

export const RELEASE_NPM_MISSING: string = 'E404'

export const releaseNoLogin = (names: string[]): string =>
  `npm does not have ${names.join(' or ')} yet, and a first version goes out under your own npm login, not the token: npm stages a package that a token creates and puts a public placeholder version, 0.0.0-stage, before yours. Sign in once with npm login, which asks for your second factor, and run this again.`

export const releaseOwnLogin = (names: string[], user: string): string =>
  `npm does not have ${names.join(' or ')} yet, so the first version goes out under your own login, ${user}, and npm asks for your second factor when it publishes.`

export const RELEASE_TOKEN_REFUSED: string = `npm does not take the ${RELEASE_NPM_TOKEN_ENV} in envless (project sdk, environment prod): it is expired, revoked or mistyped. Make a granular token on npmjs.com with read and write rights on the @open-send scope, and set it again with: envless var set ${RELEASE_NPM_TOKEN_ENV} --workspace bfzli --product opensend --project sdk --env prod`

export const releaseSummary = (
  commit: string,
  state: ReleaseState,
  tarballs: ReleasePacked,
  published: boolean,
): string[] => {
  const tags = [
    ...(tarballs.sdk ? [`sdk-v${state.sdk.code}`] : []),
    ...(tarballs.cli ? [`cli-v${state.cli.code}`] : []),
  ]
  const publish = published
    ? [
        'They are on npm now:',
        ...(tarballs.sdk ? [`  ${PRODUCT_PACKAGE}@${state.sdk.code}`] : []),
        ...(tarballs.cli ? [`  ${RELEASE_CLI_PACKAGE}@${state.cli.code}`] : []),
      ]
    : [
        'Publish them with bun run release:publish, or by hand from your own machine, the SDK first when there are two:',
        ...(tarballs.sdk ? [`  npm publish ${tarballs.sdk} --access public`] : []),
        ...(tarballs.cli ? [`  npm publish ${tarballs.cli} --access public`] : []),
      ]
  return [
    '',
    `The release check passed on ${commit}.`,
    ...(tarballs.sdk ? [`  SDK ${state.sdk.code}: ${tarballs.sdk}`] : []),
    ...(tarballs.cli ? [`  CLI ${state.cli.code}: ${tarballs.cli}`] : []),
    '',
    ...publish,
    '',
    'Then tag the commit, set published on the changelog entries you released, run bun run sdk:surface in apps/api, commit, and push main with those tags named one by one. Never push every tag at once: a local tag such as mailbox-history must stay on this machine.',
    ...tags.map((tag) => `  git tag ${tag} ${commit}`),
    `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} ${tags.join(' ')}`,
    ...(tarballs.cli
      ? [
          '',
          `List this version in the MCP Registry: run mcp-publisher publish in packages/cli. The first time, run mcp-publisher login dns --domain ${PRODUCT_DOMAIN} before it, and add the TXT record it prints to ${PRODUCT_DOMAIN}.`,
        ]
      : []),
  ]
}
