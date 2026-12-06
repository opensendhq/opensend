import { ADMIN_ROLE_CONFIG, ADMIN_ROLE_MESSAGES } from '#api/constants/admin-role'
import {
  WORKER_SECRETS_BUN_NODE_SHIM,
  WORKER_SECRETS_ENVIRONMENT,
  WORKER_SECRETS_ENVIRONMENT_VARIABLE,
  WORKER_SECRETS_WRANGLER,
} from '#api/constants/worker-secrets'
import {
  adminRoleArguments,
  adminRoleRequest,
  adminRoleRowsOf,
  adminRoleTargetOf,
  runAdminRole,
} from '#api/lib/admin/role'
import type { AdminRoleAccount } from '#api/types/interfaces/admin-role'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { delimiter, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const refuse = (message: string): never => {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

const request = adminRoleRequest(process.argv.slice(2)) ?? refuse(ADMIN_ROLE_MESSAGES.USAGE)

if (request.prod && process.env[WORKER_SECRETS_ENVIRONMENT_VARIABLE] !== WORKER_SECRETS_ENVIRONMENT) {
  refuse(ADMIN_ROLE_MESSAGES.NOT_PROD)
}

const workerFolder = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const wrangler = resolve(workerFolder, WORKER_SECRETS_WRANGLER)
const target =
  adminRoleTargetOf(readFileSync(resolve(workerFolder, ADMIN_ROLE_CONFIG), 'utf8'), request.prod) ??
  refuse(ADMIN_ROLE_MESSAGES.NO_DATABASE)
const onNode = {
  ...process.env,
  PATH: (process.env.PATH ?? '')
    .split(delimiter)
    .filter((entry) => !WORKER_SECRETS_BUN_NODE_SHIM.test(entry))
    .join(delimiter),
}

const query = async (sql: string): Promise<AdminRoleAccount[]> => {
  const asked = spawnSync(wrangler, adminRoleArguments(target, sql), {
    cwd: workerFolder,
    env: onNode,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const rows = asked.status === 0 ? adminRoleRowsOf(asked.stdout) : null
  return rows ?? refuse(ADMIN_ROLE_MESSAGES.QUERY_FAILED)
}

process.exitCode = await runAdminRole(request, query, console.log)
