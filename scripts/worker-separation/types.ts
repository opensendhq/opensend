import type { DiagnosticWithLocation } from 'typescript'

export interface SeparationRuleNames {
  ADMIN_ONLY: 'admin-only'
  PRODUCT_ONLY: 'product-only'
  TOOL_ONLY: 'tool-only'
  UNFOLLOWED: 'unfollowed'
  CONFIG: 'config'
  SCRIPT: 'script'
  FLOOR: 'floor'
  SHARED: 'shared'
  BUNDLE: 'bundle'
}

export type SeparationRuleName = SeparationRuleNames[keyof SeparationRuleNames]

export interface SeparationSides {
  ADMIN: 'admin'
  PRODUCT: 'product'
}

export type SeparationSide = SeparationSides[keyof SeparationSides]

export interface SeparationAdminLabels {
  CODE: string
  ROUTES: string
  ENTRY: string
  TABLES: string
  CONSTANTS: string
  TYPES: string
  TESTING: string
  PANEL: string
  NAME: string
}

export interface SeparationProductLabels {
  ENTRY: string
  ROUTERS: string
  TRPC: string
  TABLES: string
  CODE: string
  SERVER: string
  CLIENT: string
}

export interface SeparationToolLabels {
  ROLE: string
  APP_SCRIPTS: string
  REPOSITORY_SCRIPTS: string
}

export interface SeparationRule {
  label: string
  pattern: RegExp
}

export interface SeparationSharedFile {
  file: string
  reason: string
}

export interface SeparationFloor {
  worker: string
  least: number
  files: string[]
}

export interface SeparationRuleSet {
  expected: string[]
  admin: string[]
  adminOnly: SeparationRule[]
  productOnly: SeparationRule[]
  toolOnly: SeparationRule[]
  sharedWithProduct: SeparationSharedFile[]
  sharedWithAdmin: SeparationSharedFile[]
  floors: SeparationFloor[]
}

export interface SeparationUnreadKey {
  key: string
  why: string
}

export interface SeparationReasons {
  ALIAS_MISSING: string
  PATH_MISSING: string
  PATHS_MISSING: string
  SUBPATH_MISSING: string
  SUBPATH_UNKNOWN: string
  WORKSPACE_MISSING: string
  LINKED_MISSING: string
  PACKAGE_MISSING: string
  DYNAMIC: string
  REQUIRE: string
  CREATE_REQUIRE: string
  GLOB: string
  UNPARSED: string
  UNREADABLE: string
  OUTSIDE: string
  TSCONFIG_UNPARSED: string
  TSCONFIG_EXTENDS_MISSING: string
  TSCONFIG_INHERITS: string
}

export interface SeparationMessages {
  ROOT: string
  NO_CONFIGS: string
  EXPECTED_MISSING: string
  UNEXPECTED: string
  UNPARSED: string
  NO_NAME: string
  SAME_NAME: string
  NO_MAIN: string
  MAIN_UNREAD: string
  ENV_SECTION: string
  ADMIN_BREACH: string
  PRODUCT_BREACH: string
  TOOL_BREACH: string
  OTHER_SIDE_PACKAGE: string
  ALIAS_ROOT: string
  MORE_IMPORTS: string
  FLOOR_UNWALKED: string
  FLOOR_MISSED: string
  FLOOR_FEW: string
  SHARED_MISSING: string
  SHARED_UNREACHED: string
  SHARED_UNBUNDLED: string
  SHARED_UNRULED: string
  SHARED_NO_REASON: string
  SCRIPT_CONFIG: string
  SCRIPT_FLAG: string
  SCRIPT_UNPARSED: string
  SCRIPT_NONE: string
  BUNDLE_UNREACHED: string
  BUNDLE_UNBUILT: string
  BUNDLE_UNREAD: string
  BUNDLE_NO_DRY_RUN: string
  BUNDLE_NO_WRANGLER: string
  NONE_WALKED: string
  WALKED: string
  COMPARED: string
  STATIC: string
  PROBLEM: string
  PROBLEMS: string
  PASSED: string
  FAILED: string
  CRASHED: string
  USAGE: string
}

export interface SeparationListHeadings {
  ADMIN_ONLY: string
  SHARED_WITH_ADMIN: string
  SHARED_WITH_PRODUCT: string
}

export interface SeparationBundlePlaceholders {
  CONFIG: '{config}'
  FOLDER: '{folder}'
  ASSETS: '{assets}'
}

export interface SeparationParsed {
  value: unknown
  problem: string | null
}

export interface SeparationParsedSource {
  parseDiagnostics?: readonly DiagnosticWithLocation[]
}

export interface SeparationManifest {
  name?: string
  main?: string
  module?: string
  exports?: unknown
  imports?: Record<string, unknown>
  workspaces?: string[]
  scripts?: Record<string, string>
}

export interface SeparationTsconfigOptions {
  baseUrl?: string
  paths?: Record<string, string[]>
}

export interface SeparationTsconfigFile {
  extends?: string | string[]
  compilerOptions?: SeparationTsconfigOptions
}

export interface SeparationTsconfig {
  file: string
  baseUrl: string | null
  paths: Record<string, string[]>
  problem: string | null
}

export interface SeparationWorkerConfig {
  file: string
  path: string
  folder: string
  name: string
  main: string | null
  alias: Record<string, string>
  assets: boolean
  unread: string[]
}

export interface SeparationEntry {
  file: string
  from: string | null
}

export interface SeparationImport {
  specifier: string
  problem: string | null
}

export interface SeparationResolution {
  file: string | null
  name: string | null
  problem: string | null
}

export interface SeparationUnfollowed {
  file: string
  specifier: string
  reason: string
}

export interface SeparationWalk {
  files: Map<string, string | null>
  imports: Map<string, string[]>
  packages: Set<string>
  unfollowed: SeparationUnfollowed[]
}

export interface SeparationShared {
  root: string
  packages: Record<string, string>
  tsconfigs: Map<string, SeparationTsconfig | null>
  sources: Map<string, SeparationImport[]>
}

export interface SeparationSetup extends SeparationShared {
  folder: string
  alias: Record<string, string>
}

export interface SeparationWorker {
  name: string
  config: SeparationWorkerConfig
  side: SeparationSide
  walk: SeparationWalk
}

export interface SeparationScope {
  name: SeparationRuleName
  breach: string
  rules: SeparationRule[]
  own: SeparationRule[]
  shared: SeparationSharedFile[]
  folders: string[]
}

export interface SeparationProblem {
  worker: string
  rule: SeparationRuleName
  file: string
  detail: string
  chain: string
}

export interface SeparationReport {
  root: string
  workers: SeparationWorker[]
  problems: SeparationProblem[]
}

export interface SeparationMetafileImport {
  path: string
}

export interface SeparationMetafileInput {
  imports?: SeparationMetafileImport[]
}

export interface SeparationMetafile {
  inputs: Record<string, SeparationMetafileInput>
}

export interface SeparationBuild {
  code: number | null
  output: string
  metafile: SeparationMetafile | null
}

export interface SeparationBundle {
  worker: string
  compared: boolean
  held: string[]
}

export interface SeparationComparison {
  bundles: SeparationBundle[]
  problems: SeparationProblem[]
}

export interface SeparationOptions {
  root: string
  static: boolean
  list: boolean
}

export interface SeparationScriptCommand {
  configs: string[]
  extras: string[]
  ships: boolean
}

export interface SeparationFixtureFile {
  path: string
  text: string
}

export interface SeparationFixtureLink {
  path: string
  target: string
}

export interface SeparationFixtureCase {
  name: string
  files: SeparationFixtureFile[]
  removed: string[]
  links: SeparationFixtureLink[]
  expected: SeparationProblem[]
}

export interface SeparationRulesCase {
  name: string
  rules: SeparationRuleSet
  expected: SeparationProblem[]
}

export interface SeparationScriptSample {
  script: string
  commands: SeparationScriptCommand[]
}

export interface SeparationRun {
  code: number
  lines: string[]
}

export interface SeparationFixtureAt {
  API_ENTRY: string
  ADMIN_ENTRY: string
  EXTRA: string
  ADMIN_EXTRA: string
  ACCESS: string
  ACCESS_KEYS: string
  ADMIN_CONSTANTS: string
  LOG: string
  GROUP: string
  STORE: string
  AUTH: string
  SCHEMA: string
  TRPC: string
  PLATFORM: string
  API_CONFIG: string
  ADMIN_CONFIG: string
  API_MANIFEST: string
  API_TSCONFIG: string
  WEB_ENTRY: string
  WEB_CONFIG: string
  WEB_MANIFEST: string
  PANEL_ENTRY: string
  PANEL_CONFIG: string
}

export interface SeparationRuleSamples {
  ADMIN: string[]
  PRODUCT: string[]
  NEITHER: string[]
  TOOL: string[]
}

export interface SeparationRuleSample {
  id: string
  inProduct: boolean
  inAdmin: boolean
}

export interface SeparationPinned {
  expected: string[]
  admin: string[]
  sharedWithProduct: string[]
  sharedWithAdmin: string[]
  gitList: string[]
  bundleArgs: string[]
}
