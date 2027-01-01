import type { DashboardLetterFileProblem } from '#api/types/types/dashboard-letters'

export interface DashboardLetterFileProblems {
  UNREACHED: 'unreached'
  TOO_LARGE: 'too_large'
}

export interface DashboardLetterAddress {
  email: string
  name?: string
}

export interface DashboardLetterFile {
  filename: string
  contentType: string | null
  contentId: string | null
  content: string
}

export interface DashboardHeaderRules {
  fitting: (name: string, written: string) => string | null
  most: number
  bytes?: number
}

export interface DashboardLetterFilesRead {
  files: DashboardLetterFile[]
  problem: DashboardLetterFileProblem | null
}
