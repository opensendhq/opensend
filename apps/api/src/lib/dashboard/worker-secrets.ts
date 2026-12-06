import {
  WORKER_SECRET_FATES,
  WORKER_SECRET_TARGETS,
  WORKER_SECRETS,
  WORKER_SECRETS_ADMIN_FLAG,
  WORKER_SECRETS_HOSTED_PROTOCOL,
} from '#api/constants/worker-secrets'
import type {
  WorkerSecretPlan,
  WorkerSecretSync,
  WorkerSecretTarget,
} from '#api/types/interfaces/worker-secrets'
import type {
  WorkerSecretFateTable,
  WorkerSecretSource,
} from '#api/types/types/worker-secrets'

export const workerSecretTarget = (flags: string[]): WorkerSecretTarget =>
  flags.includes(WORKER_SECRETS_ADMIN_FLAG) ? WORKER_SECRET_TARGETS.ADMIN : WORKER_SECRET_TARGETS.API

const isHosted = (value: string): boolean => {
  try {
    return new URL(value).protocol === WORKER_SECRETS_HOSTED_PROTOCOL
  } catch {
    return false
  }
}

export const workerSecretsNotHosted = (
  source: WorkerSecretSource,
  target: WorkerSecretTarget,
): string[] => target.hosted.filter((name) => Boolean(source[name]) && !isHosted(source[name] ?? ''))

export const workerSecretPlan = (
  source: WorkerSecretSource,
  table: WorkerSecretFateTable = WORKER_SECRETS,
): WorkerSecretPlan => {
  const sendable = Object.entries(table).filter(([, fate]) => fate !== WORKER_SECRET_FATES.NEVER)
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

export const workerSecretSync = (
  source: WorkerSecretSource,
  present: string[],
  fates: WorkerSecretFateTable = WORKER_SECRETS,
): WorkerSecretSync => {
  const listed = (name: string): boolean => Object.hasOwn(fates, name)
  const removable = (name: string): boolean =>
    listed(name) &&
    (fates[name] === WORKER_SECRET_FATES.NEVER ||
      (fates[name] === WORKER_SECRET_FATES.OPTIONAL && !source[name]))

  return {
    remove: present.filter(removable),
    unlisted: present.filter((name) => !listed(name)),
  }
}
