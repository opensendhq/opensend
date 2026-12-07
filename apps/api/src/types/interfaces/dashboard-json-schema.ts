export interface DashboardJsonSchemaZodDef {
  type: string
  checks?: unknown[]
  innerType?: unknown
  options?: unknown[]
  values?: unknown[]
  entries?: Record<string, unknown>
}

export interface DashboardJsonSchemaCheckDef {
  check?: string
  format?: string
  pattern?: RegExp
}

export interface DashboardJsonSchemaZodNode {
  _zod: { def: DashboardJsonSchemaZodDef }
}
