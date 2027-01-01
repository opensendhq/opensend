import type { DashboardJsonSchemaConvert } from '#api/types/types/dashboard-json-schema'

export const DASHBOARD_JSON_SCHEMA_CONVERT: DashboardJsonSchemaConvert = {
  target: 'draft-7',
  io: 'input',
  unrepresentable: 'any',
  reused: 'inline',
}

export const DASHBOARD_JSON_SCHEMA_PRIMITIVES: Record<string, string> = {
  string: 'string',
  number: 'number',
  bigint: 'integer',
  boolean: 'boolean',
  null: 'null',
}

export const DASHBOARD_JSON_SCHEMA_LITERAL_TYPES: Record<string, string> = {
  string: 'string',
  number: 'number',
  boolean: 'boolean',
  bigint: 'integer',
  null: 'null',
}

export const DASHBOARD_JSON_SCHEMA_FORMATS: Record<string, string> = {
  email: 'email',
  url: 'uri',
  datetime: 'date-time',
  date: 'date',
  time: 'time',
  uuid: 'uuid',
  ipv4: 'ipv4',
  ipv6: 'ipv6',
}

export const DASHBOARD_JSON_SCHEMA_REGEX: string = 'regex'

export const DASHBOARD_JSON_SCHEMA_CONTROL_CLASS: string = '\\p{Cc}'

export const DASHBOARD_JSON_SCHEMA_CONTROL_RANGES: string = '\\x00-\\x1F\\x7F-\\x9F'

export const DASHBOARD_JSON_SCHEMA_KEEP: string = 'x-keep-any-of'

export const DASHBOARD_JSON_SCHEMA_MAPS: string[] = ['properties', 'definitions', '$defs', 'patternProperties']

export const DASHBOARD_JSON_SCHEMA_STRING: string = 'string'

export const DASHBOARD_JSON_SCHEMA_PLAIN_KEYS: string[] = ['type', 'minLength', 'maxLength', 'minimum', 'maximum']

export const DASHBOARD_JSON_SCHEMA_BRIEF_KEYS: string[] = ['minItems', 'maxItems']

export const DASHBOARD_TOOL_BRIEF_SEPARATOR: string = '.'

export const DASHBOARD_JSON_SCHEMA_SAFE_MAX: number = Number.MAX_SAFE_INTEGER

export const DASHBOARD_JSON_SCHEMA_SAFE_MIN: number = Number.MIN_SAFE_INTEGER
