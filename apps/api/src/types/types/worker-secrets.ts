import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { WorkerSecretFates } from '#api/types/interfaces/worker-secrets'

export type WorkerSecretFate = WorkerSecretFates[keyof WorkerSecretFates]

export type WorkerSecretName = keyof Omit<DashboardEnv, 'DB' | 'FILES'>

export type WorkerSecretTable = Record<WorkerSecretName, WorkerSecretFate>

export type WorkerSecretSource = Record<string, string | undefined>

export type WorkerSecretValues = Record<string, string>
