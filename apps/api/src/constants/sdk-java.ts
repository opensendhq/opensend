import {
  PRODUCT_CLASS,
  PRODUCT_JAVA_PACKAGE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'
import type { SdkJavaFiles } from '#api/types/interfaces/sdk-languages'

export const SDK_JAVA_VERSION: string = '1.1.0'

export const SDK_JAVA_FLOOR: string = '17'

export const SDK_JAVA_ROOT: string = `${SDK_FOLDER}/java`

export const SDK_JAVA_PACKAGE_PATH: string = PRODUCT_JAVA_PACKAGE.split('.').join('/')

export const SDK_JAVA_SOURCE: string = `${SDK_JAVA_ROOT}/src/main/java/${SDK_JAVA_PACKAGE_PATH}`

export const SDK_JAVA_TESTS: string = `${SDK_JAVA_ROOT}/src/test/java/${SDK_JAVA_PACKAGE_PATH}`

export const SDK_JAVA_MANIFEST: string = 'pom.xml'

export const SDK_JAVA_EXTENSION: string = '.java'

export const SDK_JAVA_FILES: SdkJavaFiles = {
  CONSTANTS: 'Constants',
  CLIENT_RESOURCES: 'ClientResources',
}

export const SDK_JAVA_RESOURCES: string = 'resources'

export const SDK_JAVA_BASE: string = 'ResourceGroup'

export const SDK_JAVA_SENDER: string = 'Sender'

export const SDK_JAVA_CLIENT: string = PRODUCT_CLASS

export const SDK_JAVA_ERROR: string = `${PRODUCT_CLASS}Exception`

export const SDK_JAVA_WEBHOOK: string = 'Webhook'

export const SDK_JAVA_BODY: string = 'Body'

export const SDK_JAVA_LIST: string = 'List'

export const SDK_JAVA_SEND: string = 'transmit'

export const SDK_JAVA_BIND: string = 'bind'

export const SDK_JAVA_SENDER_ARG: string = 'sender'

export const SDK_JAVA_AGENT: string = `${PRODUCT_SLUG}-java/${SDK_JAVA_VERSION}`

export const SDK_JAVA_INDENT: string = '    '

export const SDK_JAVA_INDENT_TWICE: string = `${SDK_JAVA_INDENT}${SDK_JAVA_INDENT}`

export const SDK_JAVA_WIDTH: number = 120

export const SDK_JAVA_EXAMPLE_WIDTH: number = 80

export const SDK_JAVA_NULL: string = 'null'

export const SDK_JAVA_ANSWER: string = 'Map<String, Object>'

export const SDK_JAVA_TEXT: string = 'String'

export const SDK_JAVA_WHOLE: string = 'long'

export const SDK_JAVA_LONG_MARK: string = 'L'

export const SDK_JAVA_INT_MAX: number = 2_147_483_647

export const SDK_JAVA_ID_PARAM: string = 'String id'

export const SDK_JAVA_INPUT_PARAM: string = 'Map<String, Object> input'

export const SDK_JAVA_IDEMPOTENT_PARAM: string = 'String idempotencyKey'

export const SDK_JAVA_ID_ARG: string = 'id'

export const SDK_JAVA_INPUT_ARG: string = 'input'

export const SDK_JAVA_IDEMPOTENT_ARG: string = 'idempotencyKey'

export const SDK_JAVA_TAKEN: string[] = [
  'clone',
  'equals',
  'finalize',
  'getClass',
  'hashCode',
  'notify',
  'notifyAll',
  'toString',
  'wait',
]

export const SDK_JAVA_CODE_DETAILS: Record<string, string> = {
  aborted:
    'The thread was interrupted before the API answered or while the client waited to try again.',
  invalid_option:
    'A setting of the client is wrong: an address that is not https, a timeout that is not a duration above 0, or a `maxRetries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}

export const SDK_JAVA_NULL_ITEM: string =
  'A sample holds null inside a list, which List.of cannot take: give the Java examples another way to write that list.'

export const SDK_JAVA_NAME_TAKEN: string =
  'is a method every Java object has already, so the Java SDK cannot offer a call by that name.'
