import {
  PRODUCT_CLASS,
  PRODUCT_DOTNET_NAMESPACE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'
import type { SdkDotnetFiles } from '#api/types/interfaces/sdk-languages'

export const SDK_DOTNET_VERSION: string = '1.1.0'

export const SDK_DOTNET_FLOOR: string = '8'

export const SDK_DOTNET_FRAMEWORK: string = `net${SDK_DOTNET_FLOOR}.0`

export const SDK_DOTNET_ROOT: string = `${SDK_FOLDER}/dotnet`

export const SDK_DOTNET_SOURCE: string = `${SDK_DOTNET_ROOT}/src/${PRODUCT_DOTNET_NAMESPACE}`

export const SDK_DOTNET_TESTS: string = `${SDK_DOTNET_ROOT}/tests`

export const SDK_DOTNET_MANIFEST: string = `${PRODUCT_DOTNET_NAMESPACE}.csproj`

export const SDK_DOTNET_EXTENSION: string = '.cs'

export const SDK_DOTNET_CLIENT: string = `${PRODUCT_CLASS}Client`

export const SDK_DOTNET_OPTIONS: string = `${PRODUCT_CLASS}Options`

export const SDK_DOTNET_ERROR: string = `${PRODUCT_CLASS}Exception`

export const SDK_DOTNET_FILES: SdkDotnetFiles = {
  CONSTANTS: 'Constants',
  CLIENT_RESOURCES: `${SDK_DOTNET_CLIENT}.Resources`,
}

export const SDK_DOTNET_RESOURCES: string = 'Resources'

export const SDK_DOTNET_BASE: string = 'ResourceGroup'

export const SDK_DOTNET_WEBHOOK: string = 'Webhook'

export const SDK_DOTNET_BODY: string = 'Body'

export const SDK_DOTNET_SEND: string = 'TransmitAsync'

export const SDK_DOTNET_ATTACH: string = 'Attach'

export const SDK_DOTNET_ASYNC: string = 'Async'

export const SDK_DOTNET_AWAIT: string = 'await '

export const SDK_DOTNET_AGENT: string = `${PRODUCT_SLUG}-dotnet/${SDK_DOTNET_VERSION}`

export const SDK_DOTNET_INDENT: string = '    '

export const SDK_DOTNET_INDENT_TWICE: string = `${SDK_DOTNET_INDENT}${SDK_DOTNET_INDENT}`

export const SDK_DOTNET_EXAMPLE_WIDTH: number = 80

export const SDK_DOTNET_NULL: string = 'null'

export const SDK_DOTNET_ANSWER: string = 'Task<JsonObject>'

export const SDK_DOTNET_EMPTY_LIST: string = 'Array.Empty<object>()'

export const SDK_DOTNET_MIXED_LIST: string = 'new object?[]'

export const SDK_DOTNET_LIST: string = 'new[]'

export const SDK_DOTNET_ID_PARAM: string = 'string id'

export const SDK_DOTNET_INPUT_PARAM: string = 'IReadOnlyDictionary<string, object?> input'

export const SDK_DOTNET_INPUT_OPTIONAL_PARAM: string =
  'IReadOnlyDictionary<string, object?>? input = null'

export const SDK_DOTNET_IDEMPOTENT_PARAM: string = 'string? idempotencyKey = null'

export const SDK_DOTNET_CANCEL_PARAM: string = 'CancellationToken cancellationToken = default'

export const SDK_DOTNET_ID_ARG: string = 'id'

export const SDK_DOTNET_INPUT_ARG: string = 'input'

export const SDK_DOTNET_IDEMPOTENT_ARG: string = 'idempotencyKey'

export const SDK_DOTNET_CANCEL_ARG: string = 'cancellationToken'

export const SDK_DOTNET_WORD: RegExp = /(^|_)([a-z])/g

export const SDK_DOTNET_CODE_DETAILS: Record<string, string> = {
  aborted:
    'The cancellation token was cancelled before the API answered or while the client waited to try again.',
  invalid_option:
    'A setting of the client is wrong: an address that is not https, a timeout that is not a time span above 0, or a `MaxRetries` outside 0 to 10. `OpenSendClient.EachAsync` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}
