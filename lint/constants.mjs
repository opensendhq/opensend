export const APP_ROOTS = [
  '/apps/web/',
  '/packages/app/',
  '/packages/ui/',
  '/packages/client/',
  '/packages/messages/',
  '/packages/opensend/',
  '/packages/cli/',
  '/apps/api/src/',
  '/apps/api/scripts/',
  '/apps/server/src/',
  '/apps/server/test/',
  '/apps/admin/',
  '/apps/design-system/',
]
export const TREE_DIRS = ['types/', 'constants/']
export const APP_TREE_HINT = {
  types: 'types/interfaces/<domain>.ts or types/types/<domain>.ts',
  constants: 'constants/<domain>.ts',
}
export const LIBRARY_ROOTS = [
  {
    marker: '/packages/sdk/',
    treeDirs: ['ts/', 'data/'],
    exempt: ['package/', 'prebuild/'],
    pascal: true,
    types: 'ts/<domain>/<Type>.ts (one type per file, in its barrel)',
    constants: 'data/constants/<Domain>.ts',
  },
  {
    marker: '/lint/',
    treeFiles: ['constants.mjs'],
    types: 'lint/constants.mjs',
    constants: 'lint/constants.mjs',
  },
  {
    marker: '/scripts/',
    treeFiles: ['constants.ts', 'types.ts', 'constants.mjs'],
    types: 'the types.ts of its folder',
    constants: 'the constants.ts of its folder',
  },
]
export const EXEMPT_PREFIXES = [
  'node_modules/',
  'paraglide/',
  '.react-router/',
  'build/',
  'public/',
  'dist/',
]
export const EXEMPT_FILES = new Set([
  'vite.config.ts',
  'react-router.config.ts',
])
export const LIBRARY_CONFIG_FILE = /(?:^|\/)(?:rollup|vite|eslint|tsup)\.config\.(?:ts|js|mjs|cjs)$/
export const ROUTE_MODULE_EXPORTS = new Set([
  'handle',
  'links',
  'meta',
  'headers',
  'config',
  'shouldRevalidate',
  'unstable_settings',
])
export const KEY_SELECTORS = new Set(['Omit', 'Pick'])
export const MUTATING_METHODS = new Set([
  'push',
  'pop',
  'shift',
  'unshift',
  'splice',
  'sort',
  'reverse',
  'fill',
  'copyWithin',
  'set',
  'add',
  'delete',
  'clear',
])
export const CONSTANT_CONSTRUCTORS = new Set(['Set', 'Map', 'RegExp'])
export const TABLE_CONSTRUCTORS = new Set(['Set', 'Map'])
export const UPPER_SNAKE = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/
export const PASCAL_CASE = /^[A-Z][a-z0-9]/
export const LOWER_INITIAL = /^[a-z]/
export const STATEFUL_REGEX_FLAGS = /[gy]/
export const FUNCTION_SCOPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
  'ClassBody',
  'MethodDefinition',
])
export const FUNCTION_VALUES = new Set(['ArrowFunctionExpression', 'FunctionExpression'])
export const TYPED_INITIALIZERS = new Set(['TSAsExpression', 'TSSatisfiesExpression'])
export const TOP_LEVEL_HOLDERS = new Set(['Program', 'ExportNamedDeclaration'])
export const CONST_ASSERTION = 'const'
export const TYPED_SOURCE = /\.(ts|tsx|mts|cts)$/
export const TYPE_WRAPPERS = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'ParenthesizedExpression',
])
export const OUTER_TYPE_CONTAINERS = new Set([
  'TSTypeLiteral',
  'TSMappedType',
  'TSInterfaceBody',
  'TSTypeAliasDeclaration',
  'TSInterfaceDeclaration',
])
export const TRIVIAL_LITERALS = new Set([true, false, 0, 1, -1, ''])
export const INITIAL_STATE_HOOKS = new Set(['useState', 'useRef'])
export const REDUCER_HOOKS = new Set(['useReducer'])
export const REACT_NAMESPACE = 'React'
export const OBJECT_ITERATORS = new Set(['keys', 'values', 'entries'])
export const TABLE_HOMES = new Set([
  'VariableDeclarator',
  'AssignmentPattern',
  'PropertyDefinition',
  'ExportDefaultDeclaration',
  'JSXExpressionContainer',
])
export const ALIAS_TREES = [
  { marker: '/apps/web/', prefix: '@/', from: '' },
  { marker: '/apps/admin/', prefix: '@/', from: '' },
  { marker: '/apps/design-system/', prefix: '@/', from: '' },
  { marker: '/packages/app/', prefix: '@/', from: '' },
  { marker: '/apps/api/', prefix: '#api/', from: 'src/' },
  { marker: '/apps/server/', prefix: '#server/', from: 'src/' },
  { marker: '/packages/ui/', prefix: '#ui/', from: '', strict: true },
  { marker: '/packages/client/', prefix: '#client/', from: '', strict: true },
  { marker: '/packages/messages/', prefix: '#messages/', from: '', strict: true },
  { marker: '/packages/opensend/', prefix: '#opensend/', from: '', strict: true },
  { marker: '/packages/cli/', prefix: '#cli/', from: '', strict: true },
  { marker: '/packages/sdk/', prefix: '@/', from: '' },
  { marker: '/scripts/', prefix: '@/', from: '' },
]
export const LOADER_FILES = new Set([
  'apps/web/app/routes.ts',
  'apps/web/react-router.config.ts',
  'apps/web/vite.config.ts',
  'apps/admin/app/routes.ts',
  'apps/admin/react-router.config.ts',
  'apps/admin/vite.config.ts',
  'apps/design-system/app/routes.ts',
  'apps/design-system/react-router.config.ts',
  'apps/design-system/vite.config.ts',
  'packages/app/app/route-groups.ts',
  'packages/app/constants/app-routes.ts',
])
export const ALIAS_EXEMPT_DIRS = [
  '/node_modules/',
  '/paraglide/',
  '/.react-router/',
  '/build/',
  '/public/',
  '/packages/sdk/package/',
  '/db/migrations/',
  '/drizzle/',
  '/apps/api/test/docs/moves/',
  '/apps/api/test/docs/stacks/',
]
export const ESCAPES_ALIAS = /^@\/\.\.\//
export const WEB_ALIAS = '@/'
export const WEB_ROOT = '/packages/app/'
export const PRODUCT_APP_ROOTS = ['/apps/web/', '/apps/admin/', '/apps/design-system/']
export const PRODUCT_PACKAGE = 'packages/app/'
export const SHARED_PACKAGES = [
  'packages/ui/',
  'packages/client/',
  'packages/messages/',
]
export const SHARED_CODE_DIRS = ['components/', 'hooks/', 'lib/', 'providers/', 'config/', 'utils/']
export const IMPORT_SUFFIXES = ['', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx']
export const IMPORT_QUERY = '?'
export const WEB_UI_COMPONENTS_DIR = 'components/ui/'
export const PACKAGE_COMPONENTS_DIR = 'components/'
export const RELATIVE_PREFIXES = ['./', '../']
export const SQL_EXTENSION = '.sql'
export const KEBAB_FILE =
  /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/
export const FRAMEWORK_ROUTE_DIRS = [
  '/apps/web/app/',
  '/apps/admin/app/',
  '/apps/design-system/app/',
  '/packages/app/app/',
]
export const NAMED_EXPORT_ROOTS = [
  '/apps/web/',
  '/apps/admin/',
  '/apps/design-system/',
  '/packages/app/',
  '/packages/ui/',
  '/packages/client/',
  '/packages/messages/',
  '/packages/opensend/',
  '/packages/cli/',
  '/apps/api/src/',
  '/apps/server/src/',
  '/apps/server/test/',
]
export const PATH_SCOPE_ROOTS = [
  '/apps/web/',
  '/apps/admin/',
  '/apps/design-system/',
  '/packages/app/',
  '/packages/ui/',
  '/packages/client/',
  '/packages/messages/',
  '/packages/opensend/',
  '/packages/cli/',
  '/apps/api/src/',
  '/apps/api/scripts/',
  '/apps/server/src/',
  '/apps/server/test/',
  '/packages/sdk/',
  '/scripts/',
]
export const PATH_LITERAL = /^\/[A-Za-z0-9_:.~@$[({-]/
export const URL_PATTERN_GROUP = /^\/:[A-Za-z0-9_]+\(/
export const FILE_PATH_REGISTRIES = new Set([
  'SYSTEM_PATHS',
  'LOCAL_PATHS',
  'CDN_PATHS',
  'EXPORT_PATHS',
  'ARCHIVE_PATHS',
])
export const PREFIX_SUFFIX = /^(?:\$\{\})*(?:\/\*?)?$/
export const PATH_SCOPE_EXEMPT_FILES = new Set(['rollup.config.js'])
export const PATH_REGISTRY_FILE = /\/(?:[a-z0-9]+-)*paths\.ts$|\/(?:[A-Z][A-Za-z0-9]*)?Paths\.ts$/
export const PATH_REGISTRY_OBJECT = /^[A-Z][A-Z0-9_]*_PATHS$/
export const MODULE_SPECIFIER_PARENTS = new Set([
  'ImportDeclaration',
  'ExportNamedDeclaration',
  'ExportAllDeclaration',
  'ImportExpression',
  'TSImportType',
  'TSExternalModuleReference',
  'TSModuleDeclaration',
])
export const REGEX_CONSTRUCTOR = 'RegExp'
export const REQUIRE_CALLEE = 'require'
export const PATH_SEGMENT_BREAK = /[\s?#"'<>`]/
export const PATH_JOINER = '${}'
export const SLASH = '/'
export const BACKSLASH = '\\'
export const EXTENSION_SUFFIX = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/
export const DECLARATION_FILE = '.d.ts'
export const GENERATED_MARKER = '.generated.'
export const NODE_MODULES_SEGMENT = '/node_modules/'
export const SCOPE_KINDS = {
  CODE: 'code',
  TREE: 'tree',
  EXEMPT: 'exempt',
  OUTSIDE: 'outside',
}
export const EXEMPT_SCOPE = { kind: SCOPE_KINDS.EXEMPT }
export const OUTSIDE_SCOPE = { kind: SCOPE_KINDS.OUTSIDE }
export const APP_TREE_SCOPE = { kind: SCOPE_KINDS.TREE, hint: APP_TREE_HINT, pascal: false }
export const APP_CODE_SCOPE = { kind: SCOPE_KINDS.CODE, hint: APP_TREE_HINT, pascal: false }
export const APP_CLASSES = {
  APP: 'app',
  TREE: 'tree',
  EXEMPT: 'exempt',
  OUTSIDE: 'outside',
}
export const APP_CONFIG_SOURCE = new URL('../apps/api/src/constants/app-config.ts', import.meta.url)
export const APP_CONFIG_FILE = '/apps/api/src/constants/app-config.ts'
export const APP_CONFIG_NAME_FIELD = /\bNAME: '([^']+)'/
export const APP_CONFIG_DOMAIN_FIELD = /\bDOMAIN: '([^']+)'/
export const APP_CONFIG_MAIL_DOMAIN_FIELD = /\bMAIL_DOMAIN: '([^']+)'/
export const APP_CONFIG_SDK_NAME_FIELD = /\bSDK_NAME: '([^']+)'/
export const REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g
export const DOMAIN_END = '(?![a-z0-9-])'
export const BRAND_SCOPE_ROOTS = [...PATH_SCOPE_ROOTS, '/apps/api/test/']
export const OUTSIDE_FILE_SERVICES =
  /\b(?:fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com\/ajax\/libs\/webfont|(?:use|p)\.typekit\.net|fonts\.adobe\.com|fonts\.bunny\.net|(?:api|cdn)\.fontshare\.com|rsms\.me|fonts\.cdnfonts\.com|fast\.fonts\.net|cloud\.typography\.com|(?:use|kit|ka-f)\.fontawesome\.com|fonts\.coollabs\.io|[a-z0-9-]+\.googleusercontent\.com|avatars\.githubusercontent\.com|(?:[a-z0-9-]+\.)?gravatar\.com|unavatar\.io|ui-avatars\.com|api\.dicebear\.com|source\.boringavatars\.com|robohash\.org|logo\.clearbit\.com|img\.logo\.dev|(?:www\.)?google\.com\/s2\/favicons|t\d\.gstatic\.com|encrypted-tbn\d\.gstatic\.com|icons\.duckduckgo\.com|flagcdn\.com|flagsapi\.com|placehold\.co|(?:via\.)?placeholder\.com|dummyimage\.com|picsum\.photos|placekitten\.com|loremflickr\.com|(?:images|source)\.unsplash\.com|i\.imgur\.com|res\.cloudinary\.com)\b|\b(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)\/\S*font|\bgithub\.com\/[A-Za-z0-9-]+\.png\b/i
export const NATIVE_DROPDOWNS = new Set(['select', 'datalist'])
export const LIST_INPUTS = new Set(['input', 'Input'])
export const LIST_ATTRIBUTE = 'list'
export const PLACEHOLDER_INPUTS = new Set([
  'Input',
  'Textarea',
  'PasswordInput',
  'SearchField',
  'input',
  'textarea',
])
export const PLACEHOLDER_ATTRIBUTE = 'placeholder'
export const READ_ONLY_ATTRIBUTE = 'readOnly'
export const TYPE_ATTRIBUTE = 'type'
export const PLACEHOLDERLESS_TYPES = new Set([
  'hidden',
  'checkbox',
  'radio',
  'file',
  'range',
  'color',
  'submit',
  'button',
  'image',
  'reset',
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
])
