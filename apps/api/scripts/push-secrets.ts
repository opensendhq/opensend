import {
  WORKER_SECRETS_COMMAND,
  WORKER_SECRETS_ENVIRONMENT,
  WORKER_SECRETS_ENVIRONMENT_VARIABLE,
  WORKER_SECRETS_LEFT_EMPTY,
  WORKER_SECRETS_MISSING,
  WORKER_SECRETS_PUSH_FLAG,
  WORKER_SECRETS_PUSHED,
  WORKER_SECRETS_USAGE,
  WORKER_SECRETS_WRANGLER,
  WORKER_SECRETS_WRONG_ENVIRONMENT,
} from '#api/constants/worker-secrets'
import { workerSecretPlan } from '#api/lib/dashboard/worker-secrets'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const refuse = (message: string): never => {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

if (!process.argv.includes(WORKER_SECRETS_PUSH_FLAG)) refuse(WORKER_SECRETS_USAGE)

if (process.env[WORKER_SECRETS_ENVIRONMENT_VARIABLE] !== WORKER_SECRETS_ENVIRONMENT) {
  refuse(WORKER_SECRETS_WRONG_ENVIRONMENT)
}

const plan = workerSecretPlan(process.env)

if (plan.missing.length > 0) refuse(`${WORKER_SECRETS_MISSING} ${plan.missing.join(', ')}`)

const workerFolder = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const sent = spawnSync(resolve(workerFolder, WORKER_SECRETS_WRANGLER), WORKER_SECRETS_COMMAND, {
  cwd: workerFolder,
  input: JSON.stringify(plan.values),
  stdio: ['pipe', 'inherit', 'inherit'],
})

if (sent.status !== 0) process.exit(sent.status ?? 1)

console.log(`${WORKER_SECRETS_PUSHED} ${Object.keys(plan.values).join(', ')}`)
if (plan.empty.length > 0) console.log(`${WORKER_SECRETS_LEFT_EMPTY} ${plan.empty.join(', ')}`)
