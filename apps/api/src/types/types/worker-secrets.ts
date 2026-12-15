import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { WorkerSecretFates } from '#api/types/interfaces/worker-secrets'
import type { AdminSecretName } from '#api/types/types/admin'

export type WorkerSecretFate = WorkerSecretFates[keyof WorkerSecretFates]

export type WorkerSecretName = keyof Omit<DashboardEnv, 'DB' | 'FILES' | 'KEY_REQUESTS'>

export type AdminOnlySecretName = Exclude<AdminSecretName, WorkerSecretName>

export type ApiOnlySecretName = Exclude<WorkerSecretName, AdminSecretName>

export type WorkerSecretTable = Record<WorkerSecretName, WorkerSecretFate> &
  Record<AdminOnlySecretName, WorkerSecretFates['NEVER']>

export type AdminWorkerSecretTable = Record<AdminSecretName, WorkerSecretFate> &
  Record<ApiOnlySecretName, WorkerSecretFates['NEVER']>

export type WorkerSecretFateTable = Record<string, WorkerSecretFate>

export type WorkerSecretSource = Record<string, string | undefined>

export type WorkerSecretValues = Record<string, string>
