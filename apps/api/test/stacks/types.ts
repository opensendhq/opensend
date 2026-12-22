export interface StackRun {
  folder: string
  port: number
  api: string
  key: string
  secret: string
  body: string
  sign: (body: string, at?: number) => Promise<string>
  ask: (path: string) => Promise<Record<string, any>>
  shell: (command: string[], more?: Record<string, string>) => Promise<string>
}

export interface StackProject {
  tools: string[]
  scaffold: Record<string, string>
  pasted?: string[]
  install?: string[][]
  keys?: (run: StackRun) => Record<string, string>
  rewrite?: (path: string, code: string, run: StackRun) => string
  prepare?: (run: StackRun) => Promise<void>
  start?: (run: StackRun) => string[]
  ready?: string
  env?: (run: StackRun) => Record<string, string>
  check: (run: StackRun) => Promise<void>
  built?: StackBuilt
}

export interface StackBuilt {
  commands: string[][]
  asked?: boolean
  start: (run: StackRun) => string[]
  env: (run: StackRun) => Record<string, string>
  check: (run: StackRun) => Promise<void>
}
