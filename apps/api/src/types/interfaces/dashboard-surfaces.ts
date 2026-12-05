import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardEffect,
  DashboardHttpMethod,
  DashboardRpcCode,
} from '#api/types/types/dashboard-sets'

export interface DashboardJsonSchema {
  type?: string | string[]
  properties?: Record<string, DashboardJsonSchema>
  required?: string[]
  description?: string
  [keyword: string]: unknown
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
  schema: DashboardJsonSchema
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
  'x-scope': string
  'x-effect': string
  'x-tool': string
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
  tags: DashboardOpenApiTag[]
  paths: Record<string, Partial<Record<Lowercase<DashboardHttpMethod>, DashboardOpenApiOperation>>>
  components: DashboardOpenApiComponents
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
