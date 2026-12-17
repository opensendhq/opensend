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

export type ReleaseLanguage = Exclude<ReleaseOnly, ReleaseOnlys['SDK'] | ReleaseOnlys['CLI'] | ReleaseOnlys['SERVER']>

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
  input?: string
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

export type ReleaseRun = (step: ReleaseStep, base: string) => string

export type ReleaseSign = (file: string) => void

export type ReleaseServed = boolean | null

export interface ReleaseToken {
  name: string
  where: string
}

export interface ReleaseEnvlessEntry {
  name?: string
  slug?: string
}

export interface ReleaseNpmUser {
  username?: string
}

export interface ReleaseNpmConfig {
  user: string
  anonymous: string
}

export interface ReleaseRepository {
  url: string
  copy: string
  version: string
}

export interface ReleaseNpmDocument {
  versions?: Record<string, unknown>
}

export interface ReleasePypiDocument {
  releases?: Record<string, unknown[]>
}

export interface ReleaseNugetIndex {
  versions?: string[]
}

export interface ReleaseCrateLine {
  vers?: string
}

export interface ReleasePackagistVersion {
  version?: string
}

export interface ReleasePackagistDocument {
  packages?: Record<string, ReleasePackagistVersion[]>
}

export interface ReleaseCentralStates {
  PENDING: 'PENDING'
  VALIDATING: 'VALIDATING'
  VALIDATED: 'VALIDATED'
  PUBLISHING: 'PUBLISHING'
  PUBLISHED: 'PUBLISHED'
  FAILED: 'FAILED'
}

export type ReleaseCentralState = ReleaseCentralStates[keyof ReleaseCentralStates]

export interface ReleaseCentralStatus {
  deploymentState?: ReleaseCentralState
  errors?: unknown
}

export interface ReleaseOutcome {
  part: ReleaseOnly
  version: string
  line: string
}
