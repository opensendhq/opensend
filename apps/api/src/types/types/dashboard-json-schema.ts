import type {
  DashboardJsonSchemaCheckDef,
  DashboardJsonSchemaZodDef,
  DashboardJsonSchemaZodNode,
} from '#api/types/interfaces/dashboard-json-schema'
import type { z } from 'zod'

export type DashboardJsonSchemaConvert = NonNullable<Parameters<typeof z.toJSONSchema>[1]>

export type DashboardJsonSchemaContext = Parameters<
  NonNullable<DashboardJsonSchemaConvert['override']>
>[0]

export type DashboardJsonSchemaDef = DashboardJsonSchemaZodDef

export type DashboardJsonSchemaCheck = DashboardJsonSchemaCheckDef

export type DashboardJsonSchemaNode = DashboardJsonSchemaZodNode
