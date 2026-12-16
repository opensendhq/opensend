import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkGoKind,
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
  GO: 'go'
  PHP: 'php'
  JAVA: 'java'
  DOTNET: 'dotnet'
  RUST: 'rust'
}

export interface SdkPublishedIds {
  PYTHON: 'python'
  RUBY: 'ruby'
  GO: 'go'
  PHP: 'php'
  LARAVEL: 'laravel'
  JAVA: 'java'
  DOTNET: 'dotnet'
  RUST: 'rust'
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
  PAGING: 'paging'
}

export interface SdkRubySignature {
  params: string[]
  args: string[]
}

export interface SdkPublishedEntry {
  version: string
  digest: string
  files: number
}

export interface SdkShipped {
  digest: string
  files: string[]
}

export interface SdkPublishedTrack {
  code: string
  released: string | null
}

export interface SdkPhpFiles {
  CONSTANTS: 'Constants'
  CLIENT_RESOURCES: 'ClientResources'
}

export interface SdkJavaFiles {
  CONSTANTS: 'Constants'
  CLIENT_RESOURCES: 'ClientResources'
}

export interface SdkJavaSignature {
  params: string[]
  args: string[]
}

export interface SdkDotnetFiles {
  CONSTANTS: 'Constants'
  CLIENT_RESOURCES: string
}

export interface SdkDotnetSignature {
  params: string[]
  args: string[]
}

export interface SdkRustFiles {
  CONSTANTS: 'constants'
  RESOURCES: 'resources'
  INDEX: 'mod'
}

export interface SdkRustSignature {
  name: string
  params: string[]
  args: string[]
}

export interface SdkPhpSignature {
  params: string[]
  args: string[]
  returns: string
}

export interface SdkGoFiles {
  MODULE: 'go.mod'
  CONSTANTS: 'constants.go'
  RESOURCES: 'resources.go'
  TYPES: 'types.go'
}

export interface SdkGoKinds {
  SCALAR: 'scalar'
  ANY: 'any'
  SLICE: 'slice'
  MAP: 'map'
  STRUCT: 'struct'
  POINTER: 'pointer'
  NULLABLE: 'nullable'
  NAMED: 'named'
}

export interface SdkGoScalars {
  STRING: 'string'
  INT: 'int64'
  FLOAT: 'float64'
  BOOL: 'bool'
}

export interface SdkGoType {
  kind: SdkGoKind
  name: string
  item: SdkGoType | null
}

export interface SdkGoField {
  name: string
  json: string
  type: SdkGoType
  omit: boolean
}

export interface SdkGoStruct {
  name: string
  fields: SdkGoField[]
}

export interface SdkGoAlias {
  name: string
  type: SdkGoType
}

export interface SdkGoState {
  names: Set<string>
  structs: SdkGoStruct[]
  aliases: SdkGoAlias[]
}

export interface SdkGoMethodTypes {
  input: SdkGoType | null
  output: SdkGoType
  structs: SdkGoStruct[]
  aliases: SdkGoAlias[]
}

export interface SdkGoStripped {
  shape: SdkShape
  nullable: boolean
}

export interface SdkGoFieldType {
  type: SdkGoType
  omit: boolean
}

export interface SdkGoEntry {
  key: string
  value: string
}

export interface SdkGoConstant {
  name: string
  value: string
}
