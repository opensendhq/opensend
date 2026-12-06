import type { DashboardSdkTypeModes } from '#api/types/interfaces/dashboard-surfaces'

export const DASHBOARD_SDK_QUOTE: RegExp = /['\\\\]/g

export const DASHBOARD_SDK_NEWLINE: RegExp = /\n/g

export const DASHBOARD_SDK_NEWLINE_ESCAPED: string = '\\n'

export const DASHBOARD_SDK_METHODS_FILE: string = 'methods.generated.ts'

export const DASHBOARD_SDK_INPUTS_FILE: string = 'inputs.generated.ts'

export const DASHBOARD_SDK_TYPES_FILE: string = 'api.generated.ts'

export const DASHBOARD_SDK_INPUTS_NAME: string = 'OpenSendInputs'

export const DASHBOARD_SDK_OUTPUTS_NAME: string = 'OpenSendOutputs'

export const DASHBOARD_SDK_TYPE_MODES: DashboardSdkTypeModes = {
  INPUT: 'input',
  OUTPUT: 'output',
}

export const DASHBOARD_SDK_TYPE_IDENTIFIER: RegExp = /^[A-Za-z_$][A-Za-z0-9_$]*$/

export const DASHBOARD_SDK_TYPE_SIMPLE: RegExp = /^[A-Za-z_$][A-Za-z0-9_$.]*$|^'[^']*'$|^-?\d+(\.\d+)?$/

export const DASHBOARD_SDK_TYPE_WORD: RegExp = /(^|[^A-Za-z0-9]+)([A-Za-z0-9])/g

export const DASHBOARD_SDK_TYPE_DOT: RegExp = /\./g

export const DASHBOARD_SDK_TYPE_GAPS: RegExp = /[^A-Za-z0-9_$]+/

export const DASHBOARD_SDK_DOC_END: RegExp = /\*\//g

export const DASHBOARD_SDK_DOC_END_ESCAPED: string = '*\\/'

export const DASHBOARD_SDK_TYPE_HOIST_MIN: number = 300

export const DASHBOARD_SDK_TYPE_NAMES: Record<string, string> = {
  string: 'string',
  integer: 'number',
  number: 'number',
  boolean: 'boolean',
  null: 'null',
}

export const DASHBOARD_SDK_METHODS_HEAD: string[] = [
  "import { OPENSEND_EFFECTS } from '#opensend/constants/methods'",
  "import type { OpenSendMethod } from '#opensend/types/interfaces/client'",
  '',
  'export const OPENSEND_METHODS: OpenSendMethod[] = [',
]

export const DASHBOARD_SDK_INPUTS_HEAD: string[] = [
  "import { OPENSEND_FIELD_KINDS } from '#opensend/constants/methods'",
  "import type { OpenSendInputField } from '#opensend/types/interfaces/methods'",
  '',
  'export const OPENSEND_INPUTS: Record<string, OpenSendInputField[]> = {',
]

export const DASHBOARD_SDK_KINDS_NAME: string = 'OPENSEND_FIELD_KINDS'

export const DASHBOARD_SDK_EFFECTS_NAME: string = 'OPENSEND_EFFECTS'

export const DASHBOARD_SDK_ARRAY: string = 'array'

export const DASHBOARD_SDK_OBJECT: string = 'object'

export const DASHBOARD_SDK_BOOLEAN: string = 'boolean'

export const DASHBOARD_SDK_NUMBERS: readonly string[] = ['number', 'integer']

export const DASHBOARD_SDK_NUMBER: string = 'number'

export const DASHBOARD_SDK_NULL: string = 'null'

export const DASHBOARD_SDK_NODE_FLOOR: string = '20.3.0'

export const DASHBOARD_SURFACE_FOLDER: string = 'surface'

export const DASHBOARD_SURFACE_FILE: string = 'published.json'

export const DASHBOARD_SURFACE_TYPES_FILE: string = 'published-types.generated.ts'
