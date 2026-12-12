import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkLanguageId,
  SdkLiteral,
  SdkShapeKind,
} from '#api/types/types/sdk-languages'

export interface SdkShapeKinds {
  OBJECT: 'object'
  MAP: 'map'
  LIST: 'list'
  UNION: 'union'
  LITERAL: 'literal'
  STRING: 'string'
  INTEGER: 'integer'
  NUMBER: 'number'
  BOOLEAN: 'boolean'
  NULL: 'null'
  ANY: 'any'
}

export interface SdkLanguageIds {
  PYTHON: 'python'
  RUBY: 'ruby'
}

export interface SdkField {
  name: string
  required: boolean
  description: string
  shape: SdkShape
}

export interface SdkShape {
  kind: SdkShapeKind
  description: string
  fields: SdkField[]
  values: SdkLiteral[]
  keys: string[]
  item: SdkShape | null
  members: SdkShape[]
}

export interface SdkShapeParts {
  description?: string
  fields?: SdkField[]
  values?: SdkLiteral[]
  keys?: string[]
  item?: SdkShape | null
  members?: SdkShape[]
}

export interface SdkMethodModel {
  name: string
  namespace: string
  call: string
  verb: string
  path: string
  title: string
  description: string
  idFirst: boolean
  idOnly: boolean
  idempotent: boolean
  rest: SdkShape
  output: SdkShape
  sample: Record<string, unknown>
  sdkDocs: string
  apiDocs: string
}

export interface SdkNamespaceModel {
  name: string
  title: string
  summary: string
  methods: SdkMethodModel[]
}

export interface SdkModel {
  methods: SdkMethodModel[]
  namespaces: SdkNamespaceModel[]
}

export interface SdkFile {
  path: string
  content: string
}

export interface SdkLanguage {
  id: SdkLanguageId
  root: string
  files: (model: SdkModel) => SdkFile[]
  example: (method: SdkMethodModel) => string
  facts: () => DashboardDocsLanguageFacts
}

export interface SdkPythonField {
  key: string
  annotation: string
  required: boolean
  description: string
}

export interface SdkPythonClass {
  name: string
  description: string
  fields: SdkPythonField[]
}

export interface SdkPythonTypes {
  lines: string[]
  bodies: Map<string, string>
  names: Set<string>
}

export interface SdkPythonSignature {
  params: string[]
  args: string
  output: string
}

export interface SdkWorld {
  url: string
  stop: () => void
}

export interface SdkWorldAsk {
  method: string | null
}

export interface SdkPlanMethod {
  name: string
  namespace: string
  call: string
  idFirst: boolean
  idOnly: boolean
  sample: Record<string, unknown>
  expected: unknown
  example: string | null
}

export interface SdkPlanSnippet {
  name: string
  code: string
  tail: string
  lines: string[]
}

export interface SdkPlanDelivery {
  body: string
  secret: string
  printed: string
  printedAt: number
  fresh: string
}

export interface SdkPlan {
  control: string
  client: string
  methods: SdkPlanMethod[]
  snippets: SdkPlanSnippet[]
  delivery: SdkPlanDelivery
}

export interface SdkRunSummary {
  methods: number
  examples: number
  snippets: number
  webhooks: number
  failures: string[]
}

export interface SdkPythonFiles {
  INIT: '__init__.py'
  CONSTANTS: '_constants.py'
  RESOURCES: '_resources.py'
  TYPES: 'types.py'
}

export interface SdkRubyFiles {
  VERSION: 'version'
  CONSTANTS: 'constants'
  ERROR: 'error'
  CLIENT: 'client'
  RESOURCES: 'resources'
  WEBHOOKS: 'webhooks'
}

export interface SdkRubySignature {
  params: string[]
  args: string[]
}
