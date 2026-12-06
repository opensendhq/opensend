import {
  WORKER_SECRETS_BULK_COMMAND,
  WORKER_SECRETS_BUN_NODE_SHIM,
  WORKER_SECRETS_CONFIG_FLAG,
  WORKER_SECRETS_DELETE_COMMAND,
  WORKER_SECRETS_ENVIRONMENT,
  WORKER_SECRETS_ENVIRONMENT_VARIABLE,
  WORKER_SECRETS_LEFT_EMPTY,
  WORKER_SECRETS_LIST_COMMAND,
  WORKER_SECRETS_LIST_FAILED,
  WORKER_SECRETS_MISSING,
  WORKER_SECRETS_NOT_HOSTED,
  WORKER_SECRETS_PUSH_FLAG,
  WORKER_SECRETS_PUSHED,
  WORKER_SECRETS_REMOVED,
  WORKER_SECRETS_USAGE,
  WORKER_SECRETS_WRANGLER,
  WORKER_SECRETS_WRONG_ENVIRONMENT,
  workerSecretsUnlisted,
} from '#api/constants/worker-secrets'
import {
  workerSecretPlan,
  workerSecretSync,
  workerSecretTarget,
  workerSecretsNotHosted,
} from '#api/lib/dashboard/worker-secrets'
import type { WorkerSecretListed } from '#api/types/interfaces/worker-secrets'
import { spawnSync } from 'node:child_process'
import { delimiter, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const refuse = (message: string): never => {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

if (!process.argv.includes(WORKER_SECRETS_PUSH_FLAG)) refuse(WORKER_SECRETS_USAGE)

if (process.env[WORKER_SECRETS_ENVIRONMENT_VARIABLE] !== WORKER_SECRETS_ENVIRONMENT) {
  refuse(WORKER_SECRETS_WRONG_ENVIRONMENT)
}

const target = workerSecretTarget(process.argv)
const config = [WORKER_SECRETS_CONFIG_FLAG, target.config]
const plan = workerSecretPlan(process.env, target.table)

if (plan.missing.length > 0) refuse(`${WORKER_SECRETS_MISSING} ${plan.missing.join(', ')}`)

const notHosted = workerSecretsNotHosted(process.env, target)

if (notHosted.length > 0) refuse(`${WORKER_SECRETS_NOT_HOSTED} ${notHosted.join(', ')}`)

const workerFolder = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const wrangler = resolve(workerFolder, WORKER_SECRETS_WRANGLER)
const onNode = {
  ...process.env,
  PATH: (process.env.PATH ?? '')
    .split(delimiter)
    .filter((entry) => !WORKER_SECRETS_BUN_NODE_SHIM.test(entry))
    .join(delimiter),
}

const namesOf = (text: string): string[] | null => {
  try {
    return (JSON.parse(text) as WorkerSecretListed[]).map((secret) => secret.name)
  } catch {
    return null
  }
}

const listing = spawnSync(wrangler, [...WORKER_SECRETS_LIST_COMMAND, ...config], {
  cwd: workerFolder,
  env: onNode,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'inherit'],
})
const present = listing.status === 0 ? namesOf(listing.stdout) : null

const sent = spawnSync(wrangler, [...WORKER_SECRETS_BULK_COMMAND, ...config], {
  cwd: workerFolder,
  env: onNode,
  input: JSON.stringify(plan.values),
  stdio: ['pipe', 'inherit', 'inherit'],
})

if (sent.status !== 0) process.exit(sent.status ?? 1)

console.log(`${WORKER_SECRETS_PUSHED} ${Object.keys(plan.values).join(', ')}`)
if (plan.empty.length > 0) console.log(`${WORKER_SECRETS_LEFT_EMPTY} ${plan.empty.join(', ')}`)

if (present === null) console.log(WORKER_SECRETS_LIST_FAILED)

const sync = workerSecretSync(process.env, present ?? [], target.table)

for (const name of sync.remove) {
  const removed = spawnSync(wrangler, [...WORKER_SECRETS_DELETE_COMMAND, name, ...config], {
    cwd: workerFolder,
    env: onNode,
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  if (removed.status !== 0) process.exit(removed.status ?? 1)
}

if (sync.remove.length > 0) console.log(`${WORKER_SECRETS_REMOVED} ${sync.remove.join(', ')}`)
if (sync.unlisted.length > 0) {
  console.log(`${workerSecretsUnlisted(target.config)} ${sync.unlisted.join(', ')}`)
}
