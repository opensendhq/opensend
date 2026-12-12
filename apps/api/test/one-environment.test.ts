import { describe, expect, test } from 'bun:test'
import { ADMIN_ROLE_TRAILING_COMMA } from '#api/constants/admin-role'
import { readFileSync } from 'node:fs'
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
})
