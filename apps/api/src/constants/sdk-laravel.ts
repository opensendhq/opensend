import {
  PRODUCT_ENV_PREFIX,
  PRODUCT_PHP_NAMESPACE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'

export const SDK_LARAVEL_VERSION: string = '1.0.0'

export const SDK_LARAVEL_FRAMEWORKS: string[] = ['12', '13']

export const SDK_LARAVEL_SDK_RANGE: string = '^1.0'

export const SDK_LARAVEL_MAILER_RANGE: string = '^7.2|^8.0'

export const SDK_LARAVEL_ROOT: string = `${SDK_FOLDER}/laravel`

export const SDK_LARAVEL_SOURCE: string = `${SDK_LARAVEL_ROOT}/src`

export const SDK_LARAVEL_CONFIG: string = `${SDK_LARAVEL_ROOT}/config/${PRODUCT_SLUG}.php`

export const SDK_LARAVEL_PROVIDER: string = `${PRODUCT_PHP_NAMESPACE}ServiceProvider`

export const SDK_LARAVEL_TRANSPORT: string = `Mail/${PRODUCT_PHP_NAMESPACE}Transport`

export const SDK_LARAVEL_MAILER: string = PRODUCT_SLUG

export const SDK_LARAVEL_CONFIG_TAG: string = `${PRODUCT_SLUG}-config`

export const SDK_LARAVEL_WEBHOOK_PATH: string = `${PRODUCT_SLUG}/webhook`

export const SDK_LARAVEL_SECRET_ENV: string = `${PRODUCT_ENV_PREFIX}_WEBHOOK_SECRET`

export const SDK_LARAVEL_SUITES: string[] = ['unit', 'e2e']

export const SDK_LARAVEL_SNIPPETS: string[] = [
  'laravelMailer',
  'laravelSend',
  'laravelFacade',
  'laravelWebhook',
]
