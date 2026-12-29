export interface Log {
  warn: (event: string, detail?: Record<string, unknown>) => void
  error: (event: string, detail?: Record<string, unknown>) => void
}

export interface LoggedError {
  name: string
  message: string | null
  trace: string[]
  cause: LoggedError | null
}
