export interface ReleaseOnlys {
  SDK: 'sdk'
  CLI: 'cli'
}

export type ReleaseOnly = ReleaseOnlys[keyof ReleaseOnlys]

export interface ReleaseTrack {
  code: string
  entry: string | null
  published: string | null
}

export interface ReleaseState {
  sdk: ReleaseTrack
  cli: ReleaseTrack
  securityExpires: string
}

export interface ReleaseStep {
  label: string
  command: string[]
  folder: string
  env?: Record<string, string>
}

export interface ReleasePacked {
  sdk: string | null
  cli: string | null
}
