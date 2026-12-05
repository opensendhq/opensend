export interface Log {
  warn: (event: string, detail?: Record<string, unknown>) => void
  error: (event: string, detail?: Record<string, unknown>) => void
}
