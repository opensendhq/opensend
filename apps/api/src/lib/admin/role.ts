import {
  ADMIN_ROLE_ADDRESS,
  ADMIN_ROLE_ADDRESS_MAX,
  ADMIN_ROLE_APPLY_FLAG,
  ADMIN_ROLE_COLUMNS,
  ADMIN_ROLE_COMMANDS,
  ADMIN_ROLE_CONFIG,
  ADMIN_ROLE_CONFIG_FLAG,
  ADMIN_ROLE_EMAIL_WIDTH,
  ADMIN_ROLE_EXECUTE,
  ADMIN_ROLE_FLAG_PREFIX,
  ADMIN_ROLE_LIST_SQL,
  ADMIN_ROLE_LOCAL_ENVIRONMENT,
  ADMIN_ROLE_LOCAL_FLAGS,
  ADMIN_ROLE_MESSAGES,
  ADMIN_ROLE_OUTPUT_FLAGS,
  ADMIN_ROLE_PROD_FLAG,
  ADMIN_ROLE_PROD_FLAGS,
  ADMIN_ROLE_TRAILING_COMMA,
} from '#api/constants/admin-role'
import { valuesOf } from '#api/constants/sets'
import { adminEmailOf } from '#api/lib/admin/emails'
import type {
  AdminRoleAccount,
  AdminRoleConfig,
  AdminRoleRequest,
  AdminRoleResult,
  AdminRoleTarget,
} from '#api/types/interfaces/admin-role'
import type { AdminRolePrint, AdminRoleQuery } from '#api/types/types/admin-role'

export const adminRoleAddress = (value: string): string | null => {
  const address = adminEmailOf(value)
  const fits = address.length <= ADMIN_ROLE_ADDRESS_MAX && ADMIN_ROLE_ADDRESS.test(address)
  return fits ? address : null
}

export const adminRoleRequest = (args: string[]): AdminRoleRequest | null => {
  const [given = '', ...rest] = args.filter((arg) => !arg.startsWith(ADMIN_ROLE_FLAG_PREFIX))
  const command = valuesOf(ADMIN_ROLE_COMMANDS).find((name) => name === given)
  if (!command) return null
  const [typed = ''] = rest
  const address = command === ADMIN_ROLE_COMMANDS.LIST ? '' : adminRoleAddress(typed)
  if (address === null || rest.length > (command === ADMIN_ROLE_COMMANDS.LIST ? 0 : 1)) return null
  return {
    command,
    address,
    prod: args.includes(ADMIN_ROLE_PROD_FLAG),
    apply: args.includes(ADMIN_ROLE_APPLY_FLAG),
  }
}

export const adminRoleTargetOf = (configText: string, prod: boolean): AdminRoleTarget | null => {
  const config = JSON.parse(configText.replaceAll(ADMIN_ROLE_TRAILING_COMMA, '$1')) as AdminRoleConfig
  const held = prod ? config : config.env?.[ADMIN_ROLE_LOCAL_ENVIRONMENT]
  const database = held?.d1_databases?.[0]?.database_name
  if (!database) return null
  return { database, flags: prod ? ADMIN_ROLE_PROD_FLAGS : ADMIN_ROLE_LOCAL_FLAGS }
}

export const adminRoleArguments = (target: AdminRoleTarget, sql: string): string[] => [
  ...ADMIN_ROLE_EXECUTE,
  target.database,
  ...target.flags,
  ADMIN_ROLE_CONFIG_FLAG,
  ADMIN_ROLE_CONFIG,
  ...ADMIN_ROLE_OUTPUT_FLAGS,
  sql,
]

export const adminRoleRowsOf = (output: string): AdminRoleAccount[] | null => {
  try {
    const answers = JSON.parse(output) as AdminRoleResult[]
    const last = answers.at(-1)
    return last?.success ? (last.results ?? []) : null
  } catch {
    return null
  }
}

const safe = (address: string): string => {
  const checked = adminRoleAddress(address)
  if (checked === null) throw new Error(ADMIN_ROLE_MESSAGES.BAD_ADDRESS)
  return checked
}

export const adminRoleFindSql = (address: string): string =>
  `SELECT ${ADMIN_ROLE_COLUMNS} FROM auth_users WHERE email = '${safe(address)}'`

export const adminRoleGrantSql = (address: string): string =>
  `UPDATE auth_users SET admin = 1 WHERE email = '${safe(address)}' AND email_verified = 1`

export const adminRoleRevokeSql = (address: string): string =>
  `UPDATE auth_users SET admin = 0 WHERE email = '${safe(address)}'`

export const adminRoleSessionsSql = (address: string): string =>
  `DELETE FROM admin_auth_sessions WHERE user_id IN (SELECT id FROM admin_auth_users WHERE email = '${safe(address)}')`

const lineOf = (account: AdminRoleAccount): string => {
  const verified = account.verified
    ? ADMIN_ROLE_MESSAGES.VERIFIED
    : ADMIN_ROLE_MESSAGES.NOT_VERIFIED
  return `${account.email.padEnd(ADMIN_ROLE_EMAIL_WIDTH)} ${verified}  ${account.name}`
}

const changed = async (
  request: AdminRoleRequest,
  query: AdminRoleQuery,
  print: AdminRolePrint,
  statements: string[],
  wanted: number,
): Promise<number> => {
  if (!request.apply) {
    print(ADMIN_ROLE_MESSAGES.DRY_RUN)
    return 0
  }
  for (const sql of statements) await query(sql)
  const [after] = await query(adminRoleFindSql(request.address))
  const done = after !== undefined && Number(after.admin) === wanted
  print(done ? ADMIN_ROLE_MESSAGES.APPLIED : ADMIN_ROLE_MESSAGES.NOT_APPLIED)
  return done ? 0 : 1
}

export const runAdminRole = async (
  request: AdminRoleRequest,
  query: AdminRoleQuery,
  print: AdminRolePrint,
): Promise<number> => {
  if (request.command === ADMIN_ROLE_COMMANDS.LIST) {
    const holders = await query(ADMIN_ROLE_LIST_SQL)
    if (holders.length === 0) print(ADMIN_ROLE_MESSAGES.NONE)
    for (const account of holders) print(lineOf(account))
    return 0
  }
  const [account] = await query(adminRoleFindSql(request.address))
  if (!account) {
    print(ADMIN_ROLE_MESSAGES.NO_ACCOUNT)
    return 1
  }
  print(lineOf(account))
  const holds = Number(account.admin) === 1
  if (request.command === ADMIN_ROLE_COMMANDS.REVOKE) {
    print(`  ${holds ? ADMIN_ROLE_MESSAGES.REVOKE : ADMIN_ROLE_MESSAGES.NOT_HELD}`)
    const statements = [adminRoleRevokeSql(request.address), adminRoleSessionsSql(request.address)]
    return changed(request, query, print, statements, 0)
  }
  if (!account.verified) {
    print(ADMIN_ROLE_MESSAGES.UNVERIFIED)
    return 1
  }
  print(`  ${holds ? ADMIN_ROLE_MESSAGES.HELD : ADMIN_ROLE_MESSAGES.GRANT}`)
  return holds ? 0 : changed(request, query, print, [adminRoleGrantSql(request.address)], 1)
}
