import {
  PRODUCT_CLASS,
  PRODUCT_PYTHON_MODULE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_FOLDER, SDK_SHAPE_KINDS } from '#api/constants/sdk-languages'
import type { SdkPythonFiles } from '#api/types/interfaces/sdk-languages'
import type { SdkShapeKind } from '#api/types/types/sdk-languages'

export const SDK_PYTHON_VERSION: string = '1.2.0'

export const SDK_PYTHON_FLOOR: string = '3.11'

export const SDK_PYTHON_ROOT: string = `${SDK_FOLDER}/python`

export const SDK_PYTHON_PACKAGE_ROOT: string = `${SDK_PYTHON_ROOT}/src/${PRODUCT_PYTHON_MODULE}`

export const SDK_PYTHON_FILES: SdkPythonFiles = {
  INIT: '__init__.py',
  CONSTANTS: '_constants.py',
  RESOURCES: '_resources.py',
  TYPES: 'types.py',
}

export const SDK_PYTHON_AGENT: string = `${PRODUCT_SLUG}-python/${SDK_PYTHON_VERSION}`

export const SDK_PYTHON_KEYWORDS: string[] = [
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]

export const SDK_PYTHON_IDENTIFIER: RegExp = /^[A-Za-z_][A-Za-z0-9_]*$/

export const SDK_PYTHON_WORDS: RegExp = /[A-Za-z_][A-Za-z0-9_]*/g

export const SDK_PYTHON_STRINGS: RegExp = /"(?:[^"\\]|\\.)*"/g

export const SDK_PYTHON_SCALARS: Partial<Record<SdkShapeKind, string>> = {
  [SDK_SHAPE_KINDS.STRING]: 'str',
  [SDK_SHAPE_KINDS.INTEGER]: 'int',
  [SDK_SHAPE_KINDS.NUMBER]: 'float',
  [SDK_SHAPE_KINDS.BOOLEAN]: 'bool',
  [SDK_SHAPE_KINDS.NULL]: 'None',
  [SDK_SHAPE_KINDS.ANY]: 'Any',
}

export const SDK_PYTHON_ANY: string = 'Any'

export const SDK_PYTHON_NONE: string = 'None'

export const SDK_PYTHON_FREE_OBJECT: string = 'dict[str, Any]'

export const SDK_PYTHON_TYPING: string[] = ['Any', 'Literal', 'NotRequired', 'Required', 'TypedDict']

export const SDK_PYTHON_WIDTH: number = 88

export const SDK_PYTHON_INDENT: string = '    '

export const SDK_PYTHON_ID_PARAMS: string[] = ['id: str']

export const SDK_PYTHON_IDEMPOTENT_PARAMS: string[] = ['*', 'idempotency_key: str | None = None']

export const SDK_PYTHON_IDEMPOTENT_ARGS: string[] = ['idempotency_key']

export const SDK_PYTHON_POSITIONAL_END: string[] = ['/']

export const SDK_PYTHON_TOTAL_FALSE: string[] = ['    total=False,']

export const SDK_PYTHON_EXPORTS: string[] = [
  'SIGNATURE_HEADER',
  PRODUCT_CLASS,
  `${PRODUCT_CLASS}Error`,
  'WebhookEvent',
  '__version__',
  'each',
  'verify_webhook',
]

export const SDK_PYTHON_QUOTES: string = '"""'

export const SDK_PYTHON_DOC_QUOTES: RegExp = /"""/g

export const SDK_PYTHON_DOC_ESCAPED_QUOTES: string = '\\"\\"\\"'

export const SDK_PYTHON_BACKSLASH: RegExp = /\\/g

export const SDK_PYTHON_ESCAPED_BACKSLASH: string = '\\\\'

export const SDK_PYTHON_TYPES_DOC: string =
  'The input and the answer of every call, as TypedDicts.\n\nGenerated from the schemas the API checks them with. Do not edit it by hand. The types describe and never restrict: a call sends and returns plain JSON.'

export const SDK_PYTHON_RESOURCES_DOC: string =
  "The resources of the API and the client that holds them.\n\nGenerated from the API's list of methods. Do not edit it by hand."

export const SDK_PYTHON_CONSTANTS_DOC: string =
  'What the SDK shares with the API and the TypeScript SDK.\n\nGenerated from them. Do not edit it by hand.'

export const SDK_PYTHON_RESOURCES_HEAD: string[] = [
  'from __future__ import annotations',
  '',
  'from functools import cached_property',
  'from typing import TYPE_CHECKING',
  '',
  'from ._client import Client, Resource',
  '',
  'if TYPE_CHECKING:',
  '    from .types import (',
]

export const SDK_PYTHON_CODE_DETAILS: Record<string, string> = {
  invalid_option:
    'A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}
