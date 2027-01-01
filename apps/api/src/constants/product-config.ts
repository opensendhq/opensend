import { GITHUB_ORIGIN } from '#api/constants/open-source'
import { LINKEDIN_COMPANY_ORIGIN, X_ORIGIN } from '#api/constants/social'
import type { ProductConfig } from '#api/types/interfaces/product-config'

export const PRODUCT_CONFIG: ProductConfig = {
  NAME: 'OpenSend',
  DOMAIN: 'opensend.sh',
  KEY_PREFIX: 'os',
  PACKAGE_SCOPE: 'open-send',
  REPOSITORY_OWNER: 'opensendhq',
  REPOSITORY_NAME: 'opensend',
  SOCIAL_HANDLE: 'opensendhq',
  SUPPORT_MAILBOX: 'support',
}

export const PRODUCT_NAME: string = PRODUCT_CONFIG.NAME

export const PRODUCT_ENGINE_NAME: string = `${PRODUCT_NAME} Engine`

export const PRODUCT_NAME_HUMP: RegExp = /([a-z])([A-Z])/g

export const PRODUCT_NAME_APART: string = PRODUCT_NAME.replace(PRODUCT_NAME_HUMP, '$1 $2')

export const PRODUCT_DOMAIN: string = PRODUCT_CONFIG.DOMAIN

export const PRODUCT_URL_SCHEME: string = 'https://'

export const PRODUCT_API_LABEL: string = 'api'

export const PRODUCT_SITE_URL: string = `${PRODUCT_URL_SCHEME}${PRODUCT_DOMAIN}`

export const PRODUCT_API_HOST: string = `${PRODUCT_API_LABEL}.${PRODUCT_DOMAIN}`

export const PRODUCT_API_URL: string = `${PRODUCT_URL_SCHEME}${PRODUCT_API_HOST}`

export const PRODUCT_MCP_LABEL: string = 'mcp'

export const PRODUCT_MCP_HOST: string = `${PRODUCT_MCP_LABEL}.${PRODUCT_DOMAIN}`

export const PRODUCT_MCP_URL: string = `${PRODUCT_URL_SCHEME}${PRODUCT_MCP_HOST}`

export const PRODUCT_APP_LABEL: string = 'app'

export const PRODUCT_APP_HOST: string = `${PRODUCT_APP_LABEL}.${PRODUCT_DOMAIN}`

export const PRODUCT_APP_URL: string = `${PRODUCT_URL_SCHEME}${PRODUCT_APP_HOST}`

export const PRODUCT_STATUS_LABEL: string = 'status'

export const PRODUCT_STATUS_HOST: string = `${PRODUCT_STATUS_LABEL}.${PRODUCT_DOMAIN}`

export const PRODUCT_STATUS_URL: string = `${PRODUCT_URL_SCHEME}${PRODUCT_STATUS_HOST}`

export const PRODUCT_SUPPORT_EMAIL: string = `${PRODUCT_CONFIG.SUPPORT_MAILBOX}@${PRODUCT_DOMAIN}`

export const PRODUCT_SLUG_UNSAFE: RegExp = /[^a-z0-9]/g

export const PRODUCT_SLUG: string = PRODUCT_NAME.toLowerCase().replace(PRODUCT_SLUG_UNSAFE, '')

export const PRODUCT_ENV_PREFIX: string = PRODUCT_SLUG.toUpperCase()

export const PRODUCT_CLASS_UNSAFE: RegExp = /[^A-Za-z0-9]/g

export const PRODUCT_CLASS: string = PRODUCT_NAME.replace(PRODUCT_CLASS_UNSAFE, '')

export const PRODUCT_KEY_PREFIX: string = `${PRODUCT_CONFIG.KEY_PREFIX}_`

export const PRODUCT_PACKAGE_PREFIX: string = PRODUCT_CONFIG.PACKAGE_SCOPE
  ? `@${PRODUCT_CONFIG.PACKAGE_SCOPE}/`
  : ''

export const PRODUCT_PACKAGE: string = `${PRODUCT_PACKAGE_PREFIX}sdk`

export const PRODUCT_SERVER_COMMAND: string = `${PRODUCT_SLUG}-server`

export const PRODUCT_REVERSE_DOMAIN: string = PRODUCT_DOMAIN.split('.').reverse().join('.')

export const PRODUCT_MCP_REGISTRY_NAME: string = `${PRODUCT_REVERSE_DOMAIN}/${PRODUCT_SLUG}`

export const PRODUCT_SERVER_PACKAGE: string = `${PRODUCT_PACKAGE_PREFIX}server`

export const PRODUCT_LANGUAGE_PACKAGE: string = `${PRODUCT_SLUG}-sdk`

export const PRODUCT_PYPI_PACKAGE: string = PRODUCT_LANGUAGE_PACKAGE

export const PRODUCT_PYTHON_MODULE: string = PRODUCT_SLUG

export const PRODUCT_RUBY_GEM: string = PRODUCT_LANGUAGE_PACKAGE

export const PRODUCT_RUBY_REQUIRE: string = PRODUCT_SLUG

export const PRODUCT_REPOSITORY_OWNER: string = PRODUCT_CONFIG.REPOSITORY_OWNER

export const PRODUCT_REPOSITORY_NAME: string = PRODUCT_CONFIG.REPOSITORY_NAME

export const PRODUCT_REPOSITORY_URL: string = `${GITHUB_ORIGIN}/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_REPOSITORY_NAME}`

export const PRODUCT_IMAGE_REGISTRY: string = 'ghcr.io'

export const PRODUCT_IMAGE: string = `${PRODUCT_IMAGE_REGISTRY}/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_REPOSITORY_NAME}`

export const PRODUCT_GO_PACKAGE: string = PRODUCT_SLUG

export const PRODUCT_GO_REPOSITORY: string = `${PRODUCT_SLUG}-go`

export const PRODUCT_GO_MODULE: string = `${new URL(GITHUB_ORIGIN).host}/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_GO_REPOSITORY}`

export const PRODUCT_PACKAGIST_PACKAGE: string = `${PRODUCT_SLUG}/sdk`

export const PRODUCT_PHP_NAMESPACE: string = PRODUCT_CLASS

export const PRODUCT_PHP_REPOSITORY: string = `${PRODUCT_SLUG}-php`

export const PRODUCT_PHP_REPOSITORY_URL: string = `${GITHUB_ORIGIN}/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_PHP_REPOSITORY}`

export const PRODUCT_LARAVEL_PACKAGE: string = `${PRODUCT_SLUG}/laravel`

export const PRODUCT_LARAVEL_NAMESPACE: string = `${PRODUCT_PHP_NAMESPACE}\\Laravel`

export const PRODUCT_LARAVEL_REPOSITORY: string = `${PRODUCT_SLUG}-laravel`

export const PRODUCT_LARAVEL_REPOSITORY_URL: string = `${GITHUB_ORIGIN}/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_LARAVEL_REPOSITORY}`

export const PRODUCT_MAVEN_GROUP: string = PRODUCT_REVERSE_DOMAIN

export const PRODUCT_MAVEN_ARTIFACT: string = PRODUCT_SLUG

export const PRODUCT_MAVEN_PACKAGE: string = `${PRODUCT_MAVEN_GROUP}:${PRODUCT_MAVEN_ARTIFACT}`

export const PRODUCT_JAVA_PACKAGE: string = PRODUCT_MAVEN_GROUP

export const PRODUCT_NUGET_PACKAGE: string = PRODUCT_CLASS

export const PRODUCT_DOTNET_NAMESPACE: string = PRODUCT_CLASS

export const PRODUCT_CRATE: string = PRODUCT_SLUG

export const PRODUCT_SOCIAL_HANDLE: string = PRODUCT_CONFIG.SOCIAL_HANDLE

export const PRODUCT_X_URL: string = `${X_ORIGIN}/${PRODUCT_SOCIAL_HANDLE}`

export const PRODUCT_LINKEDIN_URL: string = `${LINKEDIN_COMPANY_ORIGIN}/${PRODUCT_SOCIAL_HANDLE}`

export const productTitle = (page: string): string => `${page} - ${PRODUCT_NAME}`
