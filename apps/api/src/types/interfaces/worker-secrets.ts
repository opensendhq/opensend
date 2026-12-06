import type { WorkerSecretFateTable, WorkerSecretValues } from '#api/types/types/worker-secrets'

export interface WorkerSecretFates {
  REQUIRED: 'required'
  OPTIONAL: 'optional'
  NEVER: 'never'
}

export interface WorkerSecretPlan {
  values: WorkerSecretValues
  missing: string[]
  empty: string[]
}

export interface WorkerSecretSync {
  remove: string[]
  unlisted: string[]
}

export interface WorkerSecretListed {
  name: string
  type: string
}

export interface WorkerSecretTarget {
  config: string
  table: WorkerSecretFateTable
  hosted: string[]
}

export interface WorkerSecretTargets {
  API: WorkerSecretTarget
  ADMIN: WorkerSecretTarget
}
