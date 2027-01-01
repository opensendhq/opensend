import type { DashboardLetterFileProblems } from '#api/types/interfaces/dashboard-letters'

export type DashboardLetterFileProblem =
  DashboardLetterFileProblems[keyof DashboardLetterFileProblems]
