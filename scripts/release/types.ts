export interface ReleaseOnlys {
  SDK: 'sdk'
  CLI: 'cli'
  PYTHON: 'python'
  RUBY: 'ruby'
  GO: 'go'
  PHP: 'php'
  LARAVEL: 'laravel'
  JAVA: 'java'
  DOTNET: 'dotnet'
  RUST: 'rust'
  SERVER: 'server'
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
  laravel: ReleaseTrack
  java: ReleaseTrack
  dotnet: ReleaseTrack
  rust: ReleaseTrack
  server: ReleaseTrack
  securityExpires: string
}

export interface ReleaseStep {
  label: string
  command: string[]
  folder: string
  env?: Record<string, string>
}

export interface ReleaseTagged {
  tag: string
  name: string
  part: ReleaseOnly | null
}

export interface ReleasePhpManifest {
  name?: string
}

export interface ReleaseLaravelManifest {
  name?: string
  'require-dev'?: Record<string, string>
  'autoload-dev'?: Record<string, Record<string, string>>
}

export interface ReleasePacked {
  sdk: string | null
  cli: string | null
  python: string[]
  ruby: string[]
  go: string[]
  php: string[]
  laravel: string[]
  java: string[]
  dotnet: string[]
  rust: string[]
  server: string | null
}
