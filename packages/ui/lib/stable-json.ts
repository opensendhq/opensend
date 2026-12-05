const canonical = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((entry) => (entry === undefined ? null : canonical(entry)))
  }
  if (value instanceof Date) return value.toJSON()
  if (value === null || typeof value !== 'object') return value
  const record = value as Record<string, unknown>
  return Object.fromEntries(
    Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort()
      .map((key) => [key, canonical(record[key])]),
  )
}

export const stableJson = (value: unknown): string => JSON.stringify(canonical(value)) ?? ''
