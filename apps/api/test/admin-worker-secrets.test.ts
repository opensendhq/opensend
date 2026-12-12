import { describe, expect, test } from 'bun:test'

import {
  ADMIN_WORKER_SECRETS,
  WORKER_SECRET_FATES,
  WORKER_SECRET_TARGETS,
  WORKER_SECRETS,
} from '#api/constants/worker-secrets'
import {
  workerSecretPlan,
  workerSecretSync,
  workerSecretTarget,
  workerSecretsNotHosted,
} from '#api/lib/dashboard/worker-secrets'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ADMIN_ONLY = ['ADMIN_APP_URL', 'ADMIN_API_URL', 'ADMIN_AUTH_SECRET']
const MAIL = ['NEXTMAIL_API_KEY', 'NEXTMAIL_API_URL', 'MAIL_FROM', 'SUPPORT_EMAIL', 'APP_URL']
const BILLING = ['POLAR_ACCESS_TOKEN', 'POLAR_SERVER']

const HOSTED = {
  ADMIN_APP_URL: 'https://adm.example.com',
  ADMIN_API_URL: 'https://api-adm.example.com',
  ADMIN_AUTH_SECRET: 'an-admin-secret',
}

const API_HOSTED = {
  AUTH_SECRET: 'a-secret',
  API_URL: 'https://api.example.com',
  APP_URL: 'https://example.com',
  COOKIE_DOMAIN: 'example.com',
}

const namesWith = (table: Record<string, string>, fate: string): string[] =>
  Object.entries(table)
    .filter(([, held]) => held === fate)
    .map(([name]) => name)

const everything = (): Record<string, string> =>
  Object.fromEntries(
    [...Object.keys(WORKER_SECRETS), ...Object.keys(ADMIN_WORKER_SECRETS)].map((name) => [name, 'on']),
  )

describe('the values the admin Worker is sent', () => {
  test('the three admin values are required, the mail and Polar read values optional, and everything else never', () => {
    expect(namesWith(ADMIN_WORKER_SECRETS, WORKER_SECRET_FATES.REQUIRED)).toEqual(ADMIN_ONLY)
    expect(namesWith(ADMIN_WORKER_SECRETS, WORKER_SECRET_FATES.OPTIONAL)).toEqual([...MAIL, ...BILLING])
    const never = namesWith(ADMIN_WORKER_SECRETS, WORKER_SECRET_FATES.NEVER)
    expect(never).toContain('AUTH_DEV_CODES')
    expect(never).toContain('AUTH_SECRET')
    expect(never).toContain('DASHBOARD_DEMO')
    const known = new Set([...ADMIN_ONLY, ...MAIL, ...BILLING, 'AUTH_DEV_CODES'])
    const rest = Object.keys(WORKER_SECRETS).filter((name) => !known.has(name))
    expect(never.toSorted()).toEqual(['AUTH_DEV_CODES', ...rest].toSorted())
    expect(Object.keys(ADMIN_WORKER_SECRETS).toSorted()).toEqual(Object.keys(WORKER_SECRETS).toSorted())
  })

  test('names every required value that is empty and sends nothing in its place', () => {
    const plan = workerSecretPlan({ ADMIN_AUTH_SECRET: 'a-secret', ADMIN_API_URL: '' }, ADMIN_WORKER_SECRETS)

    expect(plan.missing).toEqual(['ADMIN_APP_URL', 'ADMIN_API_URL'])
    expect(plan.values).toEqual({ ADMIN_AUTH_SECRET: 'a-secret' })
  })

  test('sends a mail value only while it is set', () => {
    const plan = workerSecretPlan(
      { ...HOSTED, NEXTMAIL_API_KEY: 'key', MAIL_FROM: '' },
      ADMIN_WORKER_SECRETS,
    )

    expect(plan.missing).toEqual([])
    expect(plan.values).toEqual({ ...HOSTED, NEXTMAIL_API_KEY: 'key' })
    expect(plan.empty).toEqual(['NEXTMAIL_API_URL', 'MAIL_FROM', 'SUPPORT_EMAIL', 'APP_URL', ...BILLING])
  })

  test('with every name set, it gets its own ten and nothing else of the product', () => {
    const plan = workerSecretPlan(everything(), ADMIN_WORKER_SECRETS)

    expect(Object.keys(plan.values)).toEqual([...ADMIN_ONLY, ...MAIL, ...BILLING])
    for (const name of ['AUTH_SECRET', 'AUTH_DEV_CODES', 'POLAR_WEBHOOK_SECRET', 'GOOGLE_CLIENT_SECRET']) {
      expect(plan.values[name]).toBeUndefined()
    }
  })

  test('sends nothing the table does not list', () => {
    const plan = workerSecretPlan(
      { ...HOSTED, HOME: 'a-folder', ENVLESS_TOKEN: 'a-token', CLOUDFLARE_ADMIN_TOKEN: 'a-token' },
      ADMIN_WORKER_SECRETS,
    )

    expect(plan.values).toEqual(HOSTED)
  })

  test('removes what never belongs on it and what was emptied, and keeps its required values', () => {
    const sync = workerSecretSync(
      { ...HOSTED, ADMIN_API_URL: '', MAIL_FROM: '', AUTH_SECRET: 'a-secret', AUTH_DEV_CODES: 'on' },
      ['ADMIN_API_URL', 'ADMIN_AUTH_SECRET', 'MAIL_FROM', 'AUTH_SECRET', 'AUTH_DEV_CODES', 'POLAR_ACCESS_TOKEN', 'ADMIN_EMAILS'],
      ADMIN_WORKER_SECRETS,
    )

    expect(sync.remove).toEqual(['MAIL_FROM', 'AUTH_SECRET', 'AUTH_DEV_CODES', 'POLAR_ACCESS_TOKEN'])
    expect(sync.unlisted).toEqual(['ADMIN_EMAILS'])
  })
})

describe('the API Worker and the admin values', () => {
  test('the API Worker never gets one of the three admin values', () => {
    for (const name of ADMIN_ONLY) {
      expect(WORKER_SECRETS[name as keyof typeof WORKER_SECRETS]).toBe(WORKER_SECRET_FATES.NEVER)
    }
    const plan = workerSecretPlan({ ...everything(), ...API_HOSTED, ...HOSTED })

    for (const name of ADMIN_ONLY) expect(plan.values[name]).toBeUndefined()
    expect(plan.values.AUTH_SECRET).toBe('a-secret')
    expect(plan.missing).toEqual([])
  })

  test('the push takes an admin value off the API Worker, set in envless or not', () => {
    const sync = workerSecretSync({ ...API_HOSTED, ...HOSTED }, [...ADMIN_ONLY, 'AUTH_SECRET'])

    expect(sync.remove).toEqual(ADMIN_ONLY)
    expect(sync.unlisted).toEqual([])
  })

  test('with no table named, the plan is the one of the API Worker', () => {
    expect(workerSecretPlan({ ...API_HOSTED, ...HOSTED }).values).toEqual(API_HOSTED)
    expect(workerSecretPlan({ ...API_HOSTED, ...HOSTED }, WORKER_SECRETS).values).toEqual(API_HOSTED)
  })
})

describe('which Worker a push goes to', () => {
  const read = (file: string): string => readFileSync(join(import.meta.dir, '..', file), 'utf8')

  test('no Worker is sent a list of admins: who is an admin is a flag on the account', () => {
    const gone = 'ADMIN_' + 'EMAILS'
    expect(Object.keys(WORKER_SECRETS)).not.toContain(gone)
    expect(Object.keys(ADMIN_WORKER_SECRETS)).not.toContain(gone)
    for (const file of [
      'src/types/interfaces/admin.ts',
      'src/constants/admin.ts',
      'src/constants/worker-secrets.ts',
      'src/lib/admin/auth.ts',
      'src/lib/admin/accounts.ts',
      'src/lib/admin/emails.ts',
      '../../scripts/dev-admin-api.sh',
    ]) {
      expect(read(file)).not.toContain(gone)
    }
  })

  test('each Worker has its own table and its own config, chosen together', () => {
    expect(WORKER_SECRET_TARGETS.API).toEqual({
      config: 'wrangler.dashboard.jsonc',
      table: WORKER_SECRETS,
      hosted: [],
    })
    expect(WORKER_SECRET_TARGETS.ADMIN).toEqual({
      config: 'wrangler.admin.jsonc',
      table: ADMIN_WORKER_SECRETS,
      hosted: ['ADMIN_APP_URL', 'ADMIN_API_URL'],
    })
    expect(WORKER_SECRET_TARGETS.API.table).toBe(WORKER_SECRETS)
    expect(WORKER_SECRET_TARGETS.ADMIN.table).toBe(ADMIN_WORKER_SECRETS)
  })

  test('only the admin flag names the admin Worker', () => {
    expect(workerSecretTarget(['bun', 'push-secrets.ts', '--push'])).toBe(WORKER_SECRET_TARGETS.API)
    expect(workerSecretTarget([])).toBe(WORKER_SECRET_TARGETS.API)
    expect(workerSecretTarget(['--push', 'admin'])).toBe(WORKER_SECRET_TARGETS.API)
    expect(workerSecretTarget(['--push', '--Admin'])).toBe(WORKER_SECRET_TARGETS.API)
    expect(workerSecretTarget(['bun', 'push-secrets.ts', '--push', '--admin'])).toBe(
      WORKER_SECRET_TARGETS.ADMIN,
    )
  })

  test('the admin Worker is never sent an address that would switch its Access check off', () => {
    const admin = WORKER_SECRET_TARGETS.ADMIN
    const local = [
      'http://localhost:3333',
      'http://127.0.0.1:3333',
      'http://[::1]:3333',
      'http://adm.example.com',
      'adm.example.com',
      'not an address',
    ]
    for (const address of local) {
      expect(workerSecretsNotHosted({ ...HOSTED, ADMIN_APP_URL: address }, admin)).toEqual(['ADMIN_APP_URL'])
      expect(workerSecretsNotHosted({ ...HOSTED, ADMIN_API_URL: address }, admin)).toEqual(['ADMIN_API_URL'])
    }
    expect(workerSecretsNotHosted(HOSTED, admin)).toEqual([])
    expect(workerSecretsNotHosted({ ...HOSTED, ADMIN_APP_URL: '' }, admin)).toEqual([])
    expect(workerSecretPlan({ ...HOSTED, ADMIN_APP_URL: '' }, admin.table).missing).toEqual(['ADMIN_APP_URL'])
    expect(workerSecretsNotHosted({ ...API_HOSTED, APP_URL: 'http://localhost:1111' }, WORKER_SECRET_TARGETS.API)).toEqual([])
    const script = read('scripts/push-secrets.ts')
    const refusal = script.indexOf('refuse(`${WORKER_SECRETS_NOT_HOSTED}')
    expect(refusal).toBeGreaterThan(0)
    expect(refusal).toBeLessThan(script.indexOf('spawnSync(wrangler'))
  })

  test('the two configs name two Workers', () => {
    const nameIn = (file: string): string => /"name":\s*"([^"]+)"/.exec(read(file))?.[1] ?? ''
    const api = nameIn(WORKER_SECRET_TARGETS.API.config)
    const admin = nameIn(WORKER_SECRET_TARGETS.ADMIN.config)
    expect(api.length).toBeGreaterThan(0)
    expect(admin).toBe(`${api}-admin`)
  })

  test('the script syncs with the table and the config of the Worker it was pointed at', () => {
    const script = read('scripts/push-secrets.ts')
    expect(script).toContain('const target = workerSecretTarget(process.argv)')
    expect(script).toContain('workerSecretPlan(process.env, target.table)')
    expect(script).toContain('workerSecretSync(process.env, present ?? [], target.table)')
    expect(script).toContain('const config = [WORKER_SECRETS_CONFIG_FLAG, target.config]')
    expect(script.match(/\.\.\.config\]/g)).toHaveLength(3)
    expect(script).not.toContain('wrangler.dashboard.jsonc')
    expect(script).not.toContain('wrangler.admin.jsonc')
  })
})
