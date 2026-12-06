import type { CliListAnswer } from '#cli/types/interfaces/cli'

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const isList = (value: unknown): value is CliListAnswer =>
  isRecord(value) && Array.isArray(value.data)
