export const DASHBOARD_SDK_QUOTE: RegExp = /['\\\\]/g

export const DASHBOARD_SDK_METHODS_FILE: string = 'methods.generated.ts'

export const DASHBOARD_SDK_INPUTS_FILE: string = 'inputs.generated.ts'

export const DASHBOARD_SDK_METHODS_HEAD: string[] = [
  "import type { OpenSendMethod } from '#opensend/types/interfaces/client'",
  '',
  'export const OPENSEND_METHODS: OpenSendMethod[] = [',
]

export const DASHBOARD_SDK_INPUTS_HEAD: string[] = [
  "import { OPENSEND_FIELD_KINDS } from '#opensend/constants/cli'",
  "import type { OpenSendInputField } from '#opensend/types/interfaces/cli'",
  '',
  'export const OPENSEND_INPUTS: Record<string, OpenSendInputField[]> = {',
]

export const DASHBOARD_SDK_KINDS_NAME: string = 'OPENSEND_FIELD_KINDS'

export const DASHBOARD_SDK_ARRAY: string = 'array'

export const DASHBOARD_SDK_OBJECT: string = 'object'

export const DASHBOARD_SDK_BOOLEAN: string = 'boolean'

export const DASHBOARD_SDK_NUMBERS: readonly string[] = ['number', 'integer']
