import { describe, expect, test } from 'bun:test'
import { ADMIN_ROLE_TRAILING_COMMA } from '#api/constants/admin-role'
import { WORKER_SECRETS_BUN_NODE_SHIM } from '#api/constants/worker-secrets'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const API_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = join(API_ROOT, '..', '..')

const configOf = (file: string) =>
  JSON.parse(readFileSync(join(API_ROOT, file), 'utf8').replaceAll(ADMIN_ROLE_TRAILING_COMMA, '$1'))

describe('one environment', () => {
  test('local development binds the production database and bucket, remotely, in both Workers', () => {
    for (const file of ['wrangler.dashboard.jsonc', 'wrangler.admin.jsonc']) {
      const config = configOf(file)
      const [deployed] = config.d1_databases
      const [local] = config.env.local.d1_databases
      expect([file, local.database_name, local.database_id, local.remote]).toEqual([
        file,
        deployed.database_name,
        deployed.database_id,
        true,
      ])
    }
    const api = configOf('wrangler.dashboard.jsonc')
    const [bucket] = api.r2_buckets
    const [localBucket] = api.env.local.r2_buckets
    expect([localBucket.bucket_name, localBucket.remote]).toEqual([bucket.bucket_name, true])
  })

  test('a dev start applies no migration, hands out no sign-in code and signs wrangler in to the account', () => {
    for (const script of ['scripts/dev-dashboard-api.sh', 'scripts/dev-admin-api.sh']) {
      const text = readFileSync(join(ROOT, script), 'utf8')
      expect([script, text.includes('migrations apply'), text.includes('--local')]).toEqual([script, false, false])
      expect([script, text.includes('export AUTH_DEV_CODES=\n')]).toEqual([script, true])
      expect([script, text.includes('CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-$CLOUDFLARE_ADMIN_TOKEN}"')]).toEqual([
        script,
        true,
      ])
    }
  })

  test('wrangler starts on Node, whatever name Bun gives the folder of its own node', () => {
    const folder = mkdtempSync(join(tmpdir(), 'on-node-'))
    try {
      for (const name of ['bun-node-9749a871a', 'bun-node-501-9749a871a', 'bun-node-']) {
        const shim = join(folder, name)
        mkdirSync(shim)
        writeFileSync(join(shim, 'node'), '#!/bin/sh\necho stand-in\n')
        chmodSync(join(shim, 'node'), 0o755)
        const ran = Bun.spawnSync(['bash', join(ROOT, 'scripts/on-node.sh'), 'sh', '-c', 'command -v node || true'], {
          env: { ...process.env, PATH: `${shim}:${process.env.PATH}` },
        })
        expect([name, ran.exitCode, ran.stdout.toString().includes(name)]).toEqual([name, 0, false])
        expect([name, WORKER_SECRETS_BUN_NODE_SHIM.test(shim)]).toEqual([name, true])
      }
    } finally {
      rmSync(folder, { recursive: true, force: true })
    }
    for (const script of ['dev-dashboard-api', 'dev-admin-api', 'dev-contributor-api']) {
      const text = readFileSync(join(ROOT, 'scripts', `${script}.sh`), 'utf8')
      expect([script, text.includes('WRANGLER=("$ROOT/scripts/on-node.sh" ')]).toEqual([script, true])
    }
  })
})
