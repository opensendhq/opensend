export interface ServerSetupInput {
  url: string
  secret: string
  setupCode: string | null
}

export interface ServerSetupProblems {
  noUrl: (flag: string) => string
  notHttps: (value: string) => string
  notCode: (flag: string, min: number) => string
}

export interface ServerSetupFile {
  path: string
  body: string
  mode: number
  keep: boolean
}

export interface ServerSetupResult {
  done: boolean
  lines: string[]
}
