import { describe, expect, test } from 'bun:test'
import {
  ADMIN_ROLE_ADDRESS,
  ADMIN_ROLE_COMMANDS,
  ADMIN_ROLE_LIST_SQL,
  ADMIN_ROLE_MESSAGES,
} from '#api/constants/admin-role'
import {
  adminRoleAddress,
  adminRoleArguments,
  adminRoleFindSql,
  adminRoleGrantSql,
  adminRoleRequest,
  adminRoleRevokeSql,
  adminRoleRowsOf,
  adminRoleSessionsSql,
  adminRoleTargetOf,
  runAdminRole,
} from '#api/lib/admin/role'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { AdminRoleAccount } from '#api/types/interfaces/admin-role'
import { Database } from 'bun:sqlite'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const API_ROOT = join(import.meta.dir, '..')
const MIGRATIONS = join(API_ROOT, 'src/db/dashboard-migrations')
const FLAG_MIGRATION = '0030_admin_flag.sql'
const ADA = 'ada@example.test'
const GRACE = 'grace@example.test'
const NEW = 'unverified@example.test'

const world = () => {
  const db = sqliteD1()
  const insert = db.raw.query(
    'INSERT INTO auth_users (id, name, email, email_verified, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)',
  )
  insert.run('u1', 'Ada', ADA, 1, 1)
  insert.run('u2', 'Grace', GRACE, 1, 1)
  insert.run('u3', 'New', NEW, 0, 1)
  const asked: string[] = []
  const printed: string[] = []
  const query = async (sql: string): Promise<AdminRoleAccount[]> => {
    asked.push(sql)
    if (/^select/i.test(sql)) return db.raw.query(sql).all() as AdminRoleAccount[]
    db.raw.exec(sql)
    return []
  }
  const run = (...args: string[]) => {
    const request = adminRoleRequest(args)
    if (!request) throw new Error('the request was not understood')
    return runAdminRole(request, query, (line) => void printed.push(line))
  }
  const flags = (): Record<string, number> =>
    Object.fromEntries(
      (db.raw.query('SELECT email, admin FROM auth_users ORDER BY email').all() as { email: string; admin: number }[]).map(
        (row) => [row.email, row.admin],
      ),
    )
  return { db, asked, printed, run, flags }
}

describe('the admin flag in the database', () => {
  test('the migration adds the flag, off for every account that is there, and it cannot be empty', () => {
    const raw = new Database(':memory:')
    const files = readdirSync(MIGRATIONS).filter((name) => name.endsWith('.sql')).sort()
    expect(files).toContain(FLAG_MIGRATION)
    for (const file of files.filter((name) => name < FLAG_MIGRATION)) {
      raw.exec(readFileSync(join(MIGRATIONS, file), 'utf8'))
    }
    raw.exec(
      "INSERT INTO auth_users (id, name, email, email_verified, created_at, updated_at) VALUES ('u1', 'Ada', 'ada@example.test', 1, 1, 1)",
    )
    raw.exec(readFileSync(join(MIGRATIONS, FLAG_MIGRATION), 'utf8'))
    expect(raw.query('SELECT email, admin FROM auth_users').all()).toEqual([{ email: ADA, admin: 0 }])
    const column = (raw.query('PRAGMA table_info(auth_users)').all() as { name: string; notnull: number; dflt_value: string; type: string }[]).find(
      (entry) => entry.name === 'admin',
    )
    expect(column).toMatchObject({ type: 'INTEGER', notnull: 1, dflt_value: '0' })
    expect(() => raw.exec("UPDATE auth_users SET admin = NULL WHERE id = 'u1'")).toThrow()
  })

  test('the flag migration touches no admin table and no earlier migration changed', () => {
    const sql = readFileSync(join(MIGRATIONS, FLAG_MIGRATION), 'utf8')
    expect(sql).not.toContain('admin_auth_')
    expect(sql.match(/auth_users/g)?.length).toBe(4)
    expect(readFileSync(join(MIGRATIONS, '0027_admin_auth.sql'), 'utf8')).not.toContain('admin INTEGER')
  })

  test('a new account starts without the flag', () => {
    const { flags } = world()
    expect(flags()).toEqual({ [ADA]: 0, [GRACE]: 0, [NEW]: 0 })
  })

  test('changing the email of an account switches its flag off, whatever else the statement sets', () => {
    const { db, flags } = world()
    db.raw.exec('UPDATE auth_users SET admin = 1')
    db.raw.query('UPDATE auth_users SET email = ?1 WHERE email = ?2').run('ada@moved.test', ADA)
    expect(flags()).toEqual({ 'ada@moved.test': 0, [GRACE]: 1, [NEW]: 1 })
    db.raw.query('UPDATE auth_users SET email = ?1, admin = 1 WHERE email = ?2').run('Grace@Example.test', GRACE)
    expect(flags()).toMatchObject({ 'Grace@Example.test': 0 })
    db.raw.query('UPDATE auth_users SET email = ?1, admin = 1 WHERE email = ?1').run(NEW)
    expect(flags()).toMatchObject({ [NEW]: 1 })
  })

  test('changing anything but the email keeps the flag', () => {
    const { db, flags } = world()
    db.raw.exec('UPDATE auth_users SET admin = 1')
    db.raw.query("UPDATE auth_users SET name = 'Countess', image = 'x', updated_at = 9, email_verified = 1 WHERE email = ?1").run(ADA)
    db.raw.query('UPDATE auth_users SET email = email WHERE email = ?1').run(GRACE)
    expect(flags()).toEqual({ [ADA]: 1, [GRACE]: 1, [NEW]: 1 })
  })
})

describe('the command that grants and takes the flag', () => {
  test('it lists the accounts that hold the flag, and says so when there are none', async () => {
    const { db, printed, run } = world()
    expect(await run('list')).toBe(0)
    expect(printed).toEqual([ADMIN_ROLE_MESSAGES.NONE])
    db.raw.query('UPDATE auth_users SET admin = 1 WHERE email IN (?1, ?2)').run(ADA, GRACE)
    printed.length = 0
    expect(await run('list')).toBe(0)
    expect(printed).toHaveLength(2)
    expect(printed[0]).toContain(ADA)
    expect(printed[0]).toContain(ADMIN_ROLE_MESSAGES.VERIFIED)
    expect(printed[1]).toContain(GRACE)
    expect(printed.join('\n')).not.toContain(NEW)
  })

  test('without --apply it says what it would do and writes nothing', async () => {
    const { asked, printed, run, flags } = world()
    expect(await run('grant', ADA)).toBe(0)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.DRY_RUN)
    expect(printed.join('\n')).toContain(ADMIN_ROLE_MESSAGES.GRANT)
    expect(flags()[ADA]).toBe(0)
    expect(asked.every((sql) => /^select/i.test(sql))).toBe(true)
  })

  test('with --apply it grants the flag to a verified account, once', async () => {
    const { printed, run, flags } = world()
    expect(await run('grant', ` Ada@Example.TEST `, '--apply')).toBe(0)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.APPLIED)
    expect(flags()).toEqual({ [ADA]: 1, [GRACE]: 0, [NEW]: 0 })
    printed.length = 0
    expect(await run('grant', ADA, '--apply')).toBe(0)
    expect(printed.at(-1)).toContain(ADMIN_ROLE_MESSAGES.HELD)
  })

  test('it refuses an address with no account and one with no verified email', async () => {
    const { asked, printed, run, flags } = world()
    expect(await run('grant', 'nobody@example.test', '--apply')).toBe(1)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.NO_ACCOUNT)
    expect(await run('grant', NEW, '--apply')).toBe(1)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.UNVERIFIED)
    expect(flags()).toEqual({ [ADA]: 0, [GRACE]: 0, [NEW]: 0 })
    expect(asked.every((sql) => /^select/i.test(sql))).toBe(true)
    expect(adminRoleGrantSql(NEW)).toContain('email_verified = 1')
  })

  test('it takes the flag away, with --apply only, and says when there was none', async () => {
    const { db, printed, run, flags } = world()
    db.raw.exec('UPDATE auth_users SET admin = 1')
    expect(await run('revoke', GRACE)).toBe(0)
    expect(flags()[GRACE]).toBe(1)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.DRY_RUN)
    expect(await run('revoke', GRACE, '--apply')).toBe(0)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.APPLIED)
    expect(flags()).toEqual({ [ADA]: 1, [GRACE]: 0, [NEW]: 1 })
    printed.length = 0
    expect(await run('revoke', GRACE, '--apply')).toBe(0)
    expect(printed.join('\n')).toContain(ADMIN_ROLE_MESSAGES.NOT_HELD)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.APPLIED)
    expect(await run('revoke', 'nobody@example.test', '--apply')).toBe(1)
  })

  test('taking the flag away deletes the admin sessions of that address, so off and on again leaves none alive', async () => {
    const { db, run } = world()
    db.raw.exec('UPDATE auth_users SET admin = 1')
    db.raw.exec(
      "INSERT INTO admin_auth_users (id, name, email, email_verified, created_at, updated_at) VALUES ('a1', 'Ada', 'ada@example.test', 1, 1, 1), ('a2', 'Grace', 'grace@example.test', 1, 1, 1)",
    )
    db.raw.exec(
      "INSERT INTO admin_auth_sessions (id, expires_at, token, created_at, updated_at, user_id) VALUES ('s1', 9999999999999, 't1', 1, 1, 'a1'), ('s2', 9999999999999, 't2', 1, 1, 'a1'), ('s3', 9999999999999, 't3', 1, 1, 'a2')",
    )
    const sessions = (): string[] =>
      (db.raw.query('SELECT id FROM admin_auth_sessions ORDER BY id').all() as { id: string }[]).map((row) => row.id)
    expect(await run('revoke', ADA)).toBe(0)
    expect(sessions()).toEqual(['s1', 's2', 's3'])
    expect(await run('revoke', ADA, '--apply')).toBe(0)
    expect(sessions()).toEqual(['s3'])
    expect(await run('grant', ADA, '--apply')).toBe(0)
    expect(sessions()).toEqual(['s3'])
    db.raw.exec("INSERT INTO admin_auth_sessions (id, expires_at, token, created_at, updated_at, user_id) VALUES ('s4', 9999999999999, 't4', 1, 1, 'a1')")
    db.raw.query('UPDATE auth_users SET admin = 0 WHERE email = ?1').run(ADA)
    expect(await run('revoke', ADA, '--apply')).toBe(0)
    expect(sessions()).toEqual(['s3'])
    expect(adminRoleSessionsSql(ADA)).toBe(
      "DELETE FROM admin_auth_sessions WHERE user_id IN (SELECT id FROM admin_auth_users WHERE email = 'ada@example.test')",
    )
  })

  test('a write that does not read back as expected is reported, not called applied', async () => {
    const printed: string[] = []
    const stuck = async (sql: string): Promise<AdminRoleAccount[]> =>
      /^select/i.test(sql) ? [{ email: ADA, name: 'Ada', verified: 1, admin: 0 }] : []
    const request = adminRoleRequest(['grant', ADA, '--apply'])
    expect(request).not.toBeNull()
    if (request) expect(await runAdminRole(request, stuck, (line) => void printed.push(line))).toBe(1)
    expect(printed.at(-1)).toBe(ADMIN_ROLE_MESSAGES.NOT_APPLIED)
  })
})

describe('what the command takes', () => {
  test('a command, at most one address, and the two flags', () => {
    expect(adminRoleRequest(['list'])).toEqual({ command: 'list', address: '', prod: false, apply: false })
    expect(adminRoleRequest(['--prod', 'grant', ' Ada@Example.test', '--apply'])).toEqual({
      command: 'grant',
      address: ADA,
      prod: true,
      apply: true,
    })
    expect(adminRoleRequest(['revoke', ADA])).toEqual({ command: 'revoke', address: ADA, prod: false, apply: false })
    expect(Object.values(ADMIN_ROLE_COMMANDS)).toEqual(['list', 'grant', 'revoke'])
    for (const args of [[], ['help'], ['grant'], ['revoke'], ['list', ADA], ['grant', ADA, GRACE], ['Grant', ADA], ['grant', '--apply']]) {
      expect(adminRoleRequest(args)).toBeNull()
    }
  })

  test('an address that could change the statement is refused before any statement is built', () => {
    const hostile = [
      "ada@example.test' OR '1'='1",
      "ada'@example.test",
      'ada@example.test; DROP TABLE auth_users',
      'ada@example.test --',
      'ada"@example.test',
      'ada@example',
      'ada example@example.test',
      'ada\\@example.test',
      `${'a'.repeat(250)}@example.test`,
      '',
    ]
    for (const address of hostile) {
      expect(adminRoleAddress(address)).toBeNull()
      expect(adminRoleRequest(['grant', address, '--apply'])).toBeNull()
      for (const build of [adminRoleFindSql, adminRoleGrantSql, adminRoleRevokeSql, adminRoleSessionsSql]) {
        expect(() => build(address)).toThrow()
      }
    }
    expect(ADMIN_ROLE_ADDRESS.test("a'b@example.test")).toBe(false)
    expect(adminRoleFindSql(ADA)).toBe(
      "SELECT email, name, email_verified AS verified, admin FROM auth_users WHERE email = 'ada@example.test'",
    )
    expect(adminRoleRevokeSql(ADA)).toBe("UPDATE auth_users SET admin = 0 WHERE email = 'ada@example.test'")
    expect(ADMIN_ROLE_LIST_SQL).toContain('WHERE admin = 1')
  })

  test('the database comes from the Worker config: the local one, or the one production database', () => {
    const config = readFileSync(join(API_ROOT, 'wrangler.dashboard.jsonc'), 'utf8')
    const local = adminRoleTargetOf(config, false)
    const prod = adminRoleTargetOf(config, true)
    expect(local).toEqual({ database: 'dashboard-local', flags: ['--local', '--env', 'local'] })
    expect(prod?.flags).toEqual(['--remote'])
    expect(prod?.database).toBe(/"database_name":\s*"([^"]+)"/.exec(config)?.[1] ?? '')
    expect(prod?.database).not.toBe(local?.database)
    expect(adminRoleTargetOf('{}', true)).toBeNull()
    expect(adminRoleTargetOf('{ "d1_databases": [] }', false)).toBeNull()
    if (prod) {
      expect(adminRoleArguments(prod, 'SELECT 1')).toEqual([
        'd1',
        'execute',
        prod.database,
        '--remote',
        '-c',
        'wrangler.dashboard.jsonc',
        '--json',
        '--command',
        'SELECT 1',
      ])
    }
  })

  test('the answer of the database is read as rows, and anything else is a failure', () => {
    const rows = [{ email: ADA, name: 'Ada', verified: 1, admin: 1 }]
    expect(adminRoleRowsOf(JSON.stringify([{ results: rows, success: true, meta: {} }]))).toEqual(rows)
    expect(adminRoleRowsOf(JSON.stringify([{ success: true, meta: {} }]))).toEqual([])
    expect(adminRoleRowsOf(JSON.stringify([{ results: rows, success: false }]))).toBeNull()
    expect(adminRoleRowsOf(JSON.stringify({ error: { text: 'no such table' } }))).toBeNull()
    expect(adminRoleRowsOf('not json')).toBeNull()
    expect(adminRoleRowsOf('[]')).toBeNull()
  })

  test('the script refuses a request it does not understand, and production outside the prod values', () => {
    const run = (args: string[], env: Record<string, string>) =>
      Bun.spawnSync([process.execPath, 'scripts/admin-role.ts', ...args], {
        cwd: API_ROOT,
        env: { PATH: process.env.PATH ?? '', ...env },
        stdout: 'pipe',
        stderr: 'pipe',
      })
    const unknown = run(['promote', ADA], {})
    expect(unknown.exitCode).toBe(1)
    expect(unknown.stderr.toString()).toContain(ADMIN_ROLE_MESSAGES.USAGE)
    const outside: Record<string, string>[] = [{}, { ENVLESS_ENVIRONMENT: 'local' }]
    for (const env of outside) {
      const refused = run(['list', '--prod'], env)
      expect(refused.exitCode).toBe(1)
      expect(refused.stderr.toString()).toContain(ADMIN_ROLE_MESSAGES.NOT_PROD)
      expect(refused.stdout.toString()).toBe('')
    }
    const scripts = JSON.parse(readFileSync(join(API_ROOT, 'package.json'), 'utf8')).scripts as Record<string, string>
    expect(scripts['admin:role']).toBe('bun scripts/admin-role.ts')
    expect(scripts['admin:role:prod']).toContain('../../scripts/envless.sh server prod ')
    expect(scripts['admin:role:prod']).toContain('bun scripts/admin-role.ts --prod "$@"')
    expect(scripts['admin:role:prod']?.endsWith("' --")).toBe(true)
  })
})
