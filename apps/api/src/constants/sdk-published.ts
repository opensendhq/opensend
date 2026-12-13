import { SDK_GO_ROOT, SDK_GO_VERSION } from '#api/constants/sdk-go'
import { SDK_LANGUAGE_IDS } from '#api/constants/sdk-languages'
import { SDK_PHP_ROOT, SDK_PHP_VERSION } from '#api/constants/sdk-php'
import { SDK_PYTHON_ROOT, SDK_PYTHON_VERSION } from '#api/constants/sdk-python'
import { SDK_RUBY_ROOT, SDK_RUBY_VERSION } from '#api/constants/sdk-ruby'
import type { SdkLanguageId } from '#api/types/types/sdk-languages'

export const SDK_PUBLISHED_FILE: string = 'published-languages.json'

export const SDK_PUBLISHED_COMMAND: string = 'bun run sdk:published'

export const SDK_PUBLISHED_DIGEST: string = 'sha256'

export const SDK_PUBLISHED_ROOTS: Record<SdkLanguageId, string> = {
  [SDK_LANGUAGE_IDS.PYTHON]: SDK_PYTHON_ROOT,
  [SDK_LANGUAGE_IDS.RUBY]: SDK_RUBY_ROOT,
  [SDK_LANGUAGE_IDS.GO]: SDK_GO_ROOT,
  [SDK_LANGUAGE_IDS.PHP]: SDK_PHP_ROOT,
}

export const SDK_PUBLISHED_VERSIONS: Record<SdkLanguageId, string> = {
  [SDK_LANGUAGE_IDS.PYTHON]: SDK_PYTHON_VERSION,
  [SDK_LANGUAGE_IDS.RUBY]: SDK_RUBY_VERSION,
  [SDK_LANGUAGE_IDS.GO]: SDK_GO_VERSION,
  [SDK_LANGUAGE_IDS.PHP]: SDK_PHP_VERSION,
}

export const SDK_PUBLISHED_SHIPPED: Record<SdkLanguageId, RegExp> = {
  [SDK_LANGUAGE_IDS.PYTHON]: /^(pyproject\.toml|README\.md|LICENSE|src\/.+\.(py|typed))$/,
  [SDK_LANGUAGE_IDS.RUBY]: /^([^/]+\.gemspec|README\.md|LICENSE|lib\/.+\.rb)$/,
  [SDK_LANGUAGE_IDS.GO]: /^(go\.mod|README\.md|LICENSE|[^/]+\.go)$/,
  [SDK_LANGUAGE_IDS.PHP]: /^(composer\.json|README\.md|LICENSE|src\/.+\.php)$/,
}

export const SDK_PUBLISHED_LEFT_OUT: RegExp = /_test\.go$/

export const SDK_PUBLISHED_SKIPPED_FOLDERS: string[] = [
  '__pycache__',
  '.gems',
  '.git',
  'build',
  'dist',
  'node_modules',
  'pkg',
  'test',
  'testdata',
  'tests',
  'vendor',
]
