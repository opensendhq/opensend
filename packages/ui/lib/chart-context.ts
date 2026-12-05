export function columnKey(prefix: string, index: number, value?: unknown): string {
  return value === undefined || value === null
    ? `${prefix}-at-${index}`
    : `${prefix}-${String(value)}`
}
