import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardEffect,
  DashboardHttpMethod,
  DashboardRpcCode,
} from '#api/types/types/dashboard-sets'
import type { DashboardSurfaceValue } from '#api/types/types/dashboard-surfaces'

export interface DashboardJsonSchema {
  type?: string | string[]
  properties?: Record<string, DashboardJsonSchema>
  required?: string[]
  description?: string
  [keyword: string]: unknown
}

export interface DashboardSdkTypeModes {
  INPUT: 'input'
  OUTPUT: 'output'
}

export interface DashboardSdkTypePrinter {
  counts: Map<string, number>
  names: Map<string, string>
  firstPath: Map<string, string>
}

export interface DashboardSdkTypeSchemas {
  method: DashboardMethod
  input: DashboardJsonSchema
  output: DashboardJsonSchema
}

export interface DashboardSdkTypeEntry {
  method: DashboardMethod
  input: string
  output: string
}

export interface DashboardSdkEntry {
  method: DashboardMethod
  schema: DashboardJsonSchema
}

export interface DashboardSplitInput {
  path: string[]
  rest: DashboardJsonSchema
  restNames: string[]
}

export interface DashboardOpenApiParameter {
  name: string
  in: string
  required: boolean
  description?: string
  schema: DashboardJsonSchema
}

export interface DashboardOpenApiExternalDocs {
  description?: string
  url: string
}

export interface DashboardOpenApiReach {
  tool: boolean
  sdk: boolean
  siteUrl: string | null
}

export interface DashboardDocsPlace {
  resource: string
  method: string
}

export interface DashboardOpenApiMedia {
  schema: DashboardJsonSchema
  example?: unknown
}

export interface DashboardOpenApiBody {
  required: boolean
  content: Record<string, DashboardOpenApiMedia>
}

export interface DashboardOpenApiResponse {
  description: string
  content: Record<string, DashboardOpenApiMedia>
}

export interface DashboardOpenApiOperation {
  operationId: string
  tags: string[]
  summary: string
  description: string
  security: Record<string, string[]>[]
  parameters: DashboardOpenApiParameter[]
  requestBody?: DashboardOpenApiBody
  responses: Record<string, DashboardOpenApiResponse>
  externalDocs?: DashboardOpenApiExternalDocs
  'x-scope': string
  'x-effect': string
  'x-sdk'?: string
  'x-tool'?: string
  'x-command'?: string
}

export interface DashboardOpenApiInfo {
  title: string
  version: string
  description: string
}

export interface DashboardOpenApiTag {
  name: string
}

export interface DashboardOpenApiSecurityScheme {
  type: string
  scheme: string
  description: string
}

export interface DashboardOpenApiComponents {
  securitySchemes: Record<string, DashboardOpenApiSecurityScheme>
  schemas: Record<string, DashboardJsonSchema>
}

export interface DashboardOpenApiDocument {
  openapi: string
  info: DashboardOpenApiInfo
  externalDocs?: DashboardOpenApiExternalDocs
  tags: DashboardOpenApiTag[]
  paths: Record<string, Partial<Record<Lowercase<DashboardHttpMethod>, DashboardOpenApiOperation>>>
  components: DashboardOpenApiComponents
}

export interface DashboardToolHints {
  readOnly: boolean
  idempotent: boolean
  openWorld: boolean
  destructive?: boolean
}

export interface DashboardToolWithheld {
  path: string
  value: string | boolean
  why: string
}

export interface DashboardToolRewrite {
  from: string
  to: string
}

export interface DashboardToolNote {
  methods: readonly string[]
  note: string
}

export interface DashboardPageText {
  Q: string
  LIMIT: string
  OFFSET: string
  AFTER: string
  BEFORE: string
  RANGE: string
  FROM: string
  TO: string
}

export interface DashboardToolWording {
  description: string
  hidden: string[]
  brief: Record<string, string>
  fields: Record<string, string>
  withheld: DashboardToolWithheld[]
  rewrites: DashboardToolRewrite[]
}

export interface DashboardServerIcon {
  src: string
  mimeType: string
  sizes: string[]
}

export interface DashboardToolAnnotations {
  title: string
  readOnlyHint: boolean
  destructiveHint: boolean
  idempotentHint: boolean
  openWorldHint: boolean
}

export interface DashboardTool {
  name: string
  title: string
  description: string
  inputSchema: DashboardJsonSchema
  annotations: DashboardToolAnnotations
  _meta: Record<string, string>
}

export interface DashboardToolFault {
  type: string
  code: string
  message: string
}

export interface DashboardToolFailure {
  error: DashboardToolFault
}

export interface DashboardToolContent {
  type: 'text'
  text: string
}

export interface DashboardToolPreview {
  pinned: Record<string, unknown>
  shown: Record<string, unknown>
}

export interface DashboardToolResult {
  content: DashboardToolContent[]
  structuredContent?: unknown
  isError: boolean
}

export interface DashboardRpcFault {
  code: DashboardRpcCode
  message: string
}

export interface DashboardRpcAnswer {
  jsonrpc: string
  id: string | number | null
  result?: unknown
  error?: DashboardRpcFault
}

export interface DashboardRpcMessage {
  jsonrpc?: unknown
  id?: unknown
  method?: unknown
  params?: unknown
}

export interface DashboardToolCall {
  name?: unknown
  arguments?: unknown
  _meta?: unknown
}

export interface DashboardMcpTool {
  name: string
  call: string
  title: string
  description: string
  inputSchema: Record<string, unknown>
  effect: DashboardEffect
}

export interface DashboardMcpOutcome {
  ok: boolean
  text: string
  data: unknown
  fault: DashboardToolFault | null
}

export interface DashboardMcpConnection {
  instructions: string
  tools: DashboardMcpTool[]
  check: ((name: string, input: unknown) => Promise<DashboardMcpOutcome>) | null
  call: (name: string, input: unknown) => Promise<DashboardMcpOutcome>
}

export interface DashboardMcpStart {
  protocolVersion?: unknown
}

export interface DashboardSurfaceParts {
  SDK: 'sdk'
  CLI: 'cli'
}

export interface DashboardSurfaceBounds {
  MIN_LENGTH: 'minLength'
  MAX_LENGTH: 'maxLength'
  MINIMUM: 'minimum'
  MAXIMUM: 'maximum'
  EXCLUSIVE_MINIMUM: 'exclusiveMinimum'
  EXCLUSIVE_MAXIMUM: 'exclusiveMaximum'
  MIN_ITEMS: 'minItems'
  MAX_ITEMS: 'maxItems'
}

export interface DashboardSurfaceTextRules {
  PATTERN: 'pattern'
  FORMAT: 'format'
}

export interface DashboardSurfaceLimits {
  minLength?: number
  maxLength?: number
  minimum?: number
  maximum?: number
  exclusiveMinimum?: number
  exclusiveMaximum?: number
  minItems?: number
  maxItems?: number
  pattern?: string
  format?: string
  integer?: boolean
  values?: DashboardSurfaceValue[]
  extraValues?: DashboardSurfaceValue[]
}

export interface DashboardSurfaceField {
  name: string
  kind: string
  required: boolean
  limits: DashboardSurfaceLimits
}

export interface DashboardSurfacePosition {
  path: string
  branches: DashboardJsonSchema[]
  required: boolean
}

export interface DashboardSurfaceMethod {
  name: string
  verb: string
  path: string
  tool: string | null
  scope: string
  alsoNeeds?: string
  idOnly: boolean
  idFirst: boolean
  fields: DashboardSurfaceField[]
  answers: string[]
}

export interface DashboardSurfaceBuiltIn {
  command: string
  switches: string[]
  values: string[]
}

export interface DashboardSurfaceExit {
  code: number
  error: string | null
}

export interface DashboardSurfaceCli {
  commands: string[]
  builtIns: DashboardSurfaceBuiltIn[]
  globalSwitches: string[]
  globalValues: string[]
  exits: DashboardSurfaceExit[]
}

export interface DashboardSurfaceCode {
  code: string
  type: string
  status: number
}

export interface DashboardSurface {
  sdk: string
  cli: string | null
  methods: DashboardSurfaceMethod[]
  commandLine: DashboardSurfaceCli | null
  sdkCodes: string[]
  apiCodes: DashboardSurfaceCode[]
}

export interface DashboardSurfaceAdditions {
  sdk: string[]
  cli: string[]
}

export interface DashboardSurfaceReleaseTrack {
  released: string | null
}

export interface DashboardSurfaceReleaseState {
  sdk: DashboardSurfaceReleaseTrack
  cli: DashboardSurfaceReleaseTrack
}
