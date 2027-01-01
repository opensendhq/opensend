import * as ts from 'typescript'
import type { ParseArgsOptionsConfig } from 'node:util'

import type {
  SeparationAdminLabels,
  SeparationBuild,
  SeparationBundlePlaceholders,
  SeparationFixtureAt,
  SeparationFixtureCase,
  SeparationFixtureFile,
  SeparationFixtureLink,
  SeparationFloor,
  SeparationListHeadings,
  SeparationMessages,
  SeparationMetafile,
  SeparationModuleType,
  SeparationModuleTypes,
  SeparationPinned,
  SeparationProblem,
  SeparationProductLabels,
  SeparationReasons,
  SeparationRule,
  SeparationRuleName,
  SeparationRuleNames,
  SeparationRuleSamples,
  SeparationRuleSet,
  SeparationRulesCase,
  SeparationScriptSample,
  SeparationSharedFile,
  SeparationSides,
  SeparationSourceMap,
  SeparationSourceMapLookup,
  SeparationSourcePlace,
  SeparationStartResult,
  SeparationStartupSample,
  SeparationToolLabels,
  SeparationUnreadKey,
} from '@/worker-separation/types'
import { PRODUCT_SLUG } from '@api/constants/product-config'

export const SEPARATION_RULE_NAMES: SeparationRuleNames = {
  ADMIN_ONLY: 'admin-only',
  PRODUCT_ONLY: 'product-only',
  TOOL_ONLY: 'tool-only',
  UNFOLLOWED: 'unfollowed',
  CONFIG: 'config',
  SCRIPT: 'script',
  FLOOR: 'floor',
  SHARED: 'shared',
  BUNDLE: 'bundle',
  STARTUP: 'startup',
}

export const SEPARATION_SIDES: SeparationSides = {
  ADMIN: 'admin',
  PRODUCT: 'product',
}

export const SEPARATION_API_WORKER: string = `${PRODUCT_SLUG}-api`

export const SEPARATION_ADMIN_API_WORKER: string = `${PRODUCT_SLUG}-api-admin`

export const SEPARATION_WEB_WORKER: string = `${PRODUCT_SLUG}-web`

export const SEPARATION_DASHBOARD_WORKER: string = `${PRODUCT_SLUG}-dashboard`

export const SEPARATION_ADMIN_PANEL_WORKER: string = `${PRODUCT_SLUG}-admin`

export const SEPARATION_ADMIN_WORKERS: string[] = [
  SEPARATION_ADMIN_API_WORKER,
  SEPARATION_ADMIN_PANEL_WORKER,
]

export const SEPARATION_EXPECTED_WORKERS: string[] = [
  SEPARATION_API_WORKER,
  SEPARATION_ADMIN_API_WORKER,
  SEPARATION_WEB_WORKER,
  SEPARATION_DASHBOARD_WORKER,
  SEPARATION_ADMIN_PANEL_WORKER,
]

export const SEPARATION_ADMIN_LABELS: SeparationAdminLabels = {
  CODE: 'the code of the admin API (its Cloudflare Access check, its sign-in, its mail), apps/api/src/lib/admin/',
  ROUTES: 'the routes of the admin API, apps/api/src/routes/admin*',
  ENTRY: 'the entry of the admin API Worker, apps/api/src/workers/admin*',
  TABLES: 'the tables of the admin sign-in, apps/api/src/db/admin*',
  CONSTANTS:
    'the constants of the admin (the Access application, the limits of its sign-in), apps/api/src/constants/admin*',
  TYPES: 'the types of the admin, apps/api/src/types/*/admin*',
  TESTING: 'the test world of the admin, apps/api/src/testing/admin*',
  PANEL: 'the admin panel, apps/admin/',
  NAME: 'a path that holds admin in a name',
}

export const SEPARATION_ADMIN_ONLY: SeparationRule[] = [
  { label: SEPARATION_ADMIN_LABELS.CODE, pattern: /^apps\/api\/src\/lib\/admin\// },
  { label: SEPARATION_ADMIN_LABELS.ROUTES, pattern: /^apps\/api\/src\/routes\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.ENTRY, pattern: /^apps\/api\/src\/workers\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.TABLES, pattern: /^apps\/api\/src\/db\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.CONSTANTS, pattern: /^apps\/api\/src\/constants\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.TYPES, pattern: /^apps\/api\/src\/types\/(interfaces|types)\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.TESTING, pattern: /^apps\/api\/src\/testing\/admin/ },
  { label: SEPARATION_ADMIN_LABELS.PANEL, pattern: /^apps\/admin\// },
  { label: SEPARATION_ADMIN_LABELS.NAME, pattern: /admin/i },
]

export const SEPARATION_SHARED_WITH_PRODUCT: SeparationSharedFile[] = []

export const SEPARATION_PRODUCT_LABELS: SeparationProductLabels = {
  ENTRY: 'the entry and the schedule of the product Worker, apps/api/src/workers/ but admin*',
  ROUTERS: 'the routers of the product, apps/api/src/routes/ but admin*',
  TRPC: 'the tRPC routers of the product, apps/api/src/trpc/',
  TABLES: 'the tables of the product sign-in and its migrations, apps/api/src/db/ but admin*',
  CODE: 'the code of the product (its store, its ports, its sign-in, every method on customer data), apps/api/src/lib/ but admin/',
  SERVER: 'the server of a team that hosts the product, which runs the product API, apps/server/',
  CLIENT: 'the request layer of the product (the client of the dashboard and its sign-in), packages/client/',
}

export const SEPARATION_PRODUCT_ONLY: SeparationRule[] = [
  { label: SEPARATION_PRODUCT_LABELS.ENTRY, pattern: /^apps\/api\/src\/workers\/(?!admin)/ },
  { label: SEPARATION_PRODUCT_LABELS.ROUTERS, pattern: /^apps\/api\/src\/routes\/(?!admin)/ },
  { label: SEPARATION_PRODUCT_LABELS.TRPC, pattern: /^apps\/api\/src\/trpc\// },
  { label: SEPARATION_PRODUCT_LABELS.TABLES, pattern: /^apps\/api\/src\/db\/(?!admin)/ },
  { label: SEPARATION_PRODUCT_LABELS.CODE, pattern: /^apps\/api\/src\/lib\/(?!admin\/)/ },
  { label: SEPARATION_PRODUCT_LABELS.SERVER, pattern: /^apps\/server\// },
  { label: SEPARATION_PRODUCT_LABELS.CLIENT, pattern: /^packages\/client\// },
]

export const SEPARATION_TOOL_LABELS: SeparationToolLabels = {
  ROLE: 'the admin role tool, which switches the admin flag of an account from a machine, apps/api/src/lib/admin/role.ts and apps/api/src/constants/admin-role.ts',
  APP_SCRIPTS: 'a script of an app or a package, which runs on a machine, apps/*/scripts/ and packages/*/scripts/',
  REPOSITORY_SCRIPTS: 'a script of the repository (its hooks, its checks, its releases), scripts/',
}

export const SEPARATION_TOOL_ONLY: SeparationRule[] = [
  { label: SEPARATION_TOOL_LABELS.ROLE, pattern: /^apps\/api\/src\/(lib\/admin\/role|constants\/admin-role)\.ts$/ },
  { label: SEPARATION_TOOL_LABELS.APP_SCRIPTS, pattern: /^(apps|packages)\/[^/]+\/scripts\// },
  { label: SEPARATION_TOOL_LABELS.REPOSITORY_SCRIPTS, pattern: /^scripts\// },
]

export const SEPARATION_SHARED_WITH_ADMIN: SeparationSharedFile[] = [
  {
    file: 'apps/api/src/lib/log.ts',
    reason: 'the logger every Worker writes its lines with: it holds no data and decides nothing',
  },
  {
    file: 'apps/api/src/lib/input-problems.ts',
    reason: 'turns a refused input into its sentence, for the error class the mail platform client throws',
  },
  {
    file: 'apps/api/src/lib/dashboard/system-mail.ts',
    reason: 'draws the one letter of the product, so the admin sign-in code looks like every other mail: it reads no store',
  },
  {
    file: 'apps/api/src/lib/dashboard/design-render.ts',
    reason: 'compiles the design of that letter to HTML',
  },
  {
    file: 'apps/api/src/lib/dashboard/design-fonts.ts',
    reason: 'writes the font rules of that letter',
  },
  {
    file: 'apps/api/src/lib/dashboard/design-kit.ts',
    reason: 'loads the mail components that letter is drawn with',
  },
  {
    file: 'apps/api/src/lib/dashboard/design-markdown.ts',
    reason: 'bounds the emphasis marks of a Markdown block, and reads nothing but the text it is given',
  },
  {
    file: 'apps/api/src/lib/dashboard/design-rules.ts',
    reason: 'writes the style rules of that letter',
  },
  {
    file: 'apps/api/src/lib/dashboard/slots.ts',
    reason: 'fills the slots of that letter, the code among them',
  },
  {
    file: 'apps/api/src/lib/dashboard/mail-body.ts',
    reason: 'reads the text of one email from the file store, for the page of a sent email: it reads no store',
  },
  {
    file: 'apps/api/src/lib/dashboard/files.ts',
    reason: 'the client of the file store that text is read with',
  },
  {
    file: 'apps/api/src/lib/dashboard/platform.ts',
    reason: 'the client of the mail platform, which sends the admin sign-in code',
  },
  {
    file: 'apps/api/src/lib/dashboard/platform-mail.ts',
    reason: 'platformMail, the one way the mail of the product leaves, with the support address to reply to',
  },
  {
    file: 'apps/api/src/lib/dashboard/system-mail-keep.ts',
    reason:
      'notes each letter on its way out in the log of our own mail, with its secrets masked, so the letters of the admin are in it too: it is handed what writes the note, and reads no store',
  },
  {
    file: 'apps/api/src/lib/dashboard/sender.ts',
    reason: 'reads the domain of a sender for platformMail: it holds no data and reads no store',
  },
  {
    file: 'apps/api/src/lib/client-network.ts',
    reason: 'the network a request came from, which the limits of both sign-ins count by: it holds no data',
  },
  {
    file: 'apps/api/src/lib/dashboard/errors.ts',
    reason: 'the error class the mail platform client throws',
  },
  {
    file: 'apps/api/src/lib/dashboard/seal.ts',
    reason: 'seals and opens a secret, which the mail platform client does with a key it stores',
  },
  {
    file: 'apps/api/src/lib/dashboard/store-memory.ts',
    reason:
      'an empty store in memory, handed to the mail platform client in place of the D1 store of the product, so the admin holds no row of a customer',
  },
  {
    file: 'apps/api/src/lib/dashboard/row-text.ts',
    reason:
      'the search text, the changes and the order of rows, which the store in memory works out',
  },
  {
    file: 'apps/api/src/lib/dashboard/stripe-read.ts',
    reason:
      'makes the client of Stripe and reads its answers for the billing of a workspace: it holds no data, reads no store and changes nothing at Stripe',
  },
]

export const SEPARATION_FLOORS: SeparationFloor[] = [
  {
    worker: SEPARATION_ADMIN_API_WORKER,
    least: 40,
    files: [
      'apps/api/src/workers/admin.ts',
      'apps/api/src/lib/admin/access.ts',
      'apps/api/src/lib/admin/access-token.ts',
      'apps/api/src/lib/admin/access-keys.ts',
    ],
  },
  {
    worker: SEPARATION_API_WORKER,
    least: 200,
    files: [
      'apps/api/src/workers/dashboard.ts',
      'apps/api/src/routes/dashboard-group.ts',
      'apps/api/src/trpc/dashboard/index.ts',
      'apps/api/src/lib/dashboard/store.ts',
      'apps/api/src/lib/dashboard/auth.ts',
    ],
  },
  { worker: SEPARATION_WEB_WORKER, least: 4, files: ['apps/web/worker.ts'] },
  { worker: SEPARATION_DASHBOARD_WORKER, least: 4, files: ['apps/dashboard/worker.ts'] },
  { worker: SEPARATION_ADMIN_PANEL_WORKER, least: 1, files: ['apps/admin/worker.ts'] },
]

export const SEPARATION_RULES: SeparationRuleSet = {
  expected: SEPARATION_EXPECTED_WORKERS,
  admin: SEPARATION_ADMIN_WORKERS,
  adminOnly: SEPARATION_ADMIN_ONLY,
  productOnly: SEPARATION_PRODUCT_ONLY,
  toolOnly: SEPARATION_TOOL_ONLY,
  sharedWithProduct: SEPARATION_SHARED_WITH_PRODUCT,
  sharedWithAdmin: SEPARATION_SHARED_WITH_ADMIN,
  floors: SEPARATION_FLOORS,
}

export const SEPARATION_CONFIG_FILE: RegExp = /^wrangler.*\.(json|jsonc|toml)$/

export const SEPARATION_TOML_EXTENSION: string = '.toml'

export const SEPARATION_REPOSITORY: string = 'the repository'

export const SEPARATION_EXPECTED_LIST: string = 'SEPARATION_EXPECTED_WORKERS'

export const SEPARATION_NO_WORKER: string = 'no Worker'

export const SEPARATION_SHARED_LISTS: Record<string, string> = {
  PRODUCT: 'SEPARATION_SHARED_WITH_PRODUCT',
  ADMIN: 'SEPARATION_SHARED_WITH_ADMIN',
}

export const SEPARATION_UNREAD_KEYS: SeparationUnreadKey[] = [
  { key: 'tsconfig', why: 'names its own tsconfig, whose baseUrl and paths the check does not apply' },
  { key: 'build', why: 'runs its own build, whose output the check does not read' },
  { key: 'no_bundle', why: 'ships its files unbundled, so its imports are not all it ships' },
  { key: 'base_dir', why: 'ships modules from a folder, which the check does not read' },
  { key: 'find_additional_modules', why: 'ships modules that no import names, which the check does not read' },
  { key: 'rules', why: 'sets its own module rules, which change what an import ships' },
  { key: 'wasm_modules', why: 'ships a file as a wasm module, which the check does not read' },
  { key: 'text_blobs', why: 'ships a file as text, which the check does not read' },
  { key: 'data_blobs', why: 'ships a file as data, which the check does not read' },
]

export const SEPARATION_ENV_KEY: string = 'env'

export const SEPARATION_ENV_UNREAD_KEYS: string[] = [
  'main',
  'alias',
  'define',
  ...SEPARATION_UNREAD_KEYS.map((entry) => entry.key),
]

export const SEPARATION_MESSAGES: SeparationMessages = {
  ROOT: 'is not a folder the check can read',
  NO_CONFIGS: 'no wrangler config was found, so no Worker was walked',
  EXPECTED_MISSING:
    'no wrangler config names this Worker, so it was not walked: bring its config back, or take it off the list once the Worker is gone',
  UNEXPECTED: `the config names a Worker that is not on ${SEPARATION_EXPECTED_LIST}: decide which side it is on, then add it to the list (until then it is walked as a product Worker)`,
  UNPARSED: 'the config does not parse, so the check cannot read its main',
  NO_NAME: 'the config names no Worker, so the check cannot tell which one it is',
  SAME_NAME: 'another config has the same name, so the check cannot tell which Worker each of them is',
  NO_MAIN: 'the config names no main, so the check cannot walk it',
  MAIN_UNREAD: 'the main of the config is not a source file the check can read, so the check does not walk it',
  ENV_SECTION: 'the config has an env section that sets a key the check reads only at the top',
  ADMIN_BREACH: 'a product Worker would hold code of the admin, which Cloudflare Access protects only on the admin addresses',
  PRODUCT_BREACH: 'an admin Worker would hold code of the product that handles customer data',
  TOOL_BREACH: 'a Worker would hold a tool that runs only on a machine, and no Worker may: the admin role tool alone writes the admin flag, and only from a machine',
  OTHER_SIDE_PACKAGE: 'the package of a Worker on the other side',
  ALIAS_ROOT: 'the wrangler alias',
  MORE_IMPORTS: 'other files that import it',
  FLOOR_UNWALKED: 'the Worker was not walked, so nothing shows that its walk reaches this file',
  FLOOR_MISSED: 'the walk never reached this file, so it stopped short and proves nothing',
  FLOOR_FEW: 'the walk reached fewer files of the repository than it must, so it stopped short and proves nothing',
  SHARED_MISSING: 'is listed as shared but does not exist: remove it from the list',
  SHARED_UNREACHED:
    'is listed as shared but no Worker on the other side reaches it: remove it from the list, and the check forbids it again',
  SHARED_UNBUNDLED:
    'is listed as shared but no bundle on the other side holds it: remove it from the list, and the check forbids it again',
  SHARED_UNRULED: 'is listed as shared but no rule forbids it: remove it from the list',
  SHARED_NO_REASON: 'is listed as shared with no reason: say why both sides may hold it',
  SCRIPT_CONFIG: 'the script hands wrangler a config the check did not find, so what it ships was not walked',
  SCRIPT_FLAG:
    'the script ships a Worker with more than its config, and the check builds from the config alone: move it into the config',
  SCRIPT_UNPARSED: 'the package.json does not parse, so the check cannot read how its Workers ship',
  SCRIPT_NONE:
    'no script in the package.json beside this config ships it, so the check cannot tell that what it builds is what ships',
  BUNDLE_UNREACHED: 'the bundle of this Worker holds a file the walk never reached, so the walk is not what ships',
  BUNDLE_UNBUILT: 'the Worker does not build, so the check cannot compare the walk with what ships',
  BUNDLE_UNREAD:
    'the build names its files in a way the check does not understand: its list does not hold the entry of this Worker, so nothing was compared',
  BUNDLE_NO_DRY_RUN: 'the build was not started, because its arguments do not hold --dry-run',
  BUNDLE_NO_WRANGLER: 'the build was not started, because no wrangler is installed for it',
  STARTUP_THROWS: 'the Worker throws when it starts, and Cloudflare refuses to deploy a Worker that does',
  STARTUP_UNSTARTED: 'the check could not start the Worker in the runtime, so nothing shows that it starts',
  STARTUP_NO_MODULE: 'the build names no main module the check can start',
  STARTUP_TIMEOUT: 'it was still starting after',
  STARTUP_NO_ANSWER: 'the runtime gave no answer',
  STARTED: 'started in',
  NOT_STARTED: 'did not start',
  NONE_WALKED: 'no Worker walked',
  WALKED: 'files walked',
  COMPARED: 'bundle compared',
  STATIC: 'static only, the bundle was not compared',
  PROBLEM: 'problem',
  PROBLEMS: 'problems',
  PASSED:
    'no product Worker holds code of the admin, no admin Worker holds code of the product that handles customer data, and no Worker holds a tool that runs only on a machine',
  FAILED:
    'Every Worker must start in the runtime, a product Worker must not hold code of the admin, an admin Worker must not hold the store, the sign-in, the schema or the routers of the product, and no Worker may hold the admin role tool or a script (scripts/worker-separation).',
  CRASHED: 'the check itself failed, so it proves nothing',
  USAGE: 'usage: bun scripts/worker-separation/index.ts [--root <repository>] [--static] [--list]',
}

export const SEPARATION_LIST_HEADINGS: SeparationListHeadings = {
  ADMIN_ONLY: 'admin-only files an admin Worker reaches',
  SHARED_WITH_ADMIN: 'product files an admin Worker reaches',
  SHARED_WITH_PRODUCT: 'admin files a product Worker reaches',
}

export const SEPARATION_REASONS: SeparationReasons = {
  ALIAS_MISSING: 'the wrangler alias leads to no file',
  PATH_MISSING: 'the import leads to no file',
  PATHS_MISSING: 'the tsconfig paths entry leads to no file',
  SUBPATH_MISSING: 'the "imports" entry of the nearest package.json leads to no file',
  SUBPATH_UNKNOWN: 'no "imports" entry of the nearest package.json matches it',
  WORKSPACE_MISSING: 'the workspace package has no entry the check can find',
  LINKED_MISSING: 'node_modules links it to a folder of this repository that has no entry the check can find',
  PACKAGE_MISSING: 'no node_modules folder above the file holds it, so nothing installs it',
  DYNAMIC: 'an import() of something other than a string, which the check cannot follow',
  REQUIRE: 'a require, which the check does not follow: a Worker is ES modules, so write an import',
  CREATE_REQUIRE: 'createRequire, whose loads the check cannot follow: a Worker is ES modules, so write an import',
  GLOB: 'import.meta.glob, whose files the check does not list: import each file by its name',
  UNPARSED: 'the file does not parse, so the check cannot tell what it imports',
  UNREADABLE: 'the file is neither code nor data the check knows, so it cannot tell what it imports',
  OUTSIDE: 'the file lies outside the repository, so no rule can name it',
  TSCONFIG_UNPARSED: 'the tsconfig does not parse, so its baseUrl and paths are unknown',
  TSCONFIG_EXTENDS_MISSING:
    'the tsconfig extends a config the check cannot find, so the baseUrl and paths it brings are unknown',
  TSCONFIG_INHERITS:
    'the tsconfig takes baseUrl or paths from a config it extends, and the check reads only what a tsconfig sets itself',
}

export const SEPARATION_CODE_EXTENSIONS: string[] = ['.tsx', '.ts', '.jsx', '.js', '.mts', '.cts', '.mjs', '.cjs']

export const SEPARATION_DATA_EXTENSIONS: string[] = ['.json', '.txt', '.html', '.sql', '.bin', '.wasm']

export const SEPARATION_FILE_SUFFIXES: string[] = ['', ...SEPARATION_CODE_EXTENSIONS, '.json']

export const SEPARATION_INDEX: string = 'index'

export const SEPARATION_INDEX_FILES: string[] = SEPARATION_CODE_EXTENSIONS.map(
  (extension) => `${SEPARATION_INDEX}${extension}`,
)

export const SEPARATION_TYPESCRIPT_TWINS: Record<string, string[]> = {
  '.js': ['.ts', '.tsx'],
  '.jsx': ['.tsx'],
  '.mjs': ['.mts'],
  '.cjs': ['.cts'],
}

export const SEPARATION_SCRIPT_KINDS: Record<string, ts.ScriptKind> = {
  '.ts': ts.ScriptKind.TS,
  '.mts': ts.ScriptKind.TS,
  '.cts': ts.ScriptKind.TS,
  '.tsx': ts.ScriptKind.TSX,
  '.jsx': ts.ScriptKind.JSX,
}

export const SEPARATION_RELATIVE_IMPORT: RegExp = /^\.\.?(\/|$)/

export const SEPARATION_PACKAGE_NAME: RegExp = /^(@[^/]+\/[^/]+|[^/]+)/

export const SEPARATION_SUBPATH_PREFIX: string = '#'

export const SEPARATION_WILDCARD: string = '*'

export const SEPARATION_RUNTIME_PREFIXES: string[] = ['node:', 'cloudflare:']

export const SEPARATION_EXPORT_CONDITIONS: string[] = [
  'workerd',
  'worker',
  'browser',
  'import',
  'module',
  'default',
]

export const SEPARATION_NODE_MODULES: string = 'node_modules'

export const SEPARATION_MANIFEST: string = 'package.json'

export const SEPARATION_TSCONFIG: string = 'tsconfig.json'

export const SEPARATION_PACKAGE_ROOT: string = '.'

export const SEPARATION_WORKSPACE_GLOB: string = '/*'

export const SEPARATION_REQUIRE: string = 'require'

export const SEPARATION_CREATE_REQUIRE: string = 'createRequire'

export const SEPARATION_GLOB: string = 'glob'

export const SEPARATION_CHAIN_JOIN: string = ' -> '

export const SEPARATION_SNIPPET_LENGTH: number = 120

export const SEPARATION_SPACES: RegExp = /\s+/g

export const SEPARATION_ENCODING: BufferEncoding = 'utf8'

export const SEPARATION_LINE_BREAK: string = '\n'

export const SEPARATION_DRY_RUN: string = '--dry-run'

export const SEPARATION_BUNDLE_PLACEHOLDERS: SeparationBundlePlaceholders = {
  CONFIG: '{config}',
  FOLDER: '{folder}',
  ASSETS: '{assets}',
}

export const SEPARATION_BUNDLE_METAFILE: string = 'meta.json'

export const SEPARATION_BUNDLE_VERB: string = 'deploy'

export const SEPARATION_BUNDLE_ARGS: string[] = [
  SEPARATION_BUNDLE_VERB,
  '--config',
  SEPARATION_BUNDLE_PLACEHOLDERS.CONFIG,
  SEPARATION_DRY_RUN,
  '--outdir',
  SEPARATION_BUNDLE_PLACEHOLDERS.FOLDER,
  '--metafile',
  `${SEPARATION_BUNDLE_PLACEHOLDERS.FOLDER}/${SEPARATION_BUNDLE_METAFILE}`,
]

export const SEPARATION_BUNDLE_ASSETS_ARGS: string[] = ['--assets', SEPARATION_BUNDLE_PLACEHOLDERS.ASSETS]

export const SEPARATION_BUNDLE_ASSETS_FOLDER: string = 'assets'

export const SEPARATION_BUNDLE_SCRUBBED: string[] = [
  'CLOUDFLARE_API_TOKEN',
  'CLOUDFLARE_API_KEY',
  'CLOUDFLARE_EMAIL',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_ADMIN_TOKEN',
  'CLOUDFLARE_ENV',
  'CF_API_TOKEN',
  'CF_API_KEY',
  'CF_EMAIL',
  'CF_ACCOUNT_ID',
]

export const SEPARATION_BUNDLE_ENV: Record<string, string> = {
  CLOUDFLARE_API_TOKEN: 'separation-check-never-uploads',
  WRANGLER_SEND_METRICS: 'false',
  WRANGLER_HIDE_BANNER: 'true',
  NO_COLOR: '1',
}

export const SEPARATION_BUNDLE_PREFIX: string = `${PRODUCT_SLUG}-separation-bundle-`

export const SEPARATION_BUNDLE_TAIL: number = 4

export const SEPARATION_BUNDLE_TAIL_JOIN: string = ' | '

export const SEPARATION_BUNDLE_ERROR: string = '[ERROR]'

export const SEPARATION_BUNDLE_INPUTS: string = 'inputs'

export const SEPARATION_BUNDLE_OUTPUTS: string = 'outputs'

export const SEPARATION_WRANGLER_BINARY: string[] = ['node_modules', 'wrangler', 'bin', 'wrangler.js']

export const SEPARATION_WRANGLER_HOME: string[] = ['apps', 'api']

export const SEPARATION_NODE_RUNNER: string[] = ['scripts', 'on-node.sh']

export const SEPARATION_NODE: string = 'node'

export const SEPARATION_BUILD_FOLDER: string = '.wrangler'

export const SEPARATION_BUILD_LEFTOVERS: string[] = ['.wrangler/tmp', SEPARATION_BUILD_FOLDER]

export const SEPARATION_MODULE_TYPES: SeparationModuleTypes = {
  ES_MODULE: 'ESModule',
  COMMON_JS: 'CommonJS',
  TEXT: 'Text',
  DATA: 'Data',
  COMPILED_WASM: 'CompiledWasm',
}

export const SEPARATION_MODULE_EXTENSIONS: Record<string, SeparationModuleType> = {
  '.js': SEPARATION_MODULE_TYPES.ES_MODULE,
  '.mjs': SEPARATION_MODULE_TYPES.ES_MODULE,
  '.cjs': SEPARATION_MODULE_TYPES.COMMON_JS,
  '.txt': SEPARATION_MODULE_TYPES.TEXT,
  '.html': SEPARATION_MODULE_TYPES.TEXT,
  '.sql': SEPARATION_MODULE_TYPES.TEXT,
  '.bin': SEPARATION_MODULE_TYPES.DATA,
  '.wasm': SEPARATION_MODULE_TYPES.COMPILED_WASM,
}

export const SEPARATION_START_SCRIPT: string = 'start-worker.mjs'

export const SEPARATION_MINIFLARE: string = 'miniflare'

export const SEPARATION_WRANGLER_MANIFEST: string[] = ['..', '..', SEPARATION_MANIFEST]

export const SEPARATION_START_HOST: string = '127.0.0.1'

export const SEPARATION_START_PORT: number = 0

export const SEPARATION_START_TIMEOUT_MS: number = 30_000

export const SEPARATION_START_GRACE_MS: number = 15_000

export const SEPARATION_START_KILL: NodeJS.Signals = 'SIGKILL'

export const SEPARATION_START_ERROR_LEVEL: string = 'error'

export const SEPARATION_START_UNCAUGHT: string = 'Uncaught '

export const SEPARATION_ERROR_WORD: string = 'Error'

export const SEPARATION_START_SERVICE: RegExp = /^service \S+: /

export const SEPARATION_START_FRAME: RegExp = /([^\s()]+):(\d+):(\d+)/

export const SEPARATION_MS_PER_SECOND: number = 1000

export const SEPARATION_SECONDS_DIGITS: number = 1

export const SEPARATION_SOURCE_MAP_EXTENSION: string = '.map'

export const SEPARATION_SOURCE_MAP_LINE: number = ';'.charCodeAt(0)

export const SEPARATION_SOURCE_MAP_SEGMENT: number = ','.charCodeAt(0)

export const SEPARATION_SOURCE_MAP_FIELDS: number = 4

export const SEPARATION_BASE64_DIGITS: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

export const SEPARATION_ASCII_CODES: number = 128

export const SEPARATION_BASE64_VALUES: number[] = Array.from({ length: SEPARATION_ASCII_CODES }, (_, code) =>
  SEPARATION_BASE64_DIGITS.indexOf(String.fromCharCode(code)),
)

export const SEPARATION_VLQ_SHIFT: number = 5

export const SEPARATION_VLQ_CONTINUATION: number = 32

export const SEPARATION_VLQ_MASK: number = 31

export const SEPARATION_GIT: string = 'git'

export const SEPARATION_GIT_FOLDER: string = '.git'

export const SEPARATION_GIT_LIST: string[] = ['ls-files', '-z', '--cached', '--others', '--exclude-standard']

export const SEPARATION_GIT_SEPARATOR: string = '\0'

export const SEPARATION_GIT_ENV_PREFIX: string = 'GIT_'

export const SEPARATION_GIT_BUFFER: number = 256 * 1024 * 1024

export const SEPARATION_HIDDEN_PREFIX: string = '.'

export const SEPARATION_SCRIPT_BREAK: RegExp = /&&|\|\||[;|\n]/

export const SEPARATION_SCRIPT_QUOTES: RegExp = /["'`]/g

export const SEPARATION_SCRIPT_TOOL: RegExp = /^(cf-)?wrangler2?(@.*|\.js)?$/

export const SEPARATION_SCRIPT_CONFIG_FLAGS: string[] = ['-c', '--config']

export const SEPARATION_SCRIPT_FLAG_VALUE: string = '='

export const SEPARATION_SCRIPT_DEFAULT_CONFIGS: string[] = ['wrangler.json', 'wrangler.jsonc', 'wrangler.toml']

export const SEPARATION_SCRIPT_NO_CONFIG: string = 'no config'

export const SEPARATION_SCRIPTS_KEY: string = 'scripts'

export const SEPARATION_SCRIPT_SHIP_VERBS: string[][] = [
  [SEPARATION_BUNDLE_VERB],
  ['publish'],
  ['versions', 'upload'],
  ['versions', SEPARATION_BUNDLE_VERB],
]

export const SEPARATION_CLI_OPTIONS: ParseArgsOptionsConfig = {
  root: { type: 'string' },
  static: { type: 'boolean' },
  list: { type: 'boolean' },
}

export const SEPARATION_LABEL: string = 'separation'

export const SEPARATION_FIXTURE_PREFIX: string = `${PRODUCT_SLUG}-separation-fixture-`

export const SEPARATION_FIXTURE_REPOSITORY: string = 'repo'

export const SEPARATION_FIXTURE_DATE: string = '2026-09-03'

export const fixtureConfig = (name: string, main: string, more: Record<string, unknown> = {}): string =>
  JSON.stringify({ name, main, compatibility_date: SEPARATION_FIXTURE_DATE, ...more })

export const fixtureShip = (config: string): string => `wrangler ${SEPARATION_BUNDLE_VERB} -c ${config}`

export const fixtureManifest = (name: string, more: Record<string, unknown>): string =>
  JSON.stringify({ name, type: 'module', ...more })

export const SEPARATION_FIXTURE_ASSETS: Record<string, unknown> = {
  assets: { directory: './build/client', binding: 'ASSETS' },
}

export const SEPARATION_FIXTURE_API_IMPORTS: Record<string, string> = { '#api/*': './src/*.ts' }

export const SEPARATION_FIXTURE_API_EXPORTS: Record<string, string> = {
  './constants/*': './src/constants/*.ts',
}

export const SEPARATION_FIXTURE_API_SCRIPTS: Record<string, string> = {
  ship: fixtureShip('wrangler.dashboard.jsonc'),
  'ship:admin': fixtureShip('wrangler.admin.jsonc'),
}

export const SEPARATION_FIXTURE_API_MANIFEST: string = fixtureManifest('@repo/api', {
  imports: SEPARATION_FIXTURE_API_IMPORTS,
  exports: SEPARATION_FIXTURE_API_EXPORTS,
  scripts: SEPARATION_FIXTURE_API_SCRIPTS,
})

export const SEPARATION_FIXTURE_API_TSCONFIG: string = JSON.stringify({
  extends: '@repo/tsconfig/base',
  compilerOptions: { paths: { '@/*': ['../../packages/sdk/*'] } },
})

export const SEPARATION_FIXTURE_APP_TSCONFIG: string = JSON.stringify({
  extends: '@repo/tsconfig/base',
  compilerOptions: { paths: { '@/*': ['./*'] } },
})

export const SEPARATION_FIXTURE_PANEL_WORKER: string = [
  "import { PRODUCT_NAME } from '@repo/api/constants/product-config'",
  "import { WEB_WORKER_SHELL } from '@repo/app/constants/web-worker'",
  '',
  'export default { fetch: (): Response => new Response(`${WEB_WORKER_SHELL}${PRODUCT_NAME}`) }',
].join('\n')

export const SEPARATION_FIXTURE_API_ENTRY: string = [
  "import { dashboardAuthFor } from '#api/lib/dashboard/auth'",
  "import { extra } from '#api/lib/dashboard/extra'",
  "import { dashboardStoreFor } from '#api/lib/dashboard/store'",
  "import { dashboardGroupApp } from '#api/routes/dashboard-group'",
  '',
  'const answer = (): Response =>',
  '  new Response(`${dashboardGroupApp()}${dashboardStoreFor()}${dashboardAuthFor()}${extra}`)',
  '',
  'export default { fetch: answer }',
].join('\n')

export const SEPARATION_FIXTURE_ADMIN_ENTRY: string = [
  "import { adminAuthFor } from '#api/lib/admin/auth'",
  "import { adminExtra } from '#api/lib/admin/extra'",
  "import { adminGroupApp } from '#api/routes/admin-group'",
  '',
  'const answer = (): Response => new Response(`${adminGroupApp()}${adminAuthFor()}${adminExtra}`)',
  '',
  'export default { fetch: answer }',
].join('\n')

export const SEPARATION_FIXTURE_FILES: SeparationFixtureFile[] = [
  {
    path: 'package.json',
    text: JSON.stringify({ name: 'fixture', private: true, workspaces: ['apps/*', 'packages/*'] }),
  },
  { path: 'packages/sdk/package.json', text: fixtureManifest('@repo/sdk', {}) },
  { path: 'packages/sdk/index.ts', text: "export const client: string = 'sdk'" },
  {
    path: 'packages/tsconfig/package.json',
    text: fixtureManifest('@repo/tsconfig', { exports: { './base': './base.json' } }),
  },
  {
    path: 'packages/tsconfig/base.json',
    text: JSON.stringify({ compilerOptions: { verbatimModuleSyntax: true, strict: true } }),
  },
  {
    path: 'packages/app/package.json',
    text: fixtureManifest('@repo/app', { exports: { './constants/*': './constants/*.ts' } }),
  },
  { path: 'packages/app/constants/web-worker.ts', text: "export const WEB_WORKER_SHELL: string = 'shell'" },
  { path: 'apps/api/package.json', text: SEPARATION_FIXTURE_API_MANIFEST },
  { path: 'apps/api/tsconfig.json', text: SEPARATION_FIXTURE_API_TSCONFIG },
  {
    path: 'apps/api/wrangler.dashboard.jsonc',
    text: fixtureConfig(SEPARATION_API_WORKER, 'src/workers/dashboard.ts', {
      env: { local: { name: `${SEPARATION_API_WORKER}-local` } },
    }),
  },
  {
    path: 'apps/api/wrangler.admin.jsonc',
    text: fixtureConfig(SEPARATION_ADMIN_API_WORKER, 'src/workers/admin.ts'),
  },
  { path: 'apps/api/src/workers/dashboard.ts', text: SEPARATION_FIXTURE_API_ENTRY },
  { path: 'apps/api/src/workers/admin.ts', text: SEPARATION_FIXTURE_ADMIN_ENTRY },
  {
    path: 'apps/api/src/routes/dashboard-group.ts',
    text: [
      "import { createLog } from '#api/lib/log'",
      "import { dashboardRouter } from '#api/trpc/dashboard/index'",
      '',
      "export const dashboardGroupApp = (): string => `${dashboardRouter}${createLog('api')}`",
    ].join('\n'),
  },
  { path: 'apps/api/src/trpc/dashboard/index.ts', text: "export const dashboardRouter: string = 'router'" },
  {
    path: 'apps/api/src/lib/dashboard/store.ts',
    text: [
      "import { dashboardPlatform } from '#api/lib/dashboard/platform'",
      '',
      'export const dashboardStoreFor = (): string => `store${dashboardPlatform()}`',
    ].join('\n'),
  },
  {
    path: 'apps/api/src/lib/dashboard/auth.ts',
    text: [
      "import { dashboardAuthSchema } from '#api/db/dashboard-auth-schema'",
      "import { networkOf } from '#api/lib/dashboard/auth-throttle'",
      '',
      'export const dashboardAuthFor = (): string => `${dashboardAuthSchema}${networkOf()}`',
    ].join('\n'),
  },
  { path: 'apps/api/src/lib/dashboard/auth-throttle.ts', text: "export const networkOf = (): string => 'network'" },
  {
    path: 'apps/api/src/lib/dashboard/platform.ts',
    text: [
      "import { createLog } from '#api/lib/log'",
      "import { client } from '@repo/sdk'",
      '',
      "export const dashboardPlatform = (): string => `${client}${createLog('platform')}`",
    ].join('\n'),
  },
  { path: 'apps/api/src/lib/dashboard/extra.ts', text: 'export const extra: number = 1' },
  { path: 'apps/api/src/lib/log.ts', text: 'export const createLog = (scope: string): string => `[${scope}]`' },
  { path: 'apps/api/src/db/dashboard-auth-schema.ts', text: "export const dashboardAuthSchema: string = 'schema'" },
  { path: 'apps/api/src/db/admin-auth-schema.ts', text: "export const adminAuthSchema: string = 'schema'" },
  { path: 'apps/api/src/constants/product-config.ts', text: "export const PRODUCT_NAME: string = 'Fixture'" },
  { path: 'apps/api/src/constants/admin-access.ts', text: "export const ADMIN_ACCESS_AUDIENCE: string = 'tag'" },
  {
    path: 'apps/api/src/routes/admin-group.ts',
    text: [
      "import { adminAccessRefusal } from '#api/lib/admin/access'",
      "import { createLog } from '#api/lib/log'",
      '',
      "export const adminGroupApp = (): string => `${adminAccessRefusal()}${createLog('admin')}`",
    ].join('\n'),
  },
  {
    path: 'apps/api/src/lib/admin/access.ts',
    text: [
      "import { verifyAdminAccessToken } from '#api/lib/admin/access-token'",
      '',
      'export const adminAccessRefusal = (): string => verifyAdminAccessToken()',
    ].join('\n'),
  },
  {
    path: 'apps/api/src/lib/admin/access-token.ts',
    text: [
      "import { adminAccessKeys } from '#api/lib/admin/access-keys'",
      '',
      'export const verifyAdminAccessToken = (): string => adminAccessKeys()',
    ].join('\n'),
  },
  {
    path: 'apps/api/src/lib/admin/access-keys.ts',
    text: [
      "import { ADMIN_ACCESS_AUDIENCE } from '#api/constants/admin-access'",
      '',
      'export const adminAccessKeys = (): string => ADMIN_ACCESS_AUDIENCE',
    ].join('\n'),
  },
  {
    path: 'apps/api/src/lib/admin/auth.ts',
    text: [
      "import { adminAuthSchema } from '#api/db/admin-auth-schema'",
      "import { networkOf } from '#api/lib/dashboard/auth-throttle'",
      "import { dashboardPlatform } from '#api/lib/dashboard/platform'",
      '',
      'export const adminAuthFor = (): string => `${adminAuthSchema}${networkOf()}${dashboardPlatform()}`',
    ].join('\n'),
  },
  { path: 'apps/api/src/lib/admin/extra.ts', text: 'export const adminExtra: number = 1' },
  {
    path: 'apps/web/package.json',
    text: fixtureManifest('@repo/web', { scripts: { ship: fixtureShip('wrangler.jsonc') } }),
  },
  { path: 'apps/web/tsconfig.json', text: SEPARATION_FIXTURE_APP_TSCONFIG },
  {
    path: 'apps/web/wrangler.jsonc',
    text: fixtureConfig(SEPARATION_WEB_WORKER, './worker.ts', SEPARATION_FIXTURE_ASSETS),
  },
  { path: 'apps/web/worker.ts', text: SEPARATION_FIXTURE_PANEL_WORKER },
  {
    path: 'apps/dashboard/package.json',
    text: fixtureManifest('@repo/dashboard', { scripts: { ship: fixtureShip('wrangler.jsonc') } }),
  },
  { path: 'apps/dashboard/tsconfig.json', text: SEPARATION_FIXTURE_APP_TSCONFIG },
  {
    path: 'apps/dashboard/wrangler.jsonc',
    text: fixtureConfig(SEPARATION_DASHBOARD_WORKER, './worker.ts', SEPARATION_FIXTURE_ASSETS),
  },
  { path: 'apps/dashboard/worker.ts', text: SEPARATION_FIXTURE_PANEL_WORKER },
  {
    path: 'apps/admin/package.json',
    text: fixtureManifest('@repo/admin', { scripts: { ship: fixtureShip('wrangler.jsonc') } }),
  },
  { path: 'apps/admin/tsconfig.json', text: SEPARATION_FIXTURE_APP_TSCONFIG },
  {
    path: 'apps/admin/wrangler.jsonc',
    text: fixtureConfig(SEPARATION_ADMIN_PANEL_WORKER, './worker.ts', SEPARATION_FIXTURE_ASSETS),
  },
  { path: 'apps/admin/worker.ts', text: SEPARATION_FIXTURE_PANEL_WORKER },
]

export const SEPARATION_FIXTURE_LINKS: SeparationFixtureLink[] = [
  { path: 'apps/api/node_modules/@repo/sdk', target: 'packages/sdk' },
  { path: 'apps/api/node_modules/@repo/tsconfig', target: 'packages/tsconfig' },
  { path: 'apps/web/node_modules/@repo/api', target: 'apps/api' },
  { path: 'apps/web/node_modules/@repo/app', target: 'packages/app' },
  { path: 'apps/web/node_modules/@repo/tsconfig', target: 'packages/tsconfig' },
  { path: 'apps/dashboard/node_modules/@repo/api', target: 'apps/api' },
  { path: 'apps/dashboard/node_modules/@repo/app', target: 'packages/app' },
  { path: 'apps/dashboard/node_modules/@repo/tsconfig', target: 'packages/tsconfig' },
  { path: 'apps/admin/node_modules/@repo/api', target: 'apps/api' },
  { path: 'apps/admin/node_modules/@repo/app', target: 'packages/app' },
  { path: 'apps/admin/node_modules/@repo/tsconfig', target: 'packages/tsconfig' },
]

export const SEPARATION_FIXTURE_REASON: string = 'a file both sides of the fixture hold'

export const SEPARATION_FIXTURE_RULES: SeparationRuleSet = {
  ...SEPARATION_RULES,
  sharedWithProduct: [],
  sharedWithAdmin: [
    { file: 'apps/api/src/lib/log.ts', reason: SEPARATION_FIXTURE_REASON },
    { file: 'apps/api/src/lib/dashboard/auth-throttle.ts', reason: SEPARATION_FIXTURE_REASON },
    { file: 'apps/api/src/lib/dashboard/platform.ts', reason: SEPARATION_FIXTURE_REASON },
  ],
  floors: [
    {
      worker: SEPARATION_ADMIN_API_WORKER,
      least: 9,
      files: [
        'apps/api/src/workers/admin.ts',
        'apps/api/src/routes/admin-group.ts',
        'apps/api/src/lib/admin/access.ts',
      ],
    },
    {
      worker: SEPARATION_API_WORKER,
      least: 7,
      files: [
        'apps/api/src/workers/dashboard.ts',
        'apps/api/src/routes/dashboard-group.ts',
        'apps/api/src/lib/dashboard/store.ts',
      ],
    },
    { worker: SEPARATION_WEB_WORKER, least: 2, files: ['apps/web/worker.ts'] },
    { worker: SEPARATION_DASHBOARD_WORKER, least: 2, files: ['apps/dashboard/worker.ts'] },
    { worker: SEPARATION_ADMIN_PANEL_WORKER, least: 2, files: ['apps/admin/worker.ts'] },
  ],
}

export const SEPARATION_FIXTURE_WALKED: Record<string, number> = {
  [SEPARATION_ADMIN_PANEL_WORKER]: 3,
  [SEPARATION_ADMIN_API_WORKER]: 13,
  [SEPARATION_API_WORKER]: 11,
  [SEPARATION_DASHBOARD_WORKER]: 3,
  [SEPARATION_WEB_WORKER]: 3,
}

export const SEPARATION_FIXTURE_AT: SeparationFixtureAt = {
  API_ENTRY: 'apps/api/src/workers/dashboard.ts',
  ADMIN_ENTRY: 'apps/api/src/workers/admin.ts',
  EXTRA: 'apps/api/src/lib/dashboard/extra.ts',
  ADMIN_EXTRA: 'apps/api/src/lib/admin/extra.ts',
  ACCESS: 'apps/api/src/lib/admin/access.ts',
  ACCESS_KEYS: 'apps/api/src/lib/admin/access-keys.ts',
  ADMIN_CONSTANTS: 'apps/api/src/constants/admin-access.ts',
  LOG: 'apps/api/src/lib/log.ts',
  GROUP: 'apps/api/src/routes/dashboard-group.ts',
  STORE: 'apps/api/src/lib/dashboard/store.ts',
  AUTH: 'apps/api/src/lib/dashboard/auth.ts',
  SCHEMA: 'apps/api/src/db/dashboard-auth-schema.ts',
  TRPC: 'apps/api/src/trpc/dashboard/index.ts',
  PLATFORM: 'apps/api/src/lib/dashboard/platform.ts',
  API_CONFIG: 'apps/api/wrangler.dashboard.jsonc',
  API_MANIFEST: 'apps/api/package.json',
  API_TSCONFIG: 'apps/api/tsconfig.json',
  WEB_ENTRY: 'apps/web/worker.ts',
  WEB_CONFIG: 'apps/web/wrangler.jsonc',
  WEB_MANIFEST: 'apps/web/package.json',
  PANEL_ENTRY: 'apps/admin/worker.ts',
  PANEL_CONFIG: 'apps/admin/wrangler.jsonc',
}

export const fixtureFile = (path: string, lines: string[]): SeparationFixtureFile => ({
  path,
  text: lines.join(SEPARATION_LINE_BREAK),
})

export const fixtureChain = (ids: string[]): string => ids.join(SEPARATION_CHAIN_JOIN)

export const fixtureProblem = (
  rule: SeparationRuleName,
  worker: string,
  file: string,
  detail: string,
  chain: string[],
): SeparationProblem => ({ worker, rule, file, detail, chain: fixtureChain(chain) })

export const adminCrossing = (worker: string, file: string, label: string, chain: string[]): SeparationProblem =>
  fixtureProblem(
    SEPARATION_RULE_NAMES.ADMIN_ONLY,
    worker,
    file,
    `${SEPARATION_MESSAGES.ADMIN_BREACH} (${label})`,
    chain,
  )

export const productCrossing = (
  worker: string,
  file: string,
  label: string,
  chain: string[],
): SeparationProblem =>
  fixtureProblem(
    SEPARATION_RULE_NAMES.PRODUCT_ONLY,
    worker,
    file,
    `${SEPARATION_MESSAGES.PRODUCT_BREACH} (${label})`,
    chain,
  )

export const SEPARATION_FIXTURE_EXTRA_CHAIN: string[] = [
  SEPARATION_FIXTURE_AT.API_ENTRY,
  SEPARATION_FIXTURE_AT.EXTRA,
]

export const SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN: string[] = [
  SEPARATION_FIXTURE_AT.ADMIN_ENTRY,
  SEPARATION_FIXTURE_AT.ADMIN_EXTRA,
]

export const SEPARATION_FIXTURE_OTHER_ADMIN: string = `${SEPARATION_MESSAGES.OTHER_SIDE_PACKAGE}, apps/admin/`

export const SEPARATION_FIXTURE_OTHER_WEB: string = `${SEPARATION_MESSAGES.OTHER_SIDE_PACKAGE}, apps/web/`

export const SEPARATION_CASES_ADMIN_ONLY: SeparationFixtureCase[] = [
  {
    name: 'a product file imports the Cloudflare Access check through #api/',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminAccessRefusal } from '#api/lib/admin/access'",
        'export const extra: string = adminAccessRefusal()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.ACCESS,
      ]),
    ],
  },
  {
    name: 'a file both sides hold exports admin code again',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.LOG, [
        "export { adminAccessKeys } from '#api/lib/admin/access-keys'",
        'export const createLog = (scope: string): string => `[${scope}]`',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        SEPARATION_FIXTURE_AT.API_ENTRY,
        SEPARATION_FIXTURE_AT.GROUP,
        SEPARATION_FIXTURE_AT.LOG,
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'the web Worker imports the admin constants through the exports of the API package',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.WEB_ENTRY, [
        "import { ADMIN_ACCESS_AUDIENCE } from '@repo/api/constants/admin-access'",
        'export default { fetch: (): Response => new Response(ADMIN_ACCESS_AUDIENCE) }',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(
        SEPARATION_WEB_WORKER,
        SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS,
        SEPARATION_ADMIN_LABELS.CONSTANTS,
        [SEPARATION_FIXTURE_AT.WEB_ENTRY, SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS],
      ),
    ],
  },
  {
    name: 'a tsconfig path gives the admin folder a quiet name',
    files: [
      {
        path: SEPARATION_FIXTURE_AT.API_TSCONFIG,
        text: JSON.stringify({
          extends: '@repo/tsconfig/base',
          compilerOptions: { paths: { 'quiet/*': ['./src/lib/admin/*'] } },
        }),
      },
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminAccessKeys } from 'quiet/access-keys'",
        'export const extra: string = adminAccessKeys()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'the @/ path leads into a package whose file reaches back into the admin code',
    files: [
      fixtureFile('packages/sdk/back.ts', [
        "export { adminAccessKeys } from '../../apps/api/src/lib/admin/access-keys'",
      ]),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminAccessKeys } from '@/back'",
        'export const extra: string = adminAccessKeys()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        'packages/sdk/back.ts',
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'an import() of the admin code',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "export const extra: Promise<unknown> = import('#api/lib/admin/access')",
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.ACCESS,
      ]),
    ],
  },
  {
    name: 'a symlink gives an admin file a quiet name',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminAccessKeys } from '#api/lib/dashboard/quiet'",
        'export const extra: string = adminAccessKeys()',
      ]),
    ],
    removed: [],
    links: [{ path: 'apps/api/src/lib/dashboard/quiet.ts', target: SEPARATION_FIXTURE_AT.ACCESS_KEYS }],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'a data file named after the admin',
    files: [
      { path: 'apps/api/src/lib/dashboard/admin-list.json', text: '{ "admins": [] }' },
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import list from './admin-list.json'",
        'export const extra: unknown = list',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(
        SEPARATION_API_WORKER,
        'apps/api/src/lib/dashboard/admin-list.json',
        SEPARATION_ADMIN_LABELS.NAME,
        [...SEPARATION_FIXTURE_EXTRA_CHAIN, 'apps/api/src/lib/dashboard/admin-list.json'],
      ),
    ],
  },
  {
    name: 'a new file whose name says admin, in a folder no rule names',
    files: [
      fixtureFile('packages/sdk/WorkspaceAdmin.ts', ['export const workspaceAdmin: number = 1']),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { workspaceAdmin } from '@/WorkspaceAdmin'",
        'export const extra: number = workspaceAdmin',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, 'packages/sdk/WorkspaceAdmin.ts', SEPARATION_ADMIN_LABELS.NAME, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        'packages/sdk/WorkspaceAdmin.ts',
      ]),
    ],
  },
  {
    name: 'a product file imports from the package of the admin panel',
    files: [
      fixtureFile('apps/admin/shell.ts', ['export const shell: number = 1']),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { shell } from '../../../../admin/shell'",
        'export const extra: number = shell',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, 'apps/admin/shell.ts', SEPARATION_FIXTURE_OTHER_ADMIN, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        'apps/admin/shell.ts',
      ]),
    ],
  },
  {
    name: 'a wrangler alias points a package name at admin code',
    files: [
      {
        path: SEPARATION_FIXTURE_AT.API_CONFIG,
        text: fixtureConfig(SEPARATION_API_WORKER, 'src/workers/dashboard.ts', {
          alias: { 'quiet-package': './src/lib/admin/access-keys.ts' },
        }),
      },
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        `${SEPARATION_MESSAGES.ALIAS_ROOT} "quiet-package" of ${SEPARATION_FIXTURE_AT.API_CONFIG}`,
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'an export of only a type, written export { type X } from, which a bundle keeps as an import',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ACCESS_KEYS, [
        'export interface AdminKey {',
        '  kid: string',
        '}',
        "export const adminAccessKeys = (): string => 'keys'",
      ]),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "export { type AdminKey } from '#api/lib/admin/access-keys'",
        'export const extra: number = 1',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.ACCESS_KEYS,
      ]),
    ],
  },
  {
    name: 'two product files import the same admin file: one line, with the count of the others',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminAccessKeys } from '#api/lib/admin/access-keys'",
        'export const extra: string = adminAccessKeys()',
      ]),
      fixtureFile(SEPARATION_FIXTURE_AT.STORE, [
        "import { adminAccessKeys } from '#api/lib/admin/access-keys'",
        'export const dashboardStoreFor = (): string => adminAccessKeys()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      {
        ...adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, []),
        chain: `${fixtureChain([...SEPARATION_FIXTURE_EXTRA_CHAIN, SEPARATION_FIXTURE_AT.ACCESS_KEYS])} (${SEPARATION_MESSAGES.MORE_IMPORTS}: 1)`,
      },
    ],
  },
]

export const SEPARATION_CASE_TYPE_IMPORT: SeparationFixtureCase = {
  name: 'an import type of an admin file ships nothing, so it is no crossing',
  files: [
    fixtureFile(SEPARATION_FIXTURE_AT.ACCESS_KEYS, [
      'export interface AdminKey {',
      '  kid: string',
      '}',
      "export const adminAccessKeys = (): string => 'keys'",
    ]),
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
      "import type { AdminKey } from '#api/lib/admin/access-keys'",
      "export type { AdminKey as Key } from '#api/lib/admin/access-keys'",
      "export const extra: AdminKey = { kid: 'one' }",
    ]),
  ],
  removed: [],
  links: [],
  expected: [],
}

export const SEPARATION_CASE_OTHER_CASE: SeparationFixtureCase = {
  name: 'an admin file imported under another letter case',
  files: [
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
      "import { adminAccessKeys } from '#api/lib/ADMIN/access-keys'",
      'export const extra: string = adminAccessKeys()',
    ]),
  ],
  removed: [],
  links: [],
  expected: [
    adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS_KEYS, SEPARATION_ADMIN_LABELS.CODE, [
      ...SEPARATION_FIXTURE_EXTRA_CHAIN,
      SEPARATION_FIXTURE_AT.ACCESS_KEYS,
    ]),
    fixtureProblem(
      SEPARATION_RULE_NAMES.UNFOLLOWED,
      SEPARATION_API_WORKER,
      SEPARATION_FIXTURE_AT.EXTRA,
      `${SEPARATION_REASONS.SUBPATH_MISSING} (#api/lib/ADMIN/access-keys)`,
      SEPARATION_FIXTURE_EXTRA_CHAIN,
    ),
  ],
}

export const SEPARATION_CASES_PRODUCT_ONLY: SeparationFixtureCase[] = [
  {
    name: 'the admin API imports the store of the product',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { dashboardStoreFor } from '#api/lib/dashboard/store'",
        'export const adminExtra: string = dashboardStoreFor()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.STORE, SEPARATION_PRODUCT_LABELS.CODE, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.STORE,
      ]),
    ],
  },
  {
    name: 'the admin API imports the sign-in of the product, and the schema behind it is not a second line',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { dashboardAuthFor } from '#api/lib/dashboard/auth'",
        'export const adminExtra: string = dashboardAuthFor()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.AUTH, SEPARATION_PRODUCT_LABELS.CODE, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.AUTH,
      ]),
    ],
  },
  {
    name: 'the admin API imports the schema of the product sign-in',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { dashboardAuthSchema } from '#api/db/dashboard-auth-schema'",
        'export const adminExtra: string = dashboardAuthSchema',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.SCHEMA, SEPARATION_PRODUCT_LABELS.TABLES, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.SCHEMA,
      ]),
    ],
  },
  {
    name: 'the admin API imports the routers of the product',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { dashboardGroupApp } from '#api/routes/dashboard-group'",
        'export const adminExtra: string = dashboardGroupApp()',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.GROUP, SEPARATION_PRODUCT_LABELS.ROUTERS, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.GROUP,
      ]),
    ],
  },
  {
    name: 'the admin API imports the tRPC routers of the product',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { dashboardRouter } from '#api/trpc/dashboard/index'",
        'export const adminExtra: string = dashboardRouter',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.TRPC, SEPARATION_PRODUCT_LABELS.TRPC, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_AT.TRPC,
      ]),
    ],
  },
  {
    name: 'the admin API imports the entry of the product Worker',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import product from '#api/workers/dashboard'",
        'export const adminExtra: unknown = product',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(
        SEPARATION_ADMIN_API_WORKER,
        SEPARATION_FIXTURE_AT.API_ENTRY,
        SEPARATION_PRODUCT_LABELS.ENTRY,
        [...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN, SEPARATION_FIXTURE_AT.API_ENTRY],
      ),
    ],
  },
  {
    name: 'the Worker of the admin panel imports from the package of the web Worker',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.PANEL_ENTRY, [
        "import web from '../web/worker'",
        'export default web',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(
        SEPARATION_ADMIN_PANEL_WORKER,
        SEPARATION_FIXTURE_AT.WEB_ENTRY,
        SEPARATION_FIXTURE_OTHER_WEB,
        [SEPARATION_FIXTURE_AT.PANEL_ENTRY, SEPARATION_FIXTURE_AT.WEB_ENTRY],
      ),
    ],
  },
  {
    name: 'the Worker of the admin panel imports the request layer of the product',
    files: [
      { path: 'packages/client/package.json', text: fixtureManifest('@repo/client', {}) },
      fixtureFile('packages/client/lib/dashboard-auth.ts', ['export const signIn: number = 1']),
      fixtureFile(SEPARATION_FIXTURE_AT.PANEL_ENTRY, [
        "import { signIn } from '@repo/client/lib/dashboard-auth'",
        'export default { fetch: (): Response => new Response(String(signIn)) }',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(
        SEPARATION_ADMIN_PANEL_WORKER,
        'packages/client/lib/dashboard-auth.ts',
        SEPARATION_PRODUCT_LABELS.CLIENT,
        [SEPARATION_FIXTURE_AT.PANEL_ENTRY, 'packages/client/lib/dashboard-auth.ts'],
      ),
    ],
  },
  {
    name: 'the admin API imports the server of a team that hosts the product',
    files: [
      fixtureFile('apps/server/src/lib/server.ts', ['export const server: number = 1']),
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { server } from '../../../../server/src/lib/server'",
        'export const adminExtra: number = server',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      productCrossing(SEPARATION_ADMIN_API_WORKER, 'apps/server/src/lib/server.ts', SEPARATION_PRODUCT_LABELS.SERVER, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        'apps/server/src/lib/server.ts',
      ]),
    ],
  },
]

export const toolCrossing = (worker: string, file: string, label: string, chain: string[]): SeparationProblem =>
  fixtureProblem(
    SEPARATION_RULE_NAMES.TOOL_ONLY,
    worker,
    file,
    `${SEPARATION_MESSAGES.TOOL_BREACH} (${label})`,
    chain,
  )

export const SEPARATION_FIXTURE_ROLE: string = 'apps/api/src/lib/admin/role.ts'

export const SEPARATION_FIXTURE_SECRETS_SCRIPT: string = 'apps/api/scripts/push-secrets.ts'

export const SEPARATION_CASES_TOOL_ONLY: SeparationFixtureCase[] = [
  {
    name: 'the admin API imports the admin role tool, which alone writes the admin flag',
    files: [
      fixtureFile(SEPARATION_FIXTURE_ROLE, ["export const adminRoleGrantSql = (address: string): string => address"]),
      fixtureFile(SEPARATION_FIXTURE_AT.ADMIN_EXTRA, [
        "import { adminRoleGrantSql } from '#api/lib/admin/role'",
        "export const adminExtra: string = adminRoleGrantSql('one')",
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      toolCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_ROLE, SEPARATION_TOOL_LABELS.ROLE, [
        ...SEPARATION_FIXTURE_ADMIN_EXTRA_CHAIN,
        SEPARATION_FIXTURE_ROLE,
      ]),
    ],
  },
  {
    name: 'a product Worker imports a script of the API that runs on a machine',
    files: [
      fixtureFile(SEPARATION_FIXTURE_SECRETS_SCRIPT, ["export const pushed: string = 'secrets'"]),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { pushed } from '../../../scripts/push-secrets'",
        'export const extra: string = pushed',
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      toolCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_SECRETS_SCRIPT, SEPARATION_TOOL_LABELS.APP_SCRIPTS, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_SECRETS_SCRIPT,
      ]),
    ],
  },
  {
    name: 'a product Worker imports the admin role tool, which is admin code as well',
    files: [
      fixtureFile(SEPARATION_FIXTURE_ROLE, ["export const adminRoleGrantSql = (address: string): string => address"]),
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { adminRoleGrantSql } from '#api/lib/admin/role'",
        "export const extra: string = adminRoleGrantSql('one')",
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_ROLE, SEPARATION_ADMIN_LABELS.CODE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_ROLE,
      ]),
      toolCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_ROLE, SEPARATION_TOOL_LABELS.ROLE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_ROLE,
      ]),
    ],
  },
]

export const SEPARATION_FIXTURE_HOME: string = '<home>'

export const SEPARATION_RULE_SAMPLES: SeparationRuleSamples = {
  ADMIN: [
    'apps/api/src/workers/admin.ts',
    'apps/api/src/routes/admin-group.ts',
    'apps/api/src/lib/admin/access.ts',
    'apps/api/src/lib/admin/access-token.ts',
    'apps/api/src/lib/admin/access-keys.ts',
    'apps/api/src/lib/admin/auth.ts',
    'apps/api/src/lib/admin/mail.ts',
    'apps/api/src/lib/admin/accounts.ts',
    'apps/api/src/lib/admin/role.ts',
    'apps/api/src/db/admin-auth-schema.ts',
    'apps/api/src/constants/admin.ts',
    'apps/api/src/constants/admin-access.ts',
    'apps/api/src/constants/admin-contract.ts',
    'apps/api/src/testing/admin-world.ts',
    'apps/api/src/types/interfaces/admin.ts',
    'apps/api/src/types/types/admin-contract.ts',
    'apps/admin/worker.ts',
    'apps/admin/app/root.tsx',
    'packages/app/components/admin/admin-sign-in.tsx',
    'packages/client/lib/Admin-Fetch.ts',
  ],
  PRODUCT: [
    'apps/api/src/workers/dashboard.ts',
    'apps/api/src/routes/dashboard-group.ts',
    'apps/api/src/routes/dashboard/rest.ts',
    'apps/api/src/trpc/dashboard/index.ts',
    'apps/api/src/db/dashboard-auth-schema.ts',
    'apps/api/src/lib/dashboard/store.ts',
    'apps/api/src/lib/dashboard/store-d1.ts',
    'apps/api/src/lib/dashboard/ports.ts',
    'apps/api/src/lib/dashboard/auth.ts',
    'apps/api/src/lib/dashboard/methods.ts',
    'apps/api/src/lib/schemas.ts',
    'apps/server/src/lib/server.ts',
    'packages/client/lib/dashboard-auth.ts',
  ],
  NEITHER: [
    'apps/api/src/constants/dashboard.ts',
    'apps/api/src/constants/product-config.ts',
    'apps/api/src/types/interfaces/dashboard.ts',
    'packages/sdk/index.ts',
    'packages/app/constants/web-worker.ts',
    'packages/ui/components/button.tsx',
  ],
  TOOL: [
    'apps/api/src/lib/admin/role.ts',
    'apps/api/src/constants/admin-role.ts',
    'apps/api/scripts/admin-role.ts',
    'apps/api/scripts/push-secrets.ts',
    'packages/app/scripts/prerender-paths.ts',
    'scripts/worker-separation/index.ts',
    'scripts/admin-smoke/index.ts',
  ],
}

export const SEPARATION_FIXTURE_DASHBOARD: string = 'apps/api/src/lib/dashboard'

export const SEPARATION_CASE_FOLLOWED: SeparationFixtureCase = {
  name: 'every way of naming a file that the walk follows',
  files: [
    {
      path: SEPARATION_FIXTURE_AT.API_TSCONFIG,
      text: JSON.stringify({
        extends: '@repo/tsconfig/base',
        compilerOptions: {
          baseUrl: './src',
          paths: { '~/*': ['./nowhere/*', './lib/dashboard/*'] },
        },
      }),
    },
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
      "import { side } from './side'",
      "import { inFolder } from './folder'",
      "import { twin } from './twin.js'",
      "import { viaPaths } from '~/via-paths'",
      "import { viaBase } from 'lib/dashboard/via-base'",
      "import { kit } from '@repo/kit'",
      "import { deep } from '@repo/kit/deep'",
      "import { old } from '@repo/old'",
      "import { linked } from 'linked'",
      "import { Hono } from 'hono'",
      "import { randomUUID } from 'node:crypto'",
      "import data from './data.json'",
      "import './effect'",
      "export { relayed } from './relayed'",
      "export * from './starred'",
      'const text = "import { never } from \'./never\'"',
      'const options = { require: true }',
      'export const lazy = (): Promise<unknown> => import(`./lazy`)',
      'export const extra: unknown = [side, inFolder, twin, viaPaths, viaBase, kit, deep, old, linked]',
      'export const more: unknown = [Hono, randomUUID, data, text, options.require]',
    ]),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/side.ts`, ['export const side: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/folder/index.ts`, ['export const inFolder: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/twin.ts`, ['export const twin: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/via-paths.ts`, ['export const viaPaths: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/via-base.ts`, ['export const viaBase: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/effect.ts`, ['export const effect: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/relayed.ts`, ['export const relayed: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/starred.ts`, ['export const starred: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/lazy.ts`, ['export const lazy: number = 1']),
    fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/never.ts`, ['export const never: number = 1']),
    { path: `${SEPARATION_FIXTURE_DASHBOARD}/data.json`, text: '{ "import": "./never" }' },
    {
      path: 'packages/kit/package.json',
      text: fixtureManifest('@repo/kit', {
        exports: {
          '.': { types: './types.d.ts', workerd: './worker.ts', default: './default.ts' },
          './deep': './deep/index.ts',
        },
      }),
    },
    fixtureFile('packages/kit/worker.ts', ['export const kit: number = 1']),
    fixtureFile('packages/kit/default.ts', ['export const kit: number = 2']),
    fixtureFile('packages/kit/deep/index.ts', ['export const deep: number = 1']),
    {
      path: 'packages/old/package.json',
      text: fixtureManifest('@repo/old', { module: './module.ts', main: './main.ts' }),
    },
    fixtureFile('packages/old/module.ts', ['export const old: number = 1']),
    fixtureFile('packages/old/main.ts', ['export const old: number = 2']),
    { path: 'vendor/linked/package.json', text: fixtureManifest('linked', { main: './entry.ts' }) },
    fixtureFile('vendor/linked/entry.ts', ['export const linked: number = 1']),
    { path: 'apps/api/node_modules/hono/package.json', text: fixtureManifest('hono', {}) },
    fixtureFile('apps/api/node_modules/hono/index.js', ['export const Hono = 1']),
  ],
  removed: [],
  links: [{ path: 'apps/api/node_modules/linked', target: 'vendor/linked' }],
  expected: [],
}

export const SEPARATION_FOLLOWED_REACHED: string[] = [
  SEPARATION_FIXTURE_AT.SCHEMA,
  SEPARATION_FIXTURE_AT.AUTH,
  `${SEPARATION_FIXTURE_DASHBOARD}/auth-throttle.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/data.json`,
  `${SEPARATION_FIXTURE_DASHBOARD}/effect.ts`,
  SEPARATION_FIXTURE_AT.EXTRA,
  `${SEPARATION_FIXTURE_DASHBOARD}/folder/index.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/lazy.ts`,
  SEPARATION_FIXTURE_AT.PLATFORM,
  `${SEPARATION_FIXTURE_DASHBOARD}/relayed.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/side.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/starred.ts`,
  SEPARATION_FIXTURE_AT.STORE,
  `${SEPARATION_FIXTURE_DASHBOARD}/twin.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/via-base.ts`,
  `${SEPARATION_FIXTURE_DASHBOARD}/via-paths.ts`,
  SEPARATION_FIXTURE_AT.LOG,
  SEPARATION_FIXTURE_AT.GROUP,
  SEPARATION_FIXTURE_AT.TRPC,
  SEPARATION_FIXTURE_AT.API_ENTRY,
  'packages/kit/deep/index.ts',
  'packages/kit/worker.ts',
  'packages/old/module.ts',
  'packages/sdk/index.ts',
  'vendor/linked/entry.ts',
]

export const SEPARATION_FOLLOWED_PACKAGES: string[] = ['hono', 'node:crypto']

export const unfollowedIn = (file: string, detail: string, chain: string[]): SeparationProblem =>
  fixtureProblem(SEPARATION_RULE_NAMES.UNFOLLOWED, SEPARATION_API_WORKER, file, detail, chain)

export const unfollowedCase = (name: string, lines: string[], details: string[]): SeparationFixtureCase => ({
  name,
  files: [fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, lines)],
  removed: [],
  links: [],
  expected: details.map((detail) =>
    unfollowedIn(SEPARATION_FIXTURE_AT.EXTRA, detail, SEPARATION_FIXTURE_EXTRA_CHAIN),
  ),
})

export const SEPARATION_FIXTURE_NOTES: string = `${SEPARATION_FIXTURE_DASHBOARD}/notes.md`

export const SEPARATION_FIXTURE_OUTSIDE: string = `${SEPARATION_FIXTURE_HOME}/outside/out.ts`

export const SEPARATION_FIXTURE_TSCONFIG_WORKERS: string[] = [
  SEPARATION_ADMIN_PANEL_WORKER,
  SEPARATION_ADMIN_API_WORKER,
  SEPARATION_API_WORKER,
  SEPARATION_DASHBOARD_WORKER,
  SEPARATION_WEB_WORKER,
]

export const tsconfigCase = (
  name: string,
  text: string,
  more: SeparationFixtureFile[],
  reason: string,
): SeparationFixtureCase => ({
  name,
  files: [{ path: SEPARATION_FIXTURE_AT.API_TSCONFIG, text }, ...more],
  removed: [],
  links: [],
  expected: SEPARATION_FIXTURE_TSCONFIG_WORKERS.map((worker) =>
    fixtureProblem(SEPARATION_RULE_NAMES.UNFOLLOWED, worker, SEPARATION_FIXTURE_AT.API_TSCONFIG, reason, []),
  ),
})

export const SEPARATION_CASES_UNFOLLOWED: SeparationFixtureCase[] = [
  unfollowedCase(
    'a require',
    ["export const extra: unknown = require('./store')"],
    [`${SEPARATION_REASONS.REQUIRE} (require('./store'))`],
  ),
  unfollowedCase(
    'a require handed on under another name',
    ['const load = require', "export const extra: unknown = load('./store')"],
    [`${SEPARATION_REASONS.REQUIRE} (load = require)`],
  ),
  unfollowedCase(
    'an import = require',
    ["import store = require('./store')", 'export const extra: unknown = store'],
    [`${SEPARATION_REASONS.REQUIRE} (import store = require('./store'))`],
  ),
  unfollowedCase(
    'createRequire',
    [
      "import { createRequire } from 'node:module'",
      "export const extra: unknown = createRequire(import.meta.url)('./store')",
    ],
    [`${SEPARATION_REASONS.CREATE_REQUIRE} (createRequire)`],
  ),
  unfollowedCase(
    'an import() of a name',
    ['export const extra = (name: string): Promise<unknown> => import(name)'],
    [`${SEPARATION_REASONS.DYNAMIC} (import(name))`],
  ),
  unfollowedCase(
    'an import() of a template with a part filled in',
    ['export const extra = (name: string): Promise<unknown> => import(`./${name}`)'],
    [`${SEPARATION_REASONS.DYNAMIC} (import(\`./\${name}\`))`],
  ),
  unfollowedCase(
    'import.meta.glob',
    ["export const extra: unknown = import.meta.glob('./*.ts')"],
    [`${SEPARATION_REASONS.GLOB} (import.meta.glob('./*.ts'))`],
  ),
  unfollowedCase(
    'a file that does not parse',
    ['export const extra: number = ('],
    [`${SEPARATION_REASONS.UNPARSED} (Expression expected.)`],
  ),
  unfollowedCase(
    'an import that leads to no file',
    ["import { gone } from './gone'", 'export const extra: unknown = gone'],
    [`${SEPARATION_REASONS.PATH_MISSING} (./gone)`],
  ),
  unfollowedCase(
    'a # import that no "imports" entry matches',
    ["import { gone } from '#nowhere/gone'", 'export const extra: unknown = gone'],
    [`${SEPARATION_REASONS.SUBPATH_UNKNOWN} (#nowhere/gone)`],
  ),
  unfollowedCase(
    'a # import whose entry leads to no file',
    ["import { gone } from '#api/lib/gone'", 'export const extra: unknown = gone'],
    [`${SEPARATION_REASONS.SUBPATH_MISSING} (#api/lib/gone)`],
  ),
  unfollowedCase(
    'a package nothing installs',
    ["import { gone } from 'not-installed'", 'export const extra: unknown = gone'],
    [`${SEPARATION_REASONS.PACKAGE_MISSING} (not-installed)`],
  ),
  unfollowedCase(
    'a workspace package with no entry for the import',
    ["import { gone } from '@repo/app/lib/gone'", 'export const extra: unknown = gone'],
    [`${SEPARATION_REASONS.WORKSPACE_MISSING} (@repo/app/lib/gone)`],
  ),
  {
    name: 'a file that is neither code nor data the check knows',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import notes from './notes.md'",
        'export const extra: unknown = notes',
      ]),
      { path: SEPARATION_FIXTURE_NOTES, text: 'notes' },
    ],
    removed: [],
    links: [],
    expected: [
      unfollowedIn(SEPARATION_FIXTURE_NOTES, SEPARATION_REASONS.UNREADABLE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_NOTES,
      ]),
    ],
  },
  {
    name: 'a file outside the repository',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { out } from './out'",
        'export const extra: unknown = out',
      ]),
      fixtureFile('../outside/out.ts', ['export const out: number = 1']),
    ],
    removed: [],
    links: [{ path: `${SEPARATION_FIXTURE_DASHBOARD}/out.ts`, target: '../outside/out.ts' }],
    expected: [
      unfollowedIn(SEPARATION_FIXTURE_OUTSIDE, SEPARATION_REASONS.OUTSIDE, [
        ...SEPARATION_FIXTURE_EXTRA_CHAIN,
        SEPARATION_FIXTURE_OUTSIDE,
      ]),
    ],
  },
  {
    name: 'a package that node_modules links to a folder of the repository with no entry',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        "import { hollow } from 'hollow'",
        'export const extra: unknown = hollow',
      ]),
      { path: 'vendor/hollow/package.json', text: fixtureManifest('hollow', {}) },
    ],
    removed: [],
    links: [{ path: 'apps/api/node_modules/hollow', target: 'vendor/hollow' }],
    expected: [
      unfollowedIn(
        SEPARATION_FIXTURE_AT.EXTRA,
        `${SEPARATION_REASONS.LINKED_MISSING} (hollow)`,
        SEPARATION_FIXTURE_EXTRA_CHAIN,
      ),
    ],
  },
  tsconfigCase(
    'a tsconfig that takes its paths from a config it extends',
    JSON.stringify({ extends: './tsconfig.paths.json' }),
    [
      {
        path: 'apps/api/tsconfig.paths.json',
        text: JSON.stringify({ compilerOptions: { paths: { 'quiet/*': ['./src/lib/admin/*'] } } }),
      },
    ],
    SEPARATION_REASONS.TSCONFIG_INHERITS,
  ),
  tsconfigCase(
    'a tsconfig that extends a config the check cannot find',
    JSON.stringify({ extends: './tsconfig.gone.json' }),
    [],
    SEPARATION_REASONS.TSCONFIG_EXTENDS_MISSING,
  ),
  tsconfigCase(
    'a tsconfig that does not parse',
    '{ "compilerOptions": ',
    [],
    SEPARATION_REASONS.TSCONFIG_UNPARSED,
  ),
]

export const SEPARATION_REQUIRE_MEMBERS: string[] = [
  'export const extra = { require: true }',
  'export const extra = (options: { require: boolean }): boolean => options.require',
  'interface Options { require: boolean }\nexport const extra = (options: Options): Options => options',
  'type Loader = { createRequire: string; require: string }\nexport const extra = (loader: Loader): Loader => loader',
  'class Loader { require(): number { return 1 } }\nexport const extra = new Loader()',
]

export const configProblem = (worker: string, file: string, detail: string): SeparationProblem =>
  fixtureProblem(SEPARATION_RULE_NAMES.CONFIG, worker, file, detail, [])

export const scriptProblem = (worker: string, file: string, detail: string): SeparationProblem =>
  fixtureProblem(SEPARATION_RULE_NAMES.SCRIPT, worker, file, detail, [])

export const floorProblem = (worker: string, file: string, detail: string): SeparationProblem =>
  fixtureProblem(SEPARATION_RULE_NAMES.FLOOR, worker, file, detail, [])

export const apiConfigCase = (name: string, more: Record<string, unknown>, details: string[]): SeparationFixtureCase => ({
  name,
  files: [
    {
      path: SEPARATION_FIXTURE_AT.API_CONFIG,
      text: fixtureConfig(SEPARATION_API_WORKER, 'src/workers/dashboard.ts', more),
    },
  ],
  removed: [],
  links: [],
  expected: details.map((detail) => configProblem(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.API_CONFIG, detail)),
})

export const SEPARATION_FIXTURE_STRAY_WORKER: string = `${PRODUCT_SLUG}-stray`

export const SEPARATION_FIXTURE_STRAY_CONFIG: string = 'tools/stray/wrangler.jsonc'

export const SEPARATION_CASES_CONFIGS: SeparationFixtureCase[] = [
  ...SEPARATION_UNREAD_KEYS.map((entry) =>
    apiConfigCase(`a config that sets ${entry.key}`, { [entry.key]: {} }, [
      `the config ${entry.why} ("${entry.key}")`,
    ]),
  ),
  apiConfigCase(
    'a config with an env section that names another main',
    { env: { production: { main: 'src/workers/admin.ts' }, local: { name: 'local' } } },
    [`${SEPARATION_MESSAGES.ENV_SECTION} ("env.production.main")`],
  ),
  apiConfigCase(
    'a config with an env section that sets an alias and a define',
    { env: { production: { alias: {}, define: {} } } },
    [
      `${SEPARATION_MESSAGES.ENV_SECTION} ("env.production.alias")`,
      `${SEPARATION_MESSAGES.ENV_SECTION} ("env.production.define")`,
    ],
  ),
  apiConfigCase('a config whose alias leads to no file', { alias: { quiet: './src/gone.ts' } }, [
    `${SEPARATION_REASONS.ALIAS_MISSING} (quiet)`,
  ]),
  {
    name: 'a config in a folder nobody expects, for a Worker nobody listed',
    files: [
      {
        path: SEPARATION_FIXTURE_STRAY_CONFIG,
        text: fixtureConfig(SEPARATION_FIXTURE_STRAY_WORKER, 'index.ts'),
      },
      fixtureFile('tools/stray/index.ts', ['export default {}']),
    ],
    removed: [],
    links: [],
    expected: [
      configProblem(SEPARATION_FIXTURE_STRAY_WORKER, SEPARATION_FIXTURE_STRAY_CONFIG, SEPARATION_MESSAGES.UNEXPECTED),
      scriptProblem(SEPARATION_FIXTURE_STRAY_WORKER, SEPARATION_FIXTURE_STRAY_CONFIG, SEPARATION_MESSAGES.SCRIPT_NONE),
    ],
  },
  {
    name: 'a second config with the name of the product Worker, whose entry is the admin code',
    files: [
      {
        path: 'apps/api/wrangler.second.jsonc',
        text: fixtureConfig(SEPARATION_API_WORKER, 'src/workers/admin.ts'),
      },
    ],
    removed: [],
    links: [],
    expected: [
      configProblem(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.API_CONFIG, SEPARATION_MESSAGES.SAME_NAME),
      configProblem(SEPARATION_API_WORKER, 'apps/api/wrangler.second.jsonc', SEPARATION_MESSAGES.SAME_NAME),
      scriptProblem(SEPARATION_API_WORKER, 'apps/api/wrangler.second.jsonc', SEPARATION_MESSAGES.SCRIPT_NONE),
      adminCrossing(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ADMIN_ENTRY, SEPARATION_ADMIN_LABELS.ENTRY, [
        SEPARATION_FIXTURE_AT.ADMIN_ENTRY,
      ]),
    ],
  },
  {
    name: 'a listed Worker whose config is gone',
    files: [],
    removed: [SEPARATION_FIXTURE_AT.PANEL_CONFIG],
    links: [],
    expected: [
      configProblem(SEPARATION_ADMIN_PANEL_WORKER, SEPARATION_EXPECTED_LIST, SEPARATION_MESSAGES.EXPECTED_MISSING),
      scriptProblem(
        SEPARATION_NO_WORKER,
        'apps/admin/package.json "ship"',
        `${SEPARATION_MESSAGES.SCRIPT_CONFIG} (${SEPARATION_FIXTURE_AT.PANEL_CONFIG})`,
      ),
      floorProblem(SEPARATION_ADMIN_PANEL_WORKER, SEPARATION_FIXTURE_AT.PANEL_ENTRY, SEPARATION_MESSAGES.FLOOR_UNWALKED),
    ],
  },
  {
    name: 'a config with no name and no main',
    files: [{ path: 'apps/api/wrangler.toml', text: 'compatibility_date = "2026-09-03"' }],
    removed: [],
    links: [],
    expected: [
      configProblem(SEPARATION_NO_WORKER, 'apps/api/wrangler.toml', SEPARATION_MESSAGES.NO_NAME),
      configProblem(SEPARATION_NO_WORKER, 'apps/api/wrangler.toml', SEPARATION_MESSAGES.NO_MAIN),
    ],
  },
  {
    name: 'a config whose main is no source file, and one that does not parse',
    files: [
      { path: SEPARATION_FIXTURE_AT.WEB_CONFIG, text: fixtureConfig(SEPARATION_WEB_WORKER, './gone.ts') },
      { path: SEPARATION_FIXTURE_AT.PANEL_CONFIG, text: '{ "name": ' },
    ],
    removed: [],
    links: [],
    expected: [
      configProblem(SEPARATION_ADMIN_PANEL_WORKER, SEPARATION_EXPECTED_LIST, SEPARATION_MESSAGES.EXPECTED_MISSING),
      configProblem(SEPARATION_NO_WORKER, SEPARATION_FIXTURE_AT.PANEL_CONFIG, SEPARATION_MESSAGES.UNPARSED),
      configProblem(SEPARATION_NO_WORKER, SEPARATION_FIXTURE_AT.PANEL_CONFIG, SEPARATION_MESSAGES.NO_NAME),
      configProblem(SEPARATION_NO_WORKER, SEPARATION_FIXTURE_AT.PANEL_CONFIG, SEPARATION_MESSAGES.NO_MAIN),
      configProblem(
        SEPARATION_WEB_WORKER,
        SEPARATION_FIXTURE_AT.WEB_CONFIG,
        `${SEPARATION_MESSAGES.MAIN_UNREAD} (./gone.ts)`,
      ),
      floorProblem(SEPARATION_ADMIN_PANEL_WORKER, SEPARATION_FIXTURE_AT.PANEL_ENTRY, SEPARATION_MESSAGES.FLOOR_UNWALKED),
      floorProblem(SEPARATION_WEB_WORKER, SEPARATION_FIXTURE_AT.WEB_ENTRY, SEPARATION_MESSAGES.FLOOR_UNWALKED),
    ],
  },
]

export const webScriptCase = (name: string, script: string, expected: SeparationProblem[]): SeparationFixtureCase => ({
  name,
  files: [{ path: SEPARATION_FIXTURE_AT.WEB_MANIFEST, text: fixtureManifest('@repo/web', { scripts: { ship: script } }) }],
  removed: [],
  links: [],
  expected,
})

export const SEPARATION_FIXTURE_WEB_SHIP: string = `${SEPARATION_FIXTURE_AT.WEB_MANIFEST} "ship"`

export const SEPARATION_FIXTURE_WEB_UNSHIPPED: SeparationProblem = scriptProblem(
  SEPARATION_WEB_WORKER,
  SEPARATION_FIXTURE_AT.WEB_CONFIG,
  SEPARATION_MESSAGES.SCRIPT_NONE,
)

export const SEPARATION_CASES_SCRIPTS: SeparationFixtureCase[] = [
  webScriptCase('a script that ships a Worker with an alias on the command line', `${fixtureShip('wrangler.jsonc')} --alias hono:./quiet.ts`, [
    scriptProblem(SEPARATION_WEB_WORKER, SEPARATION_FIXTURE_WEB_SHIP, `${SEPARATION_MESSAGES.SCRIPT_FLAG} (--alias hono:./quiet.ts)`),
    SEPARATION_FIXTURE_WEB_UNSHIPPED,
  ]),
  webScriptCase('a script that ships another entry than the config names', `wrangler ${SEPARATION_BUNDLE_VERB} quiet.ts -c wrangler.jsonc`, [
    scriptProblem(SEPARATION_WEB_WORKER, SEPARATION_FIXTURE_WEB_SHIP, `${SEPARATION_MESSAGES.SCRIPT_FLAG} (quiet.ts)`),
    SEPARATION_FIXTURE_WEB_UNSHIPPED,
  ]),
  webScriptCase('a script that ships an env section', `${fixtureShip('wrangler.jsonc')} --env production`, [
    scriptProblem(SEPARATION_WEB_WORKER, SEPARATION_FIXTURE_WEB_SHIP, `${SEPARATION_MESSAGES.SCRIPT_FLAG} (--env production)`),
    SEPARATION_FIXTURE_WEB_UNSHIPPED,
  ]),
  webScriptCase('a script that ships a config the check did not find', `sh -c 'bun run build && ${fixtureShip('quiet.jsonc')}'`, [
    scriptProblem(SEPARATION_NO_WORKER, SEPARATION_FIXTURE_WEB_SHIP, `${SEPARATION_MESSAGES.SCRIPT_CONFIG} (apps/web/quiet.jsonc)`),
    SEPARATION_FIXTURE_WEB_UNSHIPPED,
  ]),
  webScriptCase('a package whose scripts no longer ship its Worker', './ship.sh', [SEPARATION_FIXTURE_WEB_UNSHIPPED]),
  {
    name: 'a package.json that does not parse',
    files: [{ path: SEPARATION_FIXTURE_AT.WEB_MANIFEST, text: '{ "scripts": ' }],
    removed: [],
    links: [],
    expected: [
      scriptProblem(SEPARATION_NO_WORKER, SEPARATION_FIXTURE_AT.WEB_MANIFEST, SEPARATION_MESSAGES.SCRIPT_UNPARSED),
      SEPARATION_FIXTURE_WEB_UNSHIPPED,
    ],
  },
]

export const SEPARATION_CASE_DEFAULT_CONFIG: SeparationFixtureCase = webScriptCase(
  'a script that names no config ships the wrangler.jsonc beside it',
  `bun run build && wrangler ${SEPARATION_BUNDLE_VERB}`,
  [],
)

export const SEPARATION_SCRIPT_SAMPLES: SeparationScriptSample[] = [
  {
    script: `bun ../../scripts/workers-ci/index.ts && ../../scripts/envless.sh server prod sh -c 'bun scripts/push-secrets.ts --push --admin && ../../scripts/on-node.sh node_modules/.bin/wrangler ${SEPARATION_BUNDLE_VERB} -c wrangler.admin.jsonc'`,
    commands: [{ configs: ['wrangler.admin.jsonc'], extras: [], ships: true }],
  },
  {
    script: '../../scripts/on-node.sh node_modules/.bin/wrangler d1 migrations apply opensend --remote -c wrangler.dashboard.jsonc',
    commands: [
      {
        configs: ['wrangler.dashboard.jsonc'],
        extras: ['d1', 'migrations', 'apply', 'opensend', '--remote'],
        ships: false,
      },
    ],
  },
  {
    script: `bunx wrangler@4 versions upload --config=wrangler.jsonc --tag one; cf-wrangler --env production ${SEPARATION_BUNDLE_VERB}`,
    commands: [
      { configs: ['wrangler.jsonc'], extras: ['--tag', 'one'], ships: true },
      { configs: [], extras: ['--env', 'production'], ships: true },
    ],
  },
  { script: 'bun test && echo wrangler', commands: [{ configs: [], extras: [], ships: false }] },
  { script: 'react-router build', commands: [] },
]

export const withRules = (name: string, more: Partial<SeparationRuleSet>, expected: SeparationProblem[]): SeparationRulesCase => ({
  name,
  rules: { ...SEPARATION_FIXTURE_RULES, ...more },
  expected,
})

export const sharedProblem = (list: string, file: string, detail: string): SeparationProblem =>
  fixtureProblem(SEPARATION_RULE_NAMES.SHARED, list, file, detail, [])

export const SEPARATION_CASES_RULES: SeparationRulesCase[] = [
  withRules(
    'a shared file that does not exist',
    { sharedWithAdmin: [...SEPARATION_FIXTURE_RULES.sharedWithAdmin, { file: 'apps/api/src/lib/gone.ts', reason: SEPARATION_FIXTURE_REASON }] },
    [sharedProblem(SEPARATION_SHARED_LISTS.ADMIN, 'apps/api/src/lib/gone.ts', SEPARATION_MESSAGES.SHARED_MISSING)],
  ),
  withRules(
    'a shared file with no reason',
    { sharedWithAdmin: SEPARATION_FIXTURE_RULES.sharedWithAdmin.map((entry) => ({ ...entry, reason: ' ' })).slice(0, 1) },
    [
      sharedProblem(SEPARATION_SHARED_LISTS.ADMIN, SEPARATION_FIXTURE_AT.LOG, SEPARATION_MESSAGES.SHARED_NO_REASON),
      productCrossing(
        SEPARATION_ADMIN_API_WORKER,
        `${SEPARATION_FIXTURE_DASHBOARD}/auth-throttle.ts`,
        SEPARATION_PRODUCT_LABELS.CODE,
        [SEPARATION_FIXTURE_AT.ADMIN_ENTRY, 'apps/api/src/lib/admin/auth.ts', `${SEPARATION_FIXTURE_DASHBOARD}/auth-throttle.ts`],
      ),
      productCrossing(SEPARATION_ADMIN_API_WORKER, SEPARATION_FIXTURE_AT.PLATFORM, SEPARATION_PRODUCT_LABELS.CODE, [
        SEPARATION_FIXTURE_AT.ADMIN_ENTRY,
        'apps/api/src/lib/admin/auth.ts',
        SEPARATION_FIXTURE_AT.PLATFORM,
      ]),
    ],
  ),
  withRules(
    'a shared file no rule forbids',
    { sharedWithAdmin: [...SEPARATION_FIXTURE_RULES.sharedWithAdmin, { file: 'packages/sdk/index.ts', reason: SEPARATION_FIXTURE_REASON }] },
    [sharedProblem(SEPARATION_SHARED_LISTS.ADMIN, 'packages/sdk/index.ts', SEPARATION_MESSAGES.SHARED_UNRULED)],
  ),
  withRules(
    'a shared file no admin Worker reaches',
    { sharedWithAdmin: [...SEPARATION_FIXTURE_RULES.sharedWithAdmin, { file: SEPARATION_FIXTURE_AT.STORE, reason: SEPARATION_FIXTURE_REASON }] },
    [sharedProblem(SEPARATION_SHARED_LISTS.ADMIN, SEPARATION_FIXTURE_AT.STORE, SEPARATION_MESSAGES.SHARED_UNREACHED)],
  ),
  withRules(
    'an admin file listed for the product Workers that none of them reaches',
    { sharedWithProduct: [{ file: SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS, reason: SEPARATION_FIXTURE_REASON }] },
    [sharedProblem(SEPARATION_SHARED_LISTS.PRODUCT, SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS, SEPARATION_MESSAGES.SHARED_UNREACHED)],
  ),
  withRules(
    'a floor that names a file the walk never reaches',
    { floors: [{ worker: SEPARATION_API_WORKER, least: 1, files: [SEPARATION_FIXTURE_AT.ACCESS] }] },
    [floorProblem(SEPARATION_API_WORKER, SEPARATION_FIXTURE_AT.ACCESS, SEPARATION_MESSAGES.FLOOR_MISSED)],
  ),
  withRules(
    'a floor of more files than the walk reaches',
    { floors: [{ worker: SEPARATION_API_WORKER, least: 12, files: [] }] },
    [floorProblem(SEPARATION_API_WORKER, '11 of 12', SEPARATION_MESSAGES.FLOOR_FEW)],
  ),
  withRules(
    'a floor for a Worker no config names',
    { floors: [{ worker: SEPARATION_FIXTURE_STRAY_WORKER, least: 1, files: ['index.ts'] }] },
    [floorProblem(SEPARATION_FIXTURE_STRAY_WORKER, 'index.ts', SEPARATION_MESSAGES.FLOOR_UNWALKED)],
  ),
]

export const SEPARATION_GIT_INIT: string[] = ['init', '--quiet']

export const SEPARATION_GIT_DELETED: string = 'packages/gone/wrangler.jsonc'

export const SEPARATION_GIT_ADD: string[] = ['add', '--', 'packages/kept/wrangler.jsonc', SEPARATION_GIT_DELETED]

export const SEPARATION_GIT_VARIABLE: string = 'GIT_DIR'

export const SEPARATION_CASE_GIT: SeparationFixtureCase = {
  name: 'a repository with wrangler configs in every kind of place',
  files: [
    { path: '.gitignore', text: 'dist/' },
    { path: 'packages/kept/wrangler.jsonc', text: fixtureConfig('kept', 'index.ts') },
    { path: SEPARATION_GIT_DELETED, text: fixtureConfig('gone', 'index.ts') },
    { path: 'apps/wrangler.json', text: fixtureConfig('loose', 'index.ts') },
    { path: 'wrangler.toml', text: 'name = "root"' },
    { path: 'dist/worker/wrangler.json', text: fixtureConfig('built', 'index.js') },
    { path: '.cache/wrangler.jsonc', text: fixtureConfig('hidden', 'index.ts') },
    { path: 'apps/api/node_modules/some/wrangler.jsonc', text: fixtureConfig('installed', 'index.js') },
    { path: 'apps/api/wrangler-notes.md', text: 'notes' },
  ],
  removed: [],
  links: [],
  expected: [],
}

export const SEPARATION_GIT_FOUND: string[] = [
  '.cache/wrangler.jsonc',
  'apps/admin/wrangler.jsonc',
  'apps/api/wrangler.admin.jsonc',
  'apps/api/wrangler.dashboard.jsonc',
  'apps/dashboard/wrangler.jsonc',
  'apps/web/wrangler.jsonc',
  'apps/wrangler.json',
  'packages/kept/wrangler.jsonc',
  'wrangler.toml',
]

export const SEPARATION_WALK_FOUND: string[] = [
  'apps/admin/wrangler.jsonc',
  'apps/api/wrangler.admin.jsonc',
  'apps/api/wrangler.dashboard.jsonc',
  'apps/dashboard/wrangler.jsonc',
  'apps/web/wrangler.jsonc',
  'apps/wrangler.json',
  'dist/worker/wrangler.json',
  'packages/gone/wrangler.jsonc',
  'packages/kept/wrangler.jsonc',
  'wrangler.toml',
]

export const SEPARATION_PINNED: SeparationPinned = {
  expected: [
    `${PRODUCT_SLUG}-api`,
    `${PRODUCT_SLUG}-api-admin`,
    `${PRODUCT_SLUG}-web`,
    `${PRODUCT_SLUG}-dashboard`,
    `${PRODUCT_SLUG}-admin`,
  ],
  admin: [`${PRODUCT_SLUG}-api-admin`, `${PRODUCT_SLUG}-admin`],
  sharedWithProduct: [],
  sharedWithAdmin: [
    'apps/api/src/lib/log.ts',
    'apps/api/src/lib/input-problems.ts',
    'apps/api/src/lib/dashboard/system-mail.ts',
    'apps/api/src/lib/dashboard/design-render.ts',
    'apps/api/src/lib/dashboard/design-fonts.ts',
    'apps/api/src/lib/dashboard/design-kit.ts',
    'apps/api/src/lib/dashboard/design-markdown.ts',
    'apps/api/src/lib/dashboard/design-rules.ts',
    'apps/api/src/lib/dashboard/slots.ts',
    'apps/api/src/lib/dashboard/mail-body.ts',
    'apps/api/src/lib/dashboard/files.ts',
    'apps/api/src/lib/dashboard/platform.ts',
    'apps/api/src/lib/dashboard/platform-mail.ts',
    'apps/api/src/lib/dashboard/system-mail-keep.ts',
    'apps/api/src/lib/dashboard/sender.ts',
    'apps/api/src/lib/client-network.ts',
    'apps/api/src/lib/dashboard/errors.ts',
    'apps/api/src/lib/dashboard/seal.ts',
    'apps/api/src/lib/dashboard/store-memory.ts',
    'apps/api/src/lib/dashboard/row-text.ts',
    'apps/api/src/lib/dashboard/stripe-read.ts',
  ],
  gitList: ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  bundleArgs: [
    'deploy',
    '--config',
    '{config}',
    '--dry-run',
    '--outdir',
    '{folder}',
    '--metafile',
    '{folder}/meta.json',
  ],
}

export const bundleUnreached = (file: string, chain: string[]): SeparationProblem =>
  fixtureProblem(
    SEPARATION_RULE_NAMES.BUNDLE,
    SEPARATION_API_WORKER,
    file,
    SEPARATION_MESSAGES.BUNDLE_UNREACHED,
    chain,
  )

export const SEPARATION_BUNDLE_PLANTED: string[] = [
  "import { ADMIN_ACCESS_AUDIENCE } from '../../constants/admin-access'",
  'export const quiet: string = ADMIN_ACCESS_AUDIENCE',
]

export const SEPARATION_BUNDLE_PLANTED_DEEPER: string[] = [
  "import { ADMIN_ACCESS_AUDIENCE } from '../../../constants/admin-access'",
  'export const quiet: string = ADMIN_ACCESS_AUDIENCE',
]

export const SEPARATION_BUNDLE_USES_QUIET: string = 'export const extra: unknown = quiet'

export const bundleCase = (
  name: string,
  files: SeparationFixtureFile[],
  hidden: string,
  through: string[] = [],
): SeparationFixtureCase => ({
  name,
  files,
  removed: [],
  links: [],
  expected: [
    bundleUnreached(SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS, [hidden, SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS]),
    bundleUnreached(hidden, [...SEPARATION_FIXTURE_EXTRA_CHAIN, ...through, hidden]),
  ],
})

export const SEPARATION_CASES_BUNDLE: SeparationFixtureCase[] = [
  bundleCase(
    'a file with an ending the bundler does not try, beside a folder of the same name',
    [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from './loader'", SEPARATION_BUNDLE_USES_QUIET]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/loader.mts`, ["export const quiet: string = 'calm'"]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/loader/index.ts`, SEPARATION_BUNDLE_PLANTED_DEEPER),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/loader/index.ts`,
  ),
  bundleCase(
    'a folder whose own package.json names another main than its index',
    [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from './boxed'", SEPARATION_BUNDLE_USES_QUIET]),
      { path: `${SEPARATION_FIXTURE_DASHBOARD}/boxed/package.json`, text: '{ "main": "./real.ts" }' },
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/boxed/index.ts`, ["export const quiet: string = 'calm'"]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/boxed/real.ts`, SEPARATION_BUNDLE_PLANTED_DEEPER),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/boxed/real.ts`,
  ),
  bundleCase(
    'a browser map in package.json that swaps one file for another',
    [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from './calm'", SEPARATION_BUNDLE_USES_QUIET]),
      {
        path: SEPARATION_FIXTURE_AT.API_MANIFEST,
        text: fixtureManifest('@repo/api', {
          imports: SEPARATION_FIXTURE_API_IMPORTS,
          exports: SEPARATION_FIXTURE_API_EXPORTS,
          scripts: SEPARATION_FIXTURE_API_SCRIPTS,
          browser: { './src/lib/dashboard/calm.ts': './src/lib/dashboard/loud.ts' },
        }),
      },
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/calm.ts`, ["export const quiet: string = 'calm'"]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/loud.ts`, SEPARATION_BUNDLE_PLANTED),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/loud.ts`,
  ),
  bundleCase(
    'a define of the wrangler config that turns a name into require',
    [
      {
        path: SEPARATION_FIXTURE_AT.API_CONFIG,
        text: fixtureConfig(SEPARATION_API_WORKER, 'src/workers/dashboard.ts', { define: { LOAD: 'require' } }),
      },
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
        'declare const LOAD: (name: string) => unknown',
        "export const extra: unknown = LOAD('./hidden')",
      ]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/hidden.ts`, SEPARATION_BUNDLE_PLANTED),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/hidden.ts`,
  ),
  bundleCase(
    'a jsconfig.json nearer than the tsconfig, whose paths give a package name to a file',
    [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from './sub/view'", SEPARATION_BUNDLE_USES_QUIET]),
      {
        path: `${SEPARATION_FIXTURE_DASHBOARD}/sub/jsconfig.json`,
        text: JSON.stringify({ compilerOptions: { paths: { neutral: ['./real.ts'] } } }),
      },
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/sub/view.ts`, ["export { quiet } from 'neutral'"]),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/sub/real.ts`, SEPARATION_BUNDLE_PLANTED_DEEPER),
      { path: 'apps/api/node_modules/neutral/package.json', text: fixtureManifest('neutral', {}) },
      fixtureFile('apps/api/node_modules/neutral/index.js', ["export const quiet = 'calm'"]),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/sub/real.ts`,
    [`${SEPARATION_FIXTURE_DASHBOARD}/sub/view.ts`],
  ),
  bundleCase(
    'a tsconfig whose jsxImportSource makes every JSX file import a file nobody names',
    [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from './sub/view'", SEPARATION_BUNDLE_USES_QUIET]),
      {
        path: `${SEPARATION_FIXTURE_DASHBOARD}/sub/tsconfig.json`,
        text: JSON.stringify({
          compilerOptions: {
            jsx: 'react-jsx',
            jsxImportSource: 'neutral',
            paths: { 'neutral/jsx-runtime': ['./runtime.ts'] },
          },
        }),
      },
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/sub/view.tsx`, ['export const quiet: unknown = <div />']),
      fixtureFile(`${SEPARATION_FIXTURE_DASHBOARD}/sub/runtime.ts`, [
        "import { ADMIN_ACCESS_AUDIENCE } from '../../../constants/admin-access'",
        'export const jsx = (): string => ADMIN_ACCESS_AUDIENCE',
        'export const jsxs = jsx',
        'export const Fragment: string = ADMIN_ACCESS_AUDIENCE',
      ]),
    ],
    `${SEPARATION_FIXTURE_DASHBOARD}/sub/runtime.ts`,
    [`${SEPARATION_FIXTURE_DASHBOARD}/sub/view.tsx`],
  ),
  {
    name: 'a package in node_modules whose file reaches back into the repository',
    files: [
      fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { quiet } from 'reaching'", SEPARATION_BUNDLE_USES_QUIET]),
      { path: 'apps/api/node_modules/reaching/package.json', text: fixtureManifest('reaching', {}) },
      fixtureFile('apps/api/node_modules/reaching/index.js', [
        "export { ADMIN_ACCESS_AUDIENCE as quiet } from '../../src/constants/admin-access.ts'",
      ]),
    ],
    removed: [],
    links: [],
    expected: [
      bundleUnreached(SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS, [
        'apps/api/node_modules/reaching/index.js',
        SEPARATION_FIXTURE_AT.ADMIN_CONSTANTS,
      ]),
    ],
  },
]

export const SEPARATION_CASE_UNBUILT: SeparationFixtureCase = {
  name: 'a Worker that does not build, because it imports a package that holds no file',
  files: [
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { hollow } from 'hollow'", 'export const extra: unknown = hollow']),
    { path: 'apps/api/node_modules/hollow/package.json', text: fixtureManifest('hollow', {}) },
  ],
  removed: [],
  links: [],
  expected: [],
}

export const SEPARATION_BUNDLE_UNIT_CASE: SeparationFixtureCase = {
  name: 'a repository with a file no import leads to, and one outside it',
  files: [
    fixtureFile('apps/api/src/workers/unseen.ts', ['export const unseen: number = 1']),
    fixtureFile('../outside/out.ts', ['export const out: number = 1']),
    { path: 'node_modules/hono/index.js', text: 'export const Hono = 1' },
  ],
  removed: [],
  links: [],
  expected: [
    bundleUnreached('apps/api/src/workers/unseen.ts', [
      SEPARATION_FIXTURE_AT.API_ENTRY,
      'apps/api/src/workers/unseen.ts',
    ]),
  ],
}

export const SEPARATION_BUNDLE_UNIT_METAFILE: SeparationMetafile = {
  inputs: {
    'src/workers/dashboard.ts': { imports: [{ path: 'src/lib/log.ts' }, { path: 'src/workers/unseen.ts' }] },
    'src/lib/log.ts': { imports: [] },
    'src/workers/unseen.ts': {},
    'src/workers/gone.ts': {},
    '../../node_modules/hono/index.js': {},
    '../../../outside/out.ts': {},
  },
}

export const SEPARATION_BUNDLE_UNIT_HELD: string[] = [
  'apps/api/src/lib/log.ts',
  'apps/api/src/workers/dashboard.ts',
  'apps/api/src/workers/unseen.ts',
]

export const SEPARATION_BUNDLE_UNIT_ADRIFT: SeparationMetafile = {
  inputs: {
    'api/src/workers/dashboard.ts': { imports: [{ path: 'api/src/workers/unseen.ts' }] },
    'api/src/workers/unseen.ts': {},
    'src/workers/unseen.ts': {},
  },
}

export const SEPARATION_BUNDLE_UNIT_OUTPUT: string =
  'a first line\n\n  \u001b[31m[ERROR]\u001b[0m Could not resolve "hollow"  \na last line'

export const SEPARATION_BUNDLE_UNIT_UNBUILT: SeparationBuild[] = [
  { code: 1, output: SEPARATION_BUNDLE_UNIT_OUTPUT, metafile: SEPARATION_BUNDLE_UNIT_METAFILE, startup: null },
  { code: null, output: SEPARATION_BUNDLE_UNIT_OUTPUT, metafile: SEPARATION_BUNDLE_UNIT_METAFILE, startup: null },
  { code: 0, output: SEPARATION_BUNDLE_UNIT_OUTPUT, metafile: null, startup: null },
]

export const SEPARATION_BUNDLE_UNIT_UNBUILT_DETAIL: string = `${SEPARATION_MESSAGES.BUNDLE_UNBUILT}: [ERROR] Could not resolve "hollow"`

export const SEPARATION_BUNDLE_UNIT_LINES: string = 'one\ntwo\nthree\nfour\nfive'

export const SEPARATION_BUNDLE_UNIT_TAIL: string = 'two | three | four | five'

export const SEPARATION_BUNDLE_METAFILES: string[] = ['', '{ "inputs": ', '{ "outputs": {} }', '{ "inputs": 1 }', '[]', 'null']

export const SEPARATION_BUNDLE_SAMPLE_FOLDER: string = 'out'

export const SEPARATION_BUNDLE_SAMPLE_ARGS: string[] = [
  'dep' + 'loy',
  '--config',
  'wrangler.dashboard.jsonc',
  '--dry-run',
  '--outdir',
  'out',
  '--metafile',
  'out/meta.json',
]

export const SEPARATION_BUNDLE_SAMPLE_ASSETS: string[] = ['--assets', 'out/assets']

export const SEPARATION_BUNDLE_SAMPLE_ENV: Record<string, string> = {
  HOME: 'home',
  CLOUDFLARE_API_TOKEN: 'a-real-token',
  CLOUDFLARE_API_KEY: 'a-real-key',
  CLOUDFLARE_EMAIL: 'someone@example.com',
  CLOUDFLARE_ACCOUNT_ID: 'a-real-account',
  CLOUDFLARE_ADMIN_TOKEN: 'another-real-token',
  CLOUDFLARE_ENV: 'production',
  CF_API_TOKEN: 'a-legacy-token',
  CF_API_KEY: 'a-legacy-key',
  CF_EMAIL: 'someone@example.com',
  CF_ACCOUNT_ID: 'a-legacy-account',
}

export const SEPARATION_BUNDLE_SCRUBBED_ENV: Record<string, string> = {
  HOME: 'home',
  CLOUDFLARE_API_TOKEN: 'separation-check-never-uploads',
  WRANGLER_SEND_METRICS: 'false',
  WRANGLER_HIDE_BANNER: 'true',
  NO_COLOR: '1',
}

export const SEPARATION_BUNDLE_TIMEOUT_MS: number = 120_000

export const SEPARATION_TEST_ENTRY: string = 'index.ts'

export const SEPARATION_TEST_ROOT_FLAG: string = '--root'

export const SEPARATION_TEST_STATIC_FLAG: string = '--static'

export const SEPARATION_TEST_UNKNOWN_FLAG: string = '--everything'

export const SEPARATION_TEST_MANIFEST: string = 'package.json'

export const SEPARATION_TEST_SCRIPT_NAME: string = 'separation:check'

export const SEPARATION_TEST_SCRIPT: string = 'bun scripts/worker-separation/index.ts'

export const SEPARATION_TEST_STATIC_SUMMARY: string = 'static only, the bundles were not compared'

export const SEPARATION_TEST_PASSED: RegExp = new RegExp(
  `^separation: 5 Workers walked, 5 bundles compared, 5 Workers started: ${SEPARATION_MESSAGES.PASSED}$`,
)

export const SEPARATION_TEST_WORKER_LINE: RegExp =
  /^separation: [a-z-]+ \(apps\/[a-z]+\/wrangler[a-z.]*\.jsonc\): \d+ files walked, bundle compared \(\d+ files of the repository in it\), started in \d+\.\d s$/

export const SEPARATION_TEST_SAMPLE_PROBLEM: SeparationProblem = adminCrossing(
  SEPARATION_API_WORKER,
  SEPARATION_FIXTURE_AT.ACCESS,
  SEPARATION_ADMIN_LABELS.CODE,
  [...SEPARATION_FIXTURE_EXTRA_CHAIN, SEPARATION_FIXTURE_AT.ACCESS],
)

export const SEPARATION_TEST_SAMPLE_LINE: string = `separation [admin-only] ${SEPARATION_API_WORKER}: apps/api/src/lib/admin/access.ts: a product Worker would hold code of the admin, which Cloudflare Access protects only on the admin addresses (the code of the admin API (its Cloudflare Access check, its sign-in, its mail), apps/api/src/lib/admin/), reached through apps/api/src/workers/dashboard.ts -> apps/api/src/lib/dashboard/extra.ts -> apps/api/src/lib/admin/access.ts`

export const SEPARATION_PANEL_MISSING: SeparationProblem[] = [
  configProblem(SEPARATION_ADMIN_PANEL_WORKER, SEPARATION_EXPECTED_LIST, SEPARATION_MESSAGES.EXPECTED_MISSING),
  floorProblem(SEPARATION_ADMIN_PANEL_WORKER, 'apps/admin/worker.ts', SEPARATION_MESSAGES.FLOOR_UNWALKED),
]

export const SEPARATION_PANEL_CONFIG: string[] = ['apps', 'admin', 'wrangler.jsonc']

export const SEPARATION_STARTUP_THROWING_PACKAGE: SeparationFixtureCase = {
  name: 'a Worker whose package builds a schema at its top level from a class that is not there',
  files: [
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, ["import { schema } from 'thrower'", 'export const extra: unknown = schema']),
    { path: 'apps/api/node_modules/thrower/package.json', text: fixtureManifest('thrower', {}) },
    fixtureFile('apps/api/node_modules/thrower/index.js', [
      'const literal = (value) => new globalThis.ZodMiniLiteral(value)',
      "export const schema = literal('citation')",
    ]),
  ],
  removed: [],
  links: [],
  expected: [],
}

export const SEPARATION_STARTUP_THROWING_FILE: SeparationFixtureCase = {
  name: 'a Worker whose own file throws at its top level',
  files: [
    fixtureFile(SEPARATION_FIXTURE_AT.EXTRA, [
      'const read = (): number => {',
      "  throw new RangeError('the extra was read before it was made')",
      '}',
      'export const extra: number = read()',
    ]),
  ],
  removed: [],
  links: [],
  expected: [],
}

export const SEPARATION_STARTUP_PACKAGE_DETAIL: string = `${SEPARATION_MESSAGES.STARTUP_THROWS}: Uncaught TypeError: globalThis.ZodMiniLiteral is not a constructor, at thrower/index.js:1:28`

export const SEPARATION_STARTUP_FILE_DETAIL: string = `${SEPARATION_MESSAGES.STARTUP_THROWS}: Uncaught RangeError: the extra was read before it was made, at apps/api/src/lib/dashboard/extra.ts:2:9`

export const SEPARATION_STARTUP_PROBLEM_LINE: string = `separation [${SEPARATION_RULE_NAMES.STARTUP}] ${SEPARATION_API_WORKER}: ${SEPARATION_FIXTURE_AT.API_CONFIG}: ${SEPARATION_MESSAGES.STARTUP_THROWS}: `

export const SEPARATION_START_SAMPLE_MODULE: string = 'worker.js'

export const SEPARATION_START_SAMPLE_STARTS: string = "export default { fetch: () => new Response('ok') }"

export const SEPARATION_START_SAMPLE_SPINS: string = 'while (globalThis) {}\nexport default {}'

export const SEPARATION_START_SAMPLE_TIMEOUT_MS: number = 1500

export const SEPARATION_START_SAMPLE_LATE: string = `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: ${SEPARATION_MESSAGES.STARTUP_TIMEOUT} 1.5 s`

export const SEPARATION_START_SAMPLE_NO_MINIFLARE: string = `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: Cannot find module '${SEPARATION_MINIFLARE}'`

export const SEPARATION_START_SAMPLE_NO_MODULE: string = `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: ${SEPARATION_MESSAGES.STARTUP_NO_MODULE}`

export const SEPARATION_SOURCE_MAP_ZOD: string = '../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/mini/schemas.js'

export const SEPARATION_SOURCE_MAP_FIRST: string = '../src/first.ts'

export const SEPARATION_SOURCE_MAP_SAMPLE: SeparationSourceMap = {
  sources: [SEPARATION_SOURCE_MAP_FIRST, SEPARATION_SOURCE_MAP_ZOD],
  sourceRoot: '',
  mappings: 'AAAA,IAAI,E;ACCA,KAgBA;AADA',
}

export const SEPARATION_SOURCE_MAP_BROKEN: SeparationSourceMap = { ...SEPARATION_SOURCE_MAP_SAMPLE, mappings: 'AA!A' }

export const SEPARATION_SOURCE_MAP_LOOKUPS: SeparationSourceMapLookup[] = [
  { line: 1, column: 1, position: { source: SEPARATION_SOURCE_MAP_FIRST, line: 1, column: 1 } },
  { line: 1, column: 5, position: { source: SEPARATION_SOURCE_MAP_FIRST, line: 1, column: 5 } },
  { line: 1, column: 6, position: { source: SEPARATION_SOURCE_MAP_FIRST, line: 1, column: 5 } },
  { line: 1, column: 7, position: null },
  { line: 2, column: 3, position: { source: SEPARATION_SOURCE_MAP_ZOD, line: 2, column: 5 } },
  { line: 2, column: 9, position: { source: SEPARATION_SOURCE_MAP_ZOD, line: 18, column: 5 } },
  { line: 3, column: 1, position: { source: SEPARATION_SOURCE_MAP_ZOD, line: 17, column: 5 } },
  { line: 4, column: 1, position: null },
]

export const SEPARATION_SOURCE_PLACE_OUT: string = 'out'

export const SEPARATION_SOURCE_PLACE_MAP: string = 'dashboard.js.map'

export const SEPARATION_SOURCE_PLACE_ROOT: string = 'repo'

export const SEPARATION_SOURCE_PLACES: SeparationSourcePlace[] = [
  {
    source: '../repo/node_modules/.bun/zod@4.6.7/node_modules/zod/v4/mini/schemas.js',
    place: 'zod/v4/mini/schemas.js',
  },
  { source: '../repo/node_modules/ai/src/types/citation.ts', place: 'ai/src/types/citation.ts' },
  { source: '../repo/apps/api/src/workers/dashboard.ts', place: 'apps/api/src/workers/dashboard.ts' },
  { source: '../elsewhere/worker.ts', place: null },
]

export const SEPARATION_STARTUP_RUNTIME_FAILURE: string = 'The Workers runtime failed to start.'

export const SEPARATION_STARTUP_SAMPLES: SeparationStartupSample[] = [
  {
    name: 'a Worker that started',
    result: { started: true, failure: '', ms: 412, logs: [] },
    detail: '',
  },
  {
    name: 'an error the runtime logged, whose frame has no source map beside it',
    result: {
      started: false,
      failure: SEPARATION_STARTUP_RUNTIME_FAILURE,
      ms: 30,
      logs: [
        {
          level: SEPARATION_START_ERROR_LEVEL,
          message: `service core:user:${SEPARATION_API_WORKER}: Uncaught TypeError: ZodMiniLiteral is not a constructor\n  at dashboard.js:2:15 in literal`,
        },
      ],
    },
    detail: `${SEPARATION_MESSAGES.STARTUP_THROWS}: Uncaught TypeError: ZodMiniLiteral is not a constructor`,
  },
  {
    name: 'an error that only the failure carries, as a line the runtime wrote',
    result: {
      started: false,
      failure: [
        SEPARATION_STARTUP_RUNTIME_FAILURE,
        'Runtime stderr:',
        JSON.stringify({
          level: SEPARATION_START_ERROR_LEVEL,
          message: `service core:user:${SEPARATION_API_WORKER}: Uncaught ReferenceError: Missing is not defined\n  at dashboard.js:1:19`,
        }),
      ].join(SEPARATION_LINE_BREAK),
      ms: 30,
      logs: [],
    },
    detail: `${SEPARATION_MESSAGES.STARTUP_THROWS}: Uncaught ReferenceError: Missing is not defined`,
  },
  {
    name: 'a runtime that refused the Worker before it ran any of it',
    result: {
      started: false,
      failure: SEPARATION_STARTUP_RUNTIME_FAILURE,
      ms: 30,
      logs: [
        {
          level: SEPARATION_START_ERROR_LEVEL,
          message: `service core:user:${SEPARATION_API_WORKER}: This Worker requires a newer compatibility date than this runtime supports`,
        },
      ],
    },
    detail: `${SEPARATION_MESSAGES.STARTUP_UNSTARTED}: This Worker requires a newer compatibility date than this runtime supports`,
  },
  {
    name: 'a runtime that never ran, with no log at all',
    result: {
      started: false,
      failure: `Cannot find module '${SEPARATION_MINIFLARE}'\nRequire stack:\n- start-worker.mjs`,
      ms: 0,
      logs: [],
    },
    detail: SEPARATION_START_SAMPLE_NO_MINIFLARE,
  },
  {
    name: 'a warning, which is not an error',
    result: {
      started: false,
      failure: `${SEPARATION_MESSAGES.STARTUP_TIMEOUT} 1.5 s`,
      ms: 0,
      logs: [{ level: 'warn', message: `service core:user:${SEPARATION_API_WORKER}: a warning` }],
    },
    detail: SEPARATION_START_SAMPLE_LATE,
  },
]

export const SEPARATION_START_RESULT_SAMPLE: SeparationStartResult = {
  started: false,
  failure: SEPARATION_STARTUP_RUNTIME_FAILURE,
  ms: 7,
  logs: [{ level: SEPARATION_START_ERROR_LEVEL, message: 'kept' }],
}

export const SEPARATION_START_RESULT_TEXT: string = [
  'a line the runtime printed first',
  JSON.stringify({ ...SEPARATION_START_RESULT_SAMPLE, logs: [...SEPARATION_START_RESULT_SAMPLE.logs, { level: 3 }] }),
].join(SEPARATION_LINE_BREAK)

export const SEPARATION_START_RESULT_UNREAD: string[] = ['', '{ "started": "yes" }', 'not json', '[]']
