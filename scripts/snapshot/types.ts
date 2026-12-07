export interface SnapshotCandidate {
  path: string
  why: string
}

export interface SnapshotInput {
  root: string
  commit: string
  pushed: string
  out: string
  include: string[]
}

export interface SnapshotVersion {
  name: string
  version: string
}

export interface SnapshotResult {
  done: boolean
  problem: string
  commit: string
  out: string
  files: number
  left: SnapshotCandidate[]
  kept: SnapshotCandidate[]
  secrets: string[]
  versions: SnapshotVersion[]
}

export interface SnapshotVersionSource {
  name: string
  file: string
  constant: string
}

export interface SnapshotRun {
  code: number
  out: string
}

export interface SnapshotProblems {
  unknown: string
  unpushed: string
  inside: string
  taken: string
  include: (path: string) => string
  export: string
  secrets: string
}

export interface SnapshotTestRepository {
  root: string
  first: string
}
