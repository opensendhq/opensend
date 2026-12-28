import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'

export const docsScopesOf = ({
  scope,
  alsoNeeds,
}: Pick<DashboardDocsMethodSummary, 'scope' | 'alsoNeeds'>): string[] =>
  alsoNeeds ? [scope, alsoNeeds] : [scope]
