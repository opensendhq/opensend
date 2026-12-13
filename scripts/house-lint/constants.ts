export const OXLINT_PACKAGE: string = 'oxlint@1.97.0'

export const LINTED_EXTENSION: RegExp = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/

export const HOUSE_LINT_ADVICE: string =
  'These break the house rules in AGENTS.md (rule 5: types and constants live in the trees, rule 6: ' +
  'no relative imports). Fix them now; the pre-commit gate runs the same oxlint with --deny-warnings.'

export const AS_CONST_PATTERN: RegExp = /\bas\s+const\b/g

export const AS_CONST_ADVICE: string =
  'This edit adds `as const`, which AGENTS.md rule 5 forbids. Give every constant an explicit type: ' +
  'declare the set as an interface in types/interfaces/<domain>.ts, type the constant with it ' +
  '(`export const CHART_TYPES: ChartTypes = { AREA: \'area\' }`), and derive the union from the ' +
  'interface (`export type ChartType = ChartTypes[keyof ChartTypes]`). Rewrite it now.'

export const GIT_TOPLEVEL_ARGUMENTS: string[] = ['rev-parse', '--show-toplevel']
