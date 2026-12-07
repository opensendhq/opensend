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

export const RELEASE_TARBALLS_PREFIX: string = `${PRODUCT_SLUG}-tarballs-`

export const RELEASE_INTERRUPT_SIGNAL: NodeJS.Signals = 'SIGINT'

export const RELEASE_INTERRUPTED_EXIT: number = 130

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
  "if (typeof Bun !== 'undefined') process.exit(3)",
  "const client = new OpenSend('release_check_key', { fetch: async (input) => Response.json({ id: 'em_1', url: String(input) }) })",
  "const email = await client.emails.get('em_1')",
  "if (email.id !== 'em_1') process.exit(1)",
  "try { new OpenSend('release_check_key', { baseUrl: 'http://example.com' }); process.exit(1) } catch (error) { if (!(error instanceof OpenSendError)) process.exit(1) }",
].join('\n')

export const RELEASE_SMOKE_CJS: string = `if (typeof Bun !== 'undefined') process.exit(3); const { OpenSend } = require('${PRODUCT_PACKAGE}'); if (typeof OpenSend !== 'function') process.exit(1)`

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

export const RELEASE_BUN_NODE_MARK: string = 'bun-node-'

export const RELEASE_NO_NODE: string =
  'Node.js is not on the PATH outside Bun, and the smoke tests run the packages on Node. Install it, with nvm or Homebrew, and run this again.'

export const RELEASE_ANONYMOUS_NPMRC: string = 'anonymous.npmrc'

export const releaseDrift = (name: string, here: string, pushed: string): string =>
  `the ${name} is ${here} in your working copy but ${pushed} in ${RELEASE_REMOTE}/${RELEASE_BRANCH}, and only what is pushed gets published. Commit and push first, then run this again.`

export const releaseNothing = (only: string | null): string =>
  only === null
    ? 'both packages are already marked as published at the versions in the code. Raise a version and add its changelog entry first.'
    : `the ${only === RELEASE_ONLY.SDK ? 'SDK' : 'CLI'} is already marked as published at the version in the code. Raise its version and add its changelog entry first.`

export const releasePending = (label: string, name: string, version: string): string =>
  `npm took the ${label} ${version} and is checking it for malware before anyone can install it: its Versions tab says Validating, and a package that is new also gets a public placeholder version, 0.0.0-stage, which npm makes itself. The check takes minutes, sometimes most of an hour. Do not publish it again. When it ends the version is published by itself; if it waits under Staged Packages in your npm account settings instead, approve it there. Watch https://www.npmjs.com/package/${name}?activeTab=versions`

export const RELEASE_TOKEN_REFUSED: string = `npm does not take the ${RELEASE_NPM_TOKEN_ENV} in envless (project sdk, environment prod): it is expired, revoked or mistyped. Make a granular token on npmjs.com with read and write rights on the @open-send scope, and set it again with: envless var set ${RELEASE_NPM_TOKEN_ENV} --workspace bfzli --product opensend --project sdk --env prod`

export const releaseSummary = (
  commit: string,
  state: ReleaseState,
  tarballs: ReleasePacked,
  published: boolean,
): string[] => {
  const tagged = [
    ...(tarballs.sdk ? [{ tag: `sdk-v${state.sdk.code}`, name: `${PRODUCT_PACKAGE} ${state.sdk.code}`, part: RELEASE_ONLY.SDK }] : []),
    ...(tarballs.cli ? [{ tag: `cli-v${state.cli.code}`, name: `${RELEASE_CLI_PACKAGE} ${state.cli.code}`, part: RELEASE_ONLY.CLI }] : []),
  ]
  const tags = tagged.map((entry) => entry.tag)
  const publish = published
    ? [
        'npm took them:',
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
    ...(!published && tarballs.sdk ? [`  SDK ${state.sdk.code}: ${tarballs.sdk}`] : []),
    ...(!published && tarballs.cli ? [`  CLI ${state.cli.code}: ${tarballs.cli}`] : []),
    '',
    ...publish,
    '',
    'Once npm serves them to everyone, tag the commit, set published on the changelog entries you released, record their surface in apps/api, commit, and push main with those tags named one by one. Never push every tag at once: a local tag such as mailbox-history must stay on this machine.',
    ...tagged.map((entry) => `  git tag -a ${entry.tag} ${commit} -m "${entry.name}"`),
    ...tagged.map((entry) => `  bun run sdk:surface ${entry.part}`),
    `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} ${tags.join(' ')}`,
    ...(tarballs.cli
      ? [
          '',
          `List this version in the MCP Registry once npm serves it to everyone: run mcp-publisher validate, then mcp-publisher publish, in packages/cli. The first time, sign in with the DNS of ${PRODUCT_DOMAIN}, which needs a key of your own and a TXT record on the apex: docs/dashboard.md, Releasing, step 6, has the commands.`,
        ]
      : []),
  ]
}
