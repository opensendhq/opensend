export interface ReleaseOnlys {
  SDK: 'sdk'
  CLI: 'cli'
  PYTHON: 'python'
  RUBY: 'ruby'
  GO: 'go'
  PHP: 'php'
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
  python: ReleaseTrack
  ruby: ReleaseTrack
  go: ReleaseTrack
  php: ReleaseTrack
  securityExpires: string
}

export interface ReleaseStep {
  label: string
  command: string[]
  folder: string
  env?: Record<string, string>
}

export interface ReleasePhpManifest {
  name?: string
}

export interface ReleasePacked {
  sdk: string | null
  cli: string | null
  python: string[]
  ruby: string[]
  go: string[]
  php: string[]
}
