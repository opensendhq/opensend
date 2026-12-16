import { PRODUCT_PHP_NAMESPACE, PRODUCT_SLUG } from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'
import type { SdkPhpFiles } from '#api/types/interfaces/sdk-languages'

export const SDK_PHP_VERSION: string = '1.1.0'

export const SDK_PHP_FLOOR: string = '8.2'

export const SDK_PHP_ROOT: string = `${SDK_FOLDER}/php`

export const SDK_PHP_SOURCE: string = `${SDK_PHP_ROOT}/src`

export const SDK_PHP_MANIFEST: string = 'composer.json'

export const SDK_PHP_EXTENSION: string = '.php'

export const SDK_PHP_FILES: SdkPhpFiles = {
  CONSTANTS: 'Constants',
  CLIENT_RESOURCES: 'ClientResources',
}

export const SDK_PHP_RESOURCES: string = 'Resources'

export const SDK_PHP_BASE: string = 'ResourceGroup'

export const SDK_PHP_CLIENT: string = 'Client'

export const SDK_PHP_ERROR: string = `${PRODUCT_PHP_NAMESPACE}Exception`

export const SDK_PHP_WEBHOOK: string = 'Webhook'

export const SDK_PHP_SEND: string = 'transmit'

export const SDK_PHP_BIND: string = 'bindResources'

export const SDK_PHP_SENDER: string = '$send'

export const SDK_PHP_AGENT: string = `${PRODUCT_SLUG}-php/${SDK_PHP_VERSION}`

export const SDK_PHP_OPEN: string = '<?php'

export const SDK_PHP_STRICT: string = 'declare(strict_types=1);'

export const SDK_PHP_INDENT: string = '    '

export const SDK_PHP_INDENT_TWICE: string = `${SDK_PHP_INDENT}${SDK_PHP_INDENT}`

export const SDK_PHP_WIDTH: number = 120

export const SDK_PHP_EXAMPLE_WIDTH: number = 80

export const SDK_PHP_NULL: string = 'null'

export const SDK_PHP_EMPTY_OBJECT: string = '(object) []'

export const SDK_PHP_ARRAY: string = 'array'

export const SDK_PHP_MIXED: string = 'mixed'

export const SDK_PHP_ID_PARAMS: string[] = ['string $id']

export const SDK_PHP_INPUT_PARAMS: string[] = ['array $input = []']

export const SDK_PHP_IDEMPOTENT_PARAMS: string[] = ['?string $idempotencyKey = null']

export const SDK_PHP_ID_ARG: string = '$id'

export const SDK_PHP_INPUT_ARG: string = '$input'

export const SDK_PHP_IDEMPOTENT_ARGS: string[] = ['$idempotencyKey']

export const SDK_PHP_QUOTED: RegExp = /[\\']/g

export const SDK_PHP_PLAIN: RegExp = /^[\u0020-\u007e\u0080-\uffff]*$/

export const SDK_PHP_INTERPOLATED: RegExp = /\$/g

export const SDK_PHP_ESCAPE: RegExp = /\\(u[0-9a-f]{4}|.)/g

export const SDK_PHP_UNICODE_MARK: string = 'u'

export const SDK_PHP_BACKSPACE_MARK: string = 'b'

export const SDK_PHP_BACKSPACE: string = '\\u{8}'

export const SDK_PHP_CODE_DETAILS: Record<string, string> = {
  invalid_option:
    'A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `maxRetries` outside 0 to 10. `Client::each` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}
