import { WORKER_SECRETS, WORKER_SECRET_FATES } from '#api/constants/worker-secrets'
import type { WorkerSecretPlan } from '#api/types/interfaces/worker-secrets'
import type { WorkerSecretSource } from '#api/types/types/worker-secrets'

export const workerSecretPlan = (source: WorkerSecretSource): WorkerSecretPlan => {
  const sendable = Object.entries(WORKER_SECRETS).filter(
    ([, fate]) => fate !== WORKER_SECRET_FATES.NEVER,
  )
  const given = sendable.filter(([name]) => Boolean(source[name]))

  return {
    values: Object.fromEntries(given.map(([name]) => [name, source[name] ?? ''])),
    missing: sendable
      .filter(([name, fate]) => fate === WORKER_SECRET_FATES.REQUIRED && !source[name])
      .map(([name]) => name),
    empty: sendable
      .filter(([name, fate]) => fate === WORKER_SECRET_FATES.OPTIONAL && !source[name])
      .map(([name]) => name),
  }
}
