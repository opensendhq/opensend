import { SDK_DOTNET_ROOT, SDK_DOTNET_VERSION } from '#api/constants/sdk-dotnet'
import { SDK_GO_ROOT, SDK_GO_VERSION } from '#api/constants/sdk-go'
import { SDK_JAVA_ROOT, SDK_JAVA_VERSION } from '#api/constants/sdk-java'
import { SDK_LARAVEL_ROOT, SDK_LARAVEL_VERSION } from '#api/constants/sdk-laravel'
import { SDK_PHP_ROOT, SDK_PHP_VERSION } from '#api/constants/sdk-php'
import { SDK_PYTHON_ROOT, SDK_PYTHON_VERSION } from '#api/constants/sdk-python'
import { SDK_RUBY_ROOT, SDK_RUBY_VERSION } from '#api/constants/sdk-ruby'
import { SDK_RUST_ROOT, SDK_RUST_VERSION } from '#api/constants/sdk-rust'
import type { SdkPublishedIds } from '#api/types/interfaces/sdk-languages'
import type { SdkPublishedId } from '#api/types/types/sdk-languages'

export const SDK_PUBLISHED_IDS: SdkPublishedIds = {
  PYTHON: 'python',
  RUBY: 'ruby',
  GO: 'go',
  PHP: 'php',
  LARAVEL: 'laravel',
  JAVA: 'java',
  DOTNET: 'dotnet',
  RUST: 'rust',
}

export const SDK_PUBLISHED_NAMES: Record<SdkPublishedId, string> = {
  [SDK_PUBLISHED_IDS.PYTHON]: 'Python SDK',
  [SDK_PUBLISHED_IDS.RUBY]: 'Ruby SDK',
  [SDK_PUBLISHED_IDS.GO]: 'Go SDK',
  [SDK_PUBLISHED_IDS.PHP]: 'PHP SDK',
  [SDK_PUBLISHED_IDS.LARAVEL]: 'Laravel package',
  [SDK_PUBLISHED_IDS.JAVA]: 'Java SDK',
  [SDK_PUBLISHED_IDS.DOTNET]: '.NET SDK',
  [SDK_PUBLISHED_IDS.RUST]: 'Rust SDK',
}

export const SDK_PUBLISHED_FILE: string = 'published-languages.json'

export const SDK_PUBLISHED_COMMAND: string = 'bun run sdk:published'

export const SDK_PUBLISHED_DIGEST: string = 'sha256'

export const SDK_PUBLISHED_ROOTS: Record<SdkPublishedId, string> = {
  [SDK_PUBLISHED_IDS.PYTHON]: SDK_PYTHON_ROOT,
  [SDK_PUBLISHED_IDS.RUBY]: SDK_RUBY_ROOT,
  [SDK_PUBLISHED_IDS.GO]: SDK_GO_ROOT,
  [SDK_PUBLISHED_IDS.PHP]: SDK_PHP_ROOT,
  [SDK_PUBLISHED_IDS.LARAVEL]: SDK_LARAVEL_ROOT,
  [SDK_PUBLISHED_IDS.JAVA]: SDK_JAVA_ROOT,
  [SDK_PUBLISHED_IDS.DOTNET]: SDK_DOTNET_ROOT,
  [SDK_PUBLISHED_IDS.RUST]: SDK_RUST_ROOT,
}

export const SDK_PUBLISHED_VERSIONS: Record<SdkPublishedId, string> = {
  [SDK_PUBLISHED_IDS.PYTHON]: SDK_PYTHON_VERSION,
  [SDK_PUBLISHED_IDS.RUBY]: SDK_RUBY_VERSION,
  [SDK_PUBLISHED_IDS.GO]: SDK_GO_VERSION,
  [SDK_PUBLISHED_IDS.PHP]: SDK_PHP_VERSION,
  [SDK_PUBLISHED_IDS.LARAVEL]: SDK_LARAVEL_VERSION,
  [SDK_PUBLISHED_IDS.JAVA]: SDK_JAVA_VERSION,
  [SDK_PUBLISHED_IDS.DOTNET]: SDK_DOTNET_VERSION,
  [SDK_PUBLISHED_IDS.RUST]: SDK_RUST_VERSION,
}

export const SDK_PUBLISHED_SHIPPED: Record<SdkPublishedId, RegExp> = {
  [SDK_PUBLISHED_IDS.PYTHON]: /^(pyproject\.toml|README\.md|LICENSE|src\/.+\.(py|typed))$/,
  [SDK_PUBLISHED_IDS.RUBY]: /^([^/]+\.gemspec|README\.md|LICENSE|lib\/.+\.rb)$/,
  [SDK_PUBLISHED_IDS.GO]: /^(go\.mod|README\.md|LICENSE|[^/]+\.go)$/,
  [SDK_PUBLISHED_IDS.PHP]: /^(composer\.json|README\.md|LICENSE|src\/.+\.php)$/,
  [SDK_PUBLISHED_IDS.LARAVEL]: /^(composer\.json|README\.md|LICENSE|(src|config)\/.+\.php)$/,
  [SDK_PUBLISHED_IDS.JAVA]: /^(pom\.xml|README\.md|LICENSE|src\/main\/java\/.+\.java)$/,
  [SDK_PUBLISHED_IDS.DOTNET]: /^(README\.md|LICENSE|src\/[^/]+\/(.+\.cs|[^/]+\.csproj))$/,
  [SDK_PUBLISHED_IDS.RUST]: /^(Cargo\.toml|README\.md|LICENSE|src\/.+\.rs)$/,
}

export const SDK_PUBLISHED_LEFT_OUT: RegExp = /_test\.go$/

export const SDK_PUBLISHED_SKIPPED_FOLDERS: string[] = [
  '__pycache__',
  '.gems',
  '.git',
  'bin',
  'build',
  'dist',
  'node_modules',
  'obj',
  'pkg',
  'target',
  'test',
  'testdata',
  'tests',
  'vendor',
  'vendor-php82',
  'vendor-php83',
  'vendor-php84',
  'vendor-php85',
  'vendor-php86',
]
