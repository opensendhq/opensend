import {
  ADMIN_SIGN_IN_METHODS,
  ADMIN_SYSTEM_MAIL_HAPPENINGS,
  ADMIN_USER_FIELDS,
  ADMIN_WORKSPACE_FIELDS,
} from '#api/constants/admin-contract'
import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { DASHBOARD_CREDENTIAL_PROVIDER } from '#api/constants/dashboard-auth'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_SQL_AGED_ROWS, DASHBOARD_SQL_MOVED_ON } from '#api/constants/dashboard-sql'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_SYSTEM_MAIL_COUNTS,
  DASHBOARD_SYSTEM_MAIL_OUTCOMES,
} from '#api/constants/dashboard-sets'
import type { AdminSendingCounts } from '#api/types/interfaces/admin-contract'
import type {
  AdminEditField,
  AdminEditSides,
  AdminLogEventNames,
  AdminSqlStatements,
  AdminVisitFields,
} from '#api/types/interfaces/admin-data'
import { valuesOf } from '#api/constants/sets'
import type { AdminSystemMailHappening } from '#api/types/types/admin-contract'
import type {
  AdminUserField,
  AdminWorkspaceEditFields,
  AdminWorkspaceField,
} from '#api/types/types/admin'

const textAt = (alias: string, path: string): string =>
  `CASE WHEN json_type(${alias}.data, '${path}') = 'text' THEN json_extract(${alias}.data, '${path}') END`

const botAt = (alias: string): string =>
  `CASE WHEN json_type(${alias}.data, '$.isBot') = 'true' THEN 1 ELSE 0 END`

const numberAt = (alias: string, path: string): string =>
  `COALESCE(CASE WHEN json_type(${alias}.data, '${path}') IN ('integer', 'real') THEN json_extract(${alias}.data, '${path}') END, 0)`

const countAt = (alias: string, path: string): string =>
  `CASE WHEN json_type(${alias}.data, '${path}') = 'array' THEN json_array_length(${alias}.data, '${path}') ELSE 0 END`

const userHolds = (column: string): string =>
  `EXISTS (SELECT 1 FROM auth_users u WHERE u.id = ? AND u.${column} = ?)`

const twoFactorOn: string =
  'EXISTS (SELECT 1 FROM auth_users u WHERE u.id = ? AND u.two_factor_enabled = 1)'

const flagAt = (alias: string, path: string): string =>
  `CASE WHEN json_type(${alias}.data, '${path}') = 'true' THEN 1 ELSE 0 END`

const filesAt = (alias: string): string =>
  `CASE WHEN json_type(${alias}.data, '$.attachments') = 'array' THEN json_array_length(${alias}.data, '$.attachments') ELSE 0 END`

const SYSTEM_MAIL_COUNTS_SQL: string = valuesOf(DASHBOARD_SYSTEM_MAIL_COUNTS)
  .map((count) => `${numberAt('m', `$.${count}`)} AS ${count}`)
  .join(', ')

const mailHad = (count: string): string => `${numberAt('m', `$.${count}`)} > 0`

const MAIL_UNTAKEN_SQL: string = `(json_extract(m.data, '$.outcome') = '${DASHBOARD_SYSTEM_MAIL_OUTCOMES.REFUSED}' AND json_extract(m.data, '$.lastEventAt') IS NULL)`

const MAIL_FAILED_SQL: string = `(${mailHad('failed')} OR ${MAIL_UNTAKEN_SQL})`

export const ADMIN_SYSTEM_MAIL_HAPPENED_SQL: Record<AdminSystemMailHappening, string> = {
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.DELIVERED]: mailHad('delivered'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.OPENED]: mailHad('opens'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.CLICKED]: mailHad('clicks'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.DELAYED]: mailHad('delayed'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.BOUNCED]: mailHad('bounced'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.COMPLAINED]: mailHad('complained'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.SUPPRESSED]: mailHad('suppressed'),
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.FAILED]: MAIL_FAILED_SQL,
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.PROBLEM]: `(${mailHad('bounced')} OR ${mailHad('complained')} OR ${mailHad('suppressed')} OR ${MAIL_FAILED_SQL})`,
}

export const ADMIN_SYSTEM_MAIL_HAPPENED_EVENTS: Record<AdminSystemMailHappening, string[]> = {
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.DELIVERED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.OPENED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.CLICKED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.DELAYED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.BOUNCED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.COMPLAINED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.SUPPRESSED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.FAILED]: [DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED],
  [ADMIN_SYSTEM_MAIL_HAPPENINGS.PROBLEM]: [
    DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
    DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
    DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED,
    DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
  ],
}

const SYSTEM_MAIL_TOTALS_SQL: string = [
  `SUM(CASE WHEN ${MAIL_UNTAKEN_SQL} THEN 0 ELSE 1 END) AS emails`,
  ...valuesOf(ADMIN_SYSTEM_MAIL_HAPPENINGS).map(
    (happened) =>
      `SUM(CASE WHEN ${ADMIN_SYSTEM_MAIL_HAPPENED_SQL[happened]} THEN 1 ELSE 0 END) AS ${happened}`,
  ),
  `MAX(CASE WHEN ${MAIL_UNTAKEN_SQL} THEN NULL ELSE m.created_at END) AS lastAt`,
].join(', ')

const SYSTEM_MAIL_OF_EVENT_SQL: string =
  "LEFT JOIN dashboard_rows m ON m.collection = 'system_mails' AND m.workspace_id = '_' AND m.id = v.workspace_id"

const WORKSPACE_OF_NOTICE_SQL: string =
  "LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = n.workspace_id AND w.id = n.workspace_id"

export const ADMIN_SQL: AdminSqlStatements = {
  USERS:
    "SELECT u.id, u.name, u.email, u.email_verified AS verified, u.two_factor_enabled AS twoFactor, u.admin, u.created_at AS createdAt, u.updated_at AS updatedAt, (SELECT COUNT(*) FROM dashboard_rows m WHERE m.collection = 'members' AND json_extract(m.data, '$.userId') = +u.id AND json_extract(m.data, '$.status') = 'active') AS workspaces, (SELECT MAX(CASE WHEN json_type(m.data, '$.lastActiveAt') IN ('integer', 'real') THEN json_extract(m.data, '$.lastActiveAt') END) FROM dashboard_rows m WHERE m.collection = 'members' AND json_extract(m.data, '$.userId') = +u.id) AS lastSeenAt, (SELECT group_concat(a.provider_id) FROM auth_accounts a WHERE a.user_id = u.id) AS providers FROM auth_users u",
  USERS_COUNT: 'SELECT COUNT(*) AS total FROM auth_users u',
  USERS_ORDER: ' ORDER BY u.created_at DESC, u.rowid DESC LIMIT ? OFFSET ?',
  USER_SEARCH:
    '(instr(lower(u.email), ?) > 0 OR instr(lower(u.name), ?) > 0 OR instr(u.name, ?) > 0 OR instr(u.name, ?) > 0 OR instr(u.name, ?) > 0 OR u.id = ?)',
  USER_VERIFIED: 'u.email_verified = ?',
  USER_TWO_FACTOR: 'u.two_factor_enabled = ?',
  USER_METHOD: 'EXISTS (SELECT 1 FROM auth_accounts a WHERE a.user_id = u.id AND a.provider_id = ?)',
  USER_NO_METHOD: 'NOT EXISTS (SELECT 1 FROM auth_accounts a WHERE a.user_id = u.id)',
  USER_SINCE: 'u.created_at >= ?',
  USER_UNTIL: 'u.created_at <= ?',
  USER_ID: 'u.id = ?',
  USER_SESSIONS:
    'SELECT s.id, s.created_at AS createdAt, s.updated_at AS updatedAt, s.expires_at AS expiresAt, s.ip_address AS address, s.user_agent AS agent FROM auth_sessions s WHERE s.user_id = ? ORDER BY s.updated_at DESC, s.rowid DESC LIMIT ?',
  USER_MEMBERSHIPS: `SELECT m.workspace_id AS workspaceId, m.created_at AS joinedAt, ${textAt('m', '$.role')} AS role, ${textAt('m', '$.status')} AS status, json_extract(m.data, '$.lastActiveAt') AS lastActiveAt, ${textAt('w', '$.name')} AS workspaceName, ${textAt('w', '$.plan.id')} AS plan FROM dashboard_rows m LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = m.workspace_id AND w.id = m.workspace_id WHERE m.collection = 'members' AND json_extract(m.data, '$.userId') = ? ORDER BY m.created_at ASC, m.rowid ASC LIMIT ?`,
  USER_VISIT_COUNT:
    "SELECT COUNT(*) AS total FROM dashboard_rows v WHERE v.collection = 'visits' AND json_extract(v.data, '$.userId') = ?",
  WORKSPACES:
    "SELECT w.id, w.created_at AS createdAt, w.updated_at AS updatedAt, w.data, (SELECT COUNT(*) FROM dashboard_rows m WHERE m.collection = 'members' AND m.workspace_id = w.id AND json_extract(m.data, '$.status') = 'active') AS members, (SELECT COUNT(*) FROM dashboard_rows d WHERE d.collection = 'domains' AND d.workspace_id = w.id) AS domains FROM dashboard_rows w",
  WORKSPACES_COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows w',
  WORKSPACES_ORDER: ' ORDER BY w.created_at DESC, w.rowid DESC LIMIT ? OFFSET ?',
  WORKSPACE_SCOPE: "w.collection IN ('workspaces', 'metric_days') AND w.collection = 'workspaces'",
  WORKSPACE_SEARCH:
    "(instr(lower(json_extract(w.data, '$.name')), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0 OR instr(lower(json_extract(w.data, '$.slug')), ?) > 0 OR instr(lower(json_extract(w.data, '$.billingEmail')), ?) > 0 OR w.id = ?)",
  WORKSPACE_PLAN: "json_extract(w.data, '$.plan.id') = ?",
  WORKSPACE_NO_PLAN:
    "(json_type(w.data, '$.plan.id') IS NOT 'text' OR json_extract(w.data, '$.plan.id') = '')",
  WORKSPACE_SINCE: 'w.created_at >= ?',
  WORKSPACE_UNTIL: 'w.created_at <= ?',
  WORKSPACE_ID: "w.collection = 'workspaces' AND w.workspace_id = ? AND w.id = ?",
  WORKSPACE_OWNERS: `SELECT m.workspace_id AS workspaceId, ${textAt('m', '$.userId')} AS userId, ${textAt('m', '$.name')} AS name, ${textAt('m', '$.email')} AS email FROM dashboard_rows m WHERE m.collection = 'members' AND json_extract(m.data, '$.role') = 'owner' AND m.workspace_id IN (`,
  WORKSPACE_OWNERS_ORDER: ' ORDER BY m.created_at ASC, m.rowid ASC',
  WORKSPACE_NAMES: `SELECT w.id, ${textAt('w', '$.name')} AS name FROM dashboard_rows w WHERE w.collection = 'workspaces' AND w.id = w.workspace_id AND w.workspace_id IN (`,
  WORKSPACE_MEMBERS:
    "SELECT m.id, m.created_at AS createdAt, m.data FROM dashboard_rows m WHERE m.collection = 'members' AND m.workspace_id = ? ORDER BY m.created_at ASC, m.rowid ASC LIMIT ?",
  WORKSPACE_DOMAINS: `SELECT d.id, d.created_at AS createdAt, ${textAt('d', '$.name')} AS name, ${textAt('d', '$.status')} AS status, ${textAt('d', '$.region')} AS region FROM dashboard_rows d WHERE d.collection = 'domains' AND d.workspace_id = ? ORDER BY d.created_at DESC, d.rowid DESC LIMIT ?`,
  WORKSPACE_COUNTS:
    "SELECT c.collection AS id, COUNT(*) AS count FROM dashboard_rows c WHERE c.collection IN ('api_keys', 'webhooks', 'templates', 'audiences', 'broadcasts', 'automations', 'inboxes') AND c.workspace_id = ? GROUP BY c.collection",
  WORKSPACE_SENDING:
    "SELECT json_extract(s.data, '$.day') AS day, SUM(json_extract(s.data, '$.sent')) AS sent, SUM(json_extract(s.data, '$.delivered')) AS delivered, SUM(json_extract(s.data, '$.opened')) AS opened, SUM(json_extract(s.data, '$.clicked')) AS clicked, SUM(json_extract(s.data, '$.bounced')) AS bounced, SUM(json_extract(s.data, '$.complained')) AS complained FROM dashboard_rows s WHERE s.collection = 'metric_days' AND s.workspace_id = ? AND s.created_at >= ? AND s.created_at <= ? GROUP BY 1 ORDER BY 1 ASC",
  WORKSPACE_SENT_EVER:
    "SELECT COALESCE(SUM(json_extract(s.data, '$.sent')), 0) AS total FROM dashboard_rows s WHERE s.collection = 'metric_days' AND s.workspace_id = ?",
  WORKSPACE_PLANS:
    "SELECT CASE WHEN json_type(w.data, '$.plan.id') = 'text' AND json_extract(w.data, '$.plan.id') <> '' THEN json_extract(w.data, '$.plan.id') ELSE 'unknown' END AS id, COUNT(*) AS count FROM dashboard_rows w WHERE w.collection IN ('workspaces', 'metric_days') AND w.collection = 'workspaces' GROUP BY 1 ORDER BY 2 DESC, 1 ASC",
  WORKSPACE_DAYS:
    "SELECT strftime('%Y-%m-%d', w.created_at / 1000, 'unixepoch') AS day, COUNT(*) AS count FROM dashboard_rows w WHERE w.collection IN ('workspaces', 'metric_days') AND w.collection = 'workspaces' AND w.created_at >= ? AND w.created_at <= ? GROUP BY 1",
  VISITS:
    "SELECT v.id, v.created_at AS createdAt, v.data, u.name, u.email FROM dashboard_rows v LEFT JOIN auth_users u ON u.id = json_extract(v.data, '$.userId')",
  VISITS_COUNT:
    "SELECT COUNT(*) AS total FROM dashboard_rows v LEFT JOIN auth_users u ON u.id = json_extract(v.data, '$.userId')",
  VISITS_ORDER: ' ORDER BY v.created_at DESC, v.rowid DESC LIMIT ? OFFSET ?',
  VISIT_SCOPE: "v.collection = 'visits' AND v.workspace_id = ?",
  VISIT_SINCE: 'v.created_at >= ?',
  VISIT_UNTIL: 'v.created_at <= ?',
  VISIT_FIELD: 'json_extract(v.data, ?) = ?',
  VISIT_FIELD_UNKNOWN: "(json_type(v.data, ?) IS NOT 'text' OR json_extract(v.data, ?) = '')",
  VISIT_USER: "v.collection = 'visits' AND json_extract(v.data, '$.userId') = ?",
  VISIT_PEOPLE: `${botAt('v')} = 0`,
  VISIT_BOTS: `${botAt('v')} = 1`,
  VISIT_SIGNED: "json_extract(v.data, '$.userId') IS NOT NULL",
  VISIT_UNSIGNED: "json_extract(v.data, '$.userId') IS NULL",
  VISIT_NETWORK: "json_extract(v.data, '$.ip') = ?",
  VISIT_SEARCH:
    "(instr(lower(json_extract(v.data, '$.path')), ?) > 0 OR json_extract(v.data, '$.ip') = ? OR instr(lower(json_extract(v.data, '$.city')), ?) > 0 OR instr(json_extract(v.data, '$.city'), ?) > 0 OR instr(json_extract(v.data, '$.city'), ?) > 0 OR instr(lower(json_extract(v.data, '$.referrerHost')), ?) > 0 OR instr(lower(u.email), ?) > 0 OR instr(lower(u.name), ?) > 0 OR instr(u.name, ?) > 0 OR instr(u.name, ?) > 0 OR instr(u.name, ?) > 0)",
  VISIT_ONE:
    "SELECT v.id, v.created_at AS createdAt, v.data, u.name, u.email FROM dashboard_rows v LEFT JOIN auth_users u ON u.id = json_extract(v.data, '$.userId') WHERE v.collection = 'visits' AND v.workspace_id = ? AND v.id = ?",
  ACTIVITY: 'SELECT a.id, a.created_at AS createdAt, a.data FROM dashboard_rows a',
  ACTIVITY_COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows a',
  ACTIVITY_ORDER: ' ORDER BY a.created_at DESC, a.rowid DESC LIMIT ? OFFSET ?',
  ACTIVITY_USER: "a.collection = 'activity' AND json_extract(a.data, '$.userId') = ?",
  ACTIVITY_SINCE: 'a.created_at >= ?',
  ACTIVITY_UNTIL: 'a.created_at <= ?',
  ACTIVITY_KIND: "json_extract(a.data, '$.kind') = ?",
  ACTIVITY_SEARCH:
    "(instr(lower(json_extract(a.data, '$.name')), ?) > 0 OR instr(lower(json_extract(a.data, '$.path')), ?) > 0 OR instr(lower(json_extract(a.data, '$.query')), ?) > 0 OR instr(lower(json_extract(a.data, '$.target.label')), ?) > 0 OR instr(json_extract(a.data, '$.name'), ?) > 0 OR instr(json_extract(a.data, '$.target.label'), ?) > 0 OR json_extract(a.data, '$.subjectId') = ? OR a.id = ?)",
  ACTIVITY_ONE:
    "SELECT a.id, a.created_at AS createdAt, a.data, u.name, u.email FROM dashboard_rows a LEFT JOIN auth_users u ON u.id = json_extract(a.data, '$.userId') WHERE a.collection = 'activity' AND a.workspace_id = ? AND a.id = ?",
  ACTIVITY_BEFORE:
    "SELECT a.id, a.created_at AS createdAt, a.data FROM dashboard_rows a WHERE a.collection = 'activity' AND json_extract(a.data, '$.userId') = ? AND a.created_at >= ? AND a.created_at <= ? AND a.id <> ? ORDER BY a.created_at DESC, a.rowid DESC LIMIT ?",
  ACTIVITY_AFTER:
    "SELECT a.id, a.created_at AS createdAt, a.data FROM dashboard_rows a WHERE a.collection = 'activity' AND json_extract(a.data, '$.userId') = ? AND a.created_at >= ? AND a.created_at <= ? AND a.id <> ? ORDER BY a.created_at ASC, a.rowid ASC LIMIT ?",
  USAGE_REPORTS:
    "SELECT r.id, r.created_at AS createdAt, r.data FROM dashboard_rows r WHERE r.collection = 'usage_reports' AND r.workspace_id = ? ORDER BY r.created_at DESC, r.rowid DESC LIMIT ?",
  VISIT_KNOWN:
    "SELECT DISTINCT json_extract(v.data, '$.ip') AS ip FROM dashboard_rows v WHERE v.collection = 'visits' AND +json_extract(v.data, '$.userId') IS NOT NULL AND json_extract(v.data, '$.ip') IN (",
  VISIT_NETWORK_TOTALS:
    "SELECT COUNT(*) AS visits, MIN(v.created_at) AS firstAt, MAX(v.created_at) AS lastAt FROM dashboard_rows v WHERE v.collection = 'visits' AND json_extract(v.data, '$.ip') = ?",
  VISIT_ACCOUNTS:
    "SELECT +json_extract(v.data, '$.userId') AS userId, COUNT(*) AS visits, MAX(v.created_at) AS lastAt, u.name, u.email FROM dashboard_rows v LEFT JOIN auth_users u ON u.id = json_extract(v.data, '$.userId') WHERE v.collection = 'visits' AND json_extract(v.data, '$.ip') = ? AND +json_extract(v.data, '$.userId') IS NOT NULL GROUP BY 1 ORDER BY 3 DESC, 1 ASC LIMIT ?",
  VISIT_TOTALS: `SELECT SUM(CASE WHEN ${botAt('v')} = 1 THEN 0 ELSE 1 END) AS visits, COUNT(DISTINCT CASE WHEN ${botAt('v')} = 1 THEN NULL ELSE json_extract(v.data, '$.ip') END) AS visitors, COUNT(DISTINCT CASE WHEN ${botAt('v')} = 1 THEN NULL ELSE json_extract(v.data, '$.userId') END) AS people, SUM(CASE WHEN ${botAt('v')} = 0 AND json_extract(v.data, '$.userId') IS NOT NULL THEN 1 ELSE 0 END) AS signedIn, SUM(CASE WHEN ${botAt('v')} = 1 THEN 1 ELSE 0 END) AS bots FROM dashboard_rows v WHERE v.collection = 'visits' AND v.workspace_id = ? AND v.created_at >= ? AND v.created_at <= ?`,
  VISIT_DAYS: `SELECT strftime('%Y-%m-%d', v.created_at / 1000, 'unixepoch') AS day, COUNT(*) AS visits, COUNT(DISTINCT json_extract(v.data, '$.ip')) AS visitors, COUNT(DISTINCT json_extract(v.data, '$.userId')) AS people FROM dashboard_rows v WHERE v.collection = 'visits' AND v.workspace_id = ? AND v.created_at >= ? AND v.created_at <= ? AND ${botAt('v')} = 0 GROUP BY 1 ORDER BY 1 ASC`,
  VISIT_SHARES: `SELECT CASE WHEN json_type(v.data, ?) = 'text' AND json_extract(v.data, ?) <> '' THEN json_extract(v.data, ?) ELSE ? END AS id, COUNT(*) AS count FROM dashboard_rows v WHERE v.collection = 'visits' AND v.workspace_id = ? AND v.created_at >= ? AND v.created_at <= ? AND ${botAt('v')} = 0 GROUP BY 1 ORDER BY 2 DESC, 1 ASC LIMIT ?`,
  VISIT_CITIES: `SELECT CASE WHEN json_type(v.data, '$.city') = 'text' AND json_extract(v.data, '$.city') <> '' THEN json_extract(v.data, '$.city') || CASE WHEN json_type(v.data, '$.countryCode') = 'text' THEN ', ' || json_extract(v.data, '$.countryCode') ELSE '' END ELSE ? END AS id, COUNT(*) AS count FROM dashboard_rows v WHERE v.collection = 'visits' AND v.workspace_id = ? AND v.created_at >= ? AND v.created_at <= ? AND ${botAt('v')} = 0 GROUP BY 1 ORDER BY 2 DESC, 1 ASC LIMIT ?`,
  PEOPLE_COUNT: 'SELECT COUNT(*) AS total FROM auth_users',
  PEOPLE_ADDED: 'SELECT COUNT(*) AS total FROM auth_users WHERE created_at >= ? AND created_at <= ?',
  PEOPLE_DAYS:
    "SELECT strftime('%Y-%m-%d', created_at / 1000, 'unixepoch') AS day, COUNT(*) AS count FROM auth_users WHERE created_at >= ? AND created_at <= ? GROUP BY 1",
  SENDING_DAYS:
    "SELECT json_extract(s.data, '$.day') AS day, SUM(json_extract(s.data, '$.sent')) AS sent, SUM(json_extract(s.data, '$.delivered')) AS delivered, SUM(json_extract(s.data, '$.opened')) AS opened, SUM(json_extract(s.data, '$.clicked')) AS clicked, SUM(json_extract(s.data, '$.bounced')) AS bounced, SUM(json_extract(s.data, '$.complained')) AS complained FROM dashboard_rows s WHERE s.collection IN ('workspaces', 'metric_days') AND s.collection = 'metric_days' AND s.created_at >= ? AND s.created_at <= ? GROUP BY 1 ORDER BY 1 ASC",
  SENDING_TOTAL:
    "SELECT COALESCE(SUM(json_extract(s.data, '$.sent')), 0) AS total FROM dashboard_rows s WHERE s.collection IN ('workspaces', 'metric_days') AND s.collection = 'metric_days' AND s.created_at >= ? AND s.created_at <= ?",
  SENDERS:
    "SELECT s.workspace_id AS id, SUM(json_extract(s.data, '$.sent')) AS sent, SUM(json_extract(s.data, '$.delivered')) AS delivered, SUM(json_extract(s.data, '$.opened')) AS opened, SUM(json_extract(s.data, '$.clicked')) AS clicked, SUM(json_extract(s.data, '$.bounced')) AS bounced, SUM(json_extract(s.data, '$.complained')) AS complained FROM dashboard_rows s WHERE s.collection IN ('workspaces', 'metric_days') AND s.collection = 'metric_days' AND s.created_at >= ? AND s.created_at <= ? GROUP BY s.workspace_id HAVING SUM(json_extract(s.data, '$.sent')) > 0 ORDER BY 2 DESC, 1 ASC LIMIT ?",
  EMAILS: `SELECT e.id, e.workspace_id AS workspaceId, ${textAt('w', '$.name')} AS workspaceName, e.created_at AS createdAt, ${textAt('e', '$.from')} AS sender, CASE WHEN json_type(e.data, '$.to') = 'array' THEN json_extract(e.data, '$.to') END AS recipients, ${countAt('e', '$.to')} + ${countAt('e', '$.cc')} + ${countAt('e', '$.bcc')} AS recipientCount, ${textAt('e', '$.subject')} AS subject, ${textAt('e', '$.status')} AS status, ${textAt('e', '$.mode')} AS mode, ${textAt('e', '$.domain')} AS domain, ${textAt('e', '$.broadcastId')} AS broadcastId, CASE WHEN json_type(e.data, '$.automation') = 'object' THEN 1 ELSE 0 END AS automated, CASE WHEN json_type(e.data, '$.scheduledAt') IN ('integer', 'real') THEN json_extract(e.data, '$.scheduledAt') END AS scheduledAt FROM dashboard_rows e LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = e.workspace_id AND w.id = e.workspace_id`,
  EMAIL: `SELECT e.id, e.workspace_id AS workspaceId, e.created_at AS createdAt, e.updated_at AS updatedAt, e.data, ${textAt('w', '$.name')} AS workspaceName, ${textAt('w', '$.plan.id')} AS plan FROM dashboard_rows e LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = e.workspace_id AND w.id = e.workspace_id WHERE e.collection = 'emails' AND e.id = ?`,
  EMAILS_COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows e',
  EMAILS_ORDER: ' ORDER BY e.created_at DESC, e.rowid DESC LIMIT ? OFFSET ?',
  EMAIL_SCOPE: "e.collection = 'emails'",
  EMAIL_WORKSPACE: 'e.workspace_id = ?',
  EMAIL_AUTOMATED: "json_type(e.data, '$.automation') = 'object'",
  EMAIL_BROADCAST:
    "json_type(e.data, '$.automation') IS NOT 'object' AND json_type(e.data, '$.broadcastId') = 'text' AND json_extract(e.data, '$.broadcastId') <> ''",
  EMAIL_DIRECT:
    "json_type(e.data, '$.automation') IS NOT 'object' AND (json_type(e.data, '$.broadcastId') IS NOT 'text' OR json_extract(e.data, '$.broadcastId') = '')",
  EMAIL_SEARCH:
    "(e.id = ? OR instr(lower(json_extract(e.data, '$.subject')), ?) > 0 OR instr(json_extract(e.data, '$.subject'), ?) > 0 OR instr(json_extract(e.data, '$.subject'), ?) > 0 OR instr(json_extract(e.data, '$.subject'), ?) > 0 OR instr(lower(json_extract(e.data, '$.from')), ?) > 0 OR instr(lower(json_extract(e.data, '$.to')), ?) > 0)",
  EMAIL_STATUS: "json_extract(e.data, '$.status') = ?",
  EMAIL_MODE: "json_extract(e.data, '$.mode') = ?",
  EMAIL_SINCE: 'e.created_at >= ?',
  EMAIL_UNTIL: 'e.created_at <= ?',
  SYSTEM_MAILS: `SELECT m.id, m.created_at AS createdAt, ${textAt('m', '$.letter')} AS letter, ${textAt('m', '$.to')} AS recipient, ${textAt('m', '$.subject')} AS subject, ${textAt('m', '$.outcome')} AS outcome, ${SYSTEM_MAIL_COUNTS_SQL}, json_extract(m.data, '$.lastEventAt') AS lastEventAt, ${textAt('m', '$.aboutWorkspaceId')} AS workspaceId, ${textAt('w', '$.name')} AS workspaceName FROM dashboard_rows m LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = json_extract(m.data, '$.aboutWorkspaceId') AND w.id = json_extract(m.data, '$.aboutWorkspaceId')`,
  SYSTEM_MAILS_COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows m',
  SYSTEM_MAILS_ORDER: ' ORDER BY m.created_at DESC, m.rowid DESC LIMIT ? OFFSET ?',
  SYSTEM_MAIL_SCOPE: "m.collection = 'system_mails' AND m.workspace_id = '_'",
  SYSTEM_MAIL_SEARCH:
    "(m.id = ? OR json_extract(m.data, '$.providerId') = ? OR instr(lower(json_extract(m.data, '$.to')), ?) > 0 OR instr(lower(json_extract(m.data, '$.subject')), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0)",
  SYSTEM_MAIL_LETTER: "json_extract(m.data, '$.letter') = ?",
  SYSTEM_MAIL_RECIPIENT: "json_extract(m.data, '$.to') = ?",
  SYSTEM_MAIL_WORKSPACE: "json_extract(m.data, '$.aboutWorkspaceId') = ?",
  SYSTEM_MAIL_SINCE: 'm.created_at >= ?',
  SYSTEM_MAIL_UNTIL: 'm.created_at <= ?',
  SYSTEM_MAIL: `SELECT m.id, m.created_at AS createdAt, m.updated_at AS updatedAt, m.data, ${textAt('w', '$.name')} AS workspaceName FROM dashboard_rows m LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = json_extract(m.data, '$.aboutWorkspaceId') AND w.id = json_extract(m.data, '$.aboutWorkspaceId') WHERE m.collection = 'system_mails' AND m.workspace_id = '_' AND m.id = ?`,
  SYSTEM_MAIL_EVENTS:
    "SELECT v.id, v.data FROM dashboard_rows v WHERE v.collection = 'system_mail_events' AND v.workspace_id = ? ORDER BY v.created_at DESC, v.rowid DESC LIMIT ?",
  SYSTEM_MAIL_KEEP:
    "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('system_mails', ?, ?, ?, ?, ?, ?)",
  SYSTEM_MAIL_SETTLE: `UPDATE dashboard_rows SET updated_at = MAX(?, ${DASHBOARD_SQL_MOVED_ON}), data = json_set(data, '$.updatedAt', MAX(?, ${DASHBOARD_SQL_MOVED_ON}), '$.outcome', ?, '$.failure', ?, '$.providerId', ?) WHERE collection = 'system_mails' AND workspace_id = '_' AND id = ?`,
  SYSTEM_MAIL_TOTALS: `SELECT ${SYSTEM_MAIL_TOTALS_SQL} FROM dashboard_rows m`,
  SYSTEM_MAIL_GROUPS: `SELECT strftime('%Y-%m-%d', m.created_at / 1000, 'unixepoch') AS day, ${textAt('m', '$.letter')} AS letter, ${SYSTEM_MAIL_TOTALS_SQL} FROM dashboard_rows m`,
  SYSTEM_MAIL_GROUPS_BY: ' GROUP BY 1, 2',
  SYSTEM_MAIL_FEED: `SELECT v.id, v.data, v.workspace_id AS mailId, ${textAt('m', '$.to')} AS recipient, ${textAt('m', '$.letter')} AS letter, ${textAt('m', '$.subject')} AS subject FROM dashboard_rows v ${SYSTEM_MAIL_OF_EVENT_SQL}`,
  SYSTEM_MAIL_FEED_COUNT: `SELECT COUNT(*) AS total FROM dashboard_rows v ${SYSTEM_MAIL_OF_EVENT_SQL}`,
  SYSTEM_MAIL_FEED_ORDER: ' ORDER BY v.created_at DESC, v.rowid DESC LIMIT ? OFFSET ?',
  SYSTEM_MAIL_FEED_SCOPE: `v.${DASHBOARD_SQL_AGED_ROWS} AND v.collection = 'system_mail_events'`,
  SYSTEM_MAIL_FEED_TYPES: "json_extract(v.data, '$.type') IN (",
  SYSTEM_MAIL_FEED_SEARCH:
    "(v.workspace_id = ? OR instr(lower(json_extract(m.data, '$.to')), ?) > 0 OR instr(lower(json_extract(v.data, '$.url')), ?) > 0 OR instr(lower(json_extract(m.data, '$.subject')), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0 OR instr(json_extract(m.data, '$.subject'), ?) > 0)",
  SYSTEM_MAIL_FEED_SINCE: 'v.created_at >= ?',
  SYSTEM_MAIL_FEED_UNTIL: 'v.created_at <= ?',
  SYSTEM_MAIL_CLICKS: `SELECT letter, url, label, clicks, lastAt FROM (SELECT letter, url, label, SUM(held) OVER link AS clicks, MAX(at) OVER link AS lastAt, ROW_NUMBER() OVER (PARTITION BY letter, url ORDER BY label IS NULL, held DESC, at DESC) AS place FROM (SELECT ${textAt('m', '$.letter')} AS letter, substr(json_extract(v.data, '$.url'), 1, instr(json_extract(v.data, '$.url') || '?', '?') - 1) AS url, ${textAt('v', '$.label')} AS label, COUNT(*) AS held, MAX(v.created_at) AS at FROM dashboard_rows v ${SYSTEM_MAIL_OF_EVENT_SQL}`,
  SYSTEM_MAIL_CLICKS_LINKED: "json_type(v.data, '$.url') = 'text'",
  SYSTEM_MAIL_CLICKS_BY:
    ' GROUP BY 1, 2, 3) WINDOW link AS (PARTITION BY letter, url)) WHERE place = 1 ORDER BY clicks DESC, lastAt DESC, url ASC LIMIT ?',
  SYSTEM_MAIL_READERS: `SELECT ${textAt('v', '$.client')} AS id, COUNT(DISTINCT v.workspace_id) AS count FROM dashboard_rows v`,
  SYSTEM_MAIL_READERS_BY: ' GROUP BY 1 ORDER BY 2 DESC, 1 ASC LIMIT ?',
  SYSTEM_MAIL_WAITING: `SELECT n.id, n.workspace_id AS workspaceId, n.updated_at AS updatedAt, ${textAt('w', '$.name')} AS workspaceName, ${textAt('n', '$.kind')} AS kind, ${textAt('n', '$.to')} AS recipient, json_extract(n.data, '$.dueAt') AS dueAt, ${numberAt('n', '$.tries')} AS tries FROM dashboard_rows n ${WORKSPACE_OF_NOTICE_SQL}`,
  SYSTEM_MAIL_WAITING_COUNT: `SELECT COUNT(*) AS total FROM dashboard_rows n ${WORKSPACE_OF_NOTICE_SQL}`,
  SYSTEM_MAIL_WAITING_SCOPE:
    "n.collection = 'notices' AND NOT (json_extract(n.data, '$.to') IS '' AND json_extract(n.data, '$.values') IS '{}')",
  SYSTEM_MAIL_WAITING_ADDRESSED: "json_extract(n.data, '$.to') <> ''",
  SYSTEM_MAIL_WAITING_OUTCOME: "json_extract(n.data, '$.outcome') = ?",
  SYSTEM_MAIL_WAITING_WORKSPACE: 'n.workspace_id = ?',
  SYSTEM_MAIL_WAITING_SEARCH:
    "(n.workspace_id = ? OR instr(lower(json_extract(n.data, '$.to')), ?) > 0 OR instr(lower(json_extract(w.data, '$.name')), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0)",
  SYSTEM_MAIL_WAITING_NEXT: " ORDER BY json_extract(n.data, '$.dueAt') ASC, n.rowid ASC LIMIT ? OFFSET ?",
  SYSTEM_MAIL_WAITING_LAST: ' ORDER BY n.updated_at DESC, n.rowid DESC LIMIT ? OFFSET ?',
  SYSTEM_MAIL_OUTCOMES: `SELECT ${textAt('n', '$.outcome')} AS id, COUNT(*) AS count FROM dashboard_rows n`,
  SYSTEM_MAIL_OUTCOMES_BY: ' GROUP BY 1',
  OWNER_TWO_FACTOR:
    "SELECT u.two_factor_enabled AS twoFactor FROM dashboard_rows m JOIN auth_users u ON u.id = json_extract(m.data, '$.userId') WHERE m.collection = 'members' AND m.workspace_id = ? AND json_extract(m.data, '$.role') = 'owner' ORDER BY m.created_at ASC, m.rowid ASC LIMIT 1",
  CHANGES:
    'SELECT c.id, c.created_at AS createdAt, c.admin_email AS adminEmail, c.admin_name AS adminName, c.fields FROM admin_changes c WHERE c.target_kind = ? AND c.target_id = ? ORDER BY c.created_at DESC, c.rowid DESC LIMIT ?',
  CHANGE_INSERT:
    'INSERT INTO admin_changes (id, created_at, admin_email, admin_name, target_kind, target_id, fields) SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM ',
  WORKSPACE_EDIT_TARGET:
    "dashboard_rows WHERE collection = 'workspaces' AND workspace_id = ? AND id = ?",
  WORKSPACE_EDIT: 'UPDATE dashboard_rows SET updated_at = ?, data = json_set(data',
  WORKSPACE_EDIT_WHERE: ") WHERE collection = 'workspaces' AND workspace_id = ? AND id = ?",
  WORKSPACE_NAMED: ", '$.named', json('true')",
  USER_EDIT_TARGET: 'auth_users WHERE id = ?',
  USER_EDIT: 'UPDATE auth_users SET updated_at = ?',
  USER_EDIT_WHERE: ' WHERE id = ?',
  USER_SET_NAME: ', name = ?',
  USER_SET_EMAIL: ', email = ?',
  USER_GUARD_NAME: 'name = ?',
  USER_GUARD_EMAIL: 'email = ?',
  USER_EMAIL_TAKEN: 'SELECT COUNT(*) AS total FROM auth_users WHERE email = ? AND id <> ?',
  USER_FREE_EMAIL: 'NOT EXISTS (SELECT 1 FROM auth_users o WHERE o.email = ? AND o.id <> ?)',
  MEMBER_NAMES: `UPDATE dashboard_rows SET updated_at = ?, data = json_set(data, '$.name', ?), search = ? || ' ' || lower(json_extract(data, '$.email')) WHERE collection = 'members' AND json_extract(data, '$.userId') = ? AND ${userHolds('name')}`,
  MEMBER_EMAILS: `UPDATE dashboard_rows SET updated_at = ?, data = json_set(data, '$.email', ?), search = replace(search, ?, ?) WHERE collection = 'members' AND json_extract(data, '$.userId') = ? AND ${userHolds('email')}`,
  USER_PROVIDERS_DROP: `DELETE FROM auth_accounts WHERE user_id = ? AND provider_id <> '${DASHBOARD_CREDENTIAL_PROVIDER}' AND ${userHolds('email')}`,
  USER_SESSIONS_DROP: `DELETE FROM auth_sessions WHERE user_id = ? AND ${userHolds('email')}`,
  USER_TWO_FACTOR_ON: 'two_factor_enabled = 1',
  TWO_FACTOR_KEYS_DROP: `DELETE FROM dashboard_rows WHERE collection = 'two_factors' AND workspace_id = ? AND id = ? AND ${twoFactorOn}`,
  TWO_FACTOR_MEMBERS_OFF: `UPDATE dashboard_rows SET updated_at = ?, data = json_set(data, '$.twoFactor', json('false')) WHERE collection = 'members' AND json_extract(data, '$.userId') = ? AND ${twoFactorOn}`,
  TWO_FACTOR_PROVIDERS_DROP: `DELETE FROM auth_accounts WHERE user_id = ? AND provider_id <> '${DASHBOARD_CREDENTIAL_PROVIDER}' AND ${twoFactorOn}`,
  TWO_FACTOR_SESSIONS_DROP: `DELETE FROM auth_sessions WHERE user_id = ? AND ${twoFactorOn}`,
  TWO_FACTOR_OFF:
    'UPDATE auth_users SET two_factor_enabled = 0, updated_at = ? WHERE id = ? AND two_factor_enabled = 1',
  DOMAINS: `SELECT d.id, d.workspace_id AS workspaceId, d.created_at AS createdAt, d.updated_at AS updatedAt, d.data, ${textAt('w', '$.name')} AS workspaceName, ${textAt('w', '$.plan.id')} AS plan FROM dashboard_rows d LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = d.workspace_id AND w.id = d.workspace_id`,
  DOMAINS_COUNT:
    "SELECT COUNT(*) AS total FROM dashboard_rows d LEFT JOIN dashboard_rows w ON w.collection = 'workspaces' AND w.workspace_id = d.workspace_id AND w.id = d.workspace_id",
  DOMAINS_ORDER: ' ORDER BY d.created_at DESC, d.rowid DESC LIMIT ? OFFSET ?',
  DOMAIN_SCOPE: "d.collection = 'domains'",
  DOMAIN_SEARCH:
    "(instr(lower(json_extract(d.data, '$.name')), ?) > 0 OR d.id = ? OR d.workspace_id = ? OR instr(lower(json_extract(w.data, '$.name')), ?) > 0 OR instr(json_extract(w.data, '$.name'), ?) > 0)",
  DOMAIN_STATUS: "json_extract(d.data, '$.status') = ?",
  DOMAIN_REGION: "json_extract(d.data, '$.region') = ?",
  DOMAIN_RECEIVING: "json_type(d.data, '$.platformRouteId') = 'text'",
  DOMAIN_NOT_RECEIVING: "json_type(d.data, '$.platformRouteId') IS NOT 'text'",
  DOMAIN_WORKSPACE: 'd.workspace_id = ?',
  DOMAIN_SINCE: 'd.created_at >= ?',
  DOMAIN_UNTIL: 'd.created_at <= ?',
  DOMAIN_ID: "d.collection = 'domains' AND d.id = ?",
  DOMAIN_SENDING:
    "SELECT json_extract(s.data, '$.day') AS day, SUM(json_extract(s.data, '$.sent')) AS sent, SUM(json_extract(s.data, '$.delivered')) AS delivered, SUM(json_extract(s.data, '$.opened')) AS opened, SUM(json_extract(s.data, '$.clicked')) AS clicked, SUM(json_extract(s.data, '$.bounced')) AS bounced, SUM(json_extract(s.data, '$.complained')) AS complained FROM dashboard_rows s WHERE s.collection = 'metric_days' AND s.workspace_id = ? AND lower(json_extract(s.data, '$.domain')) = ? AND s.created_at >= ? AND s.created_at <= ? GROUP BY 1 ORDER BY 1 ASC",
  DOMAIN_SENT_EVER:
    "SELECT COALESCE(SUM(json_extract(s.data, '$.sent')), 0) AS total FROM dashboard_rows s WHERE s.collection = 'metric_days' AND s.workspace_id = ? AND lower(json_extract(s.data, '$.domain')) = ?",
  DOMAIN_KEYS:
    "SELECT COUNT(*) AS total FROM dashboard_rows k WHERE k.collection = 'api_keys' AND k.workspace_id = ? AND json_extract(k.data, '$.domainId') = ?",
  DOMAIN_RECEIVED: `SELECT COUNT(*) AS messages, COUNT(DISTINCT lower(json_extract(i.data, '$.to'))) AS mailboxes, SUM(${flagAt('i', '$.spam')}) AS spam, MAX(i.created_at) AS lastAt FROM dashboard_rows i WHERE i.collection = 'inbound' AND i.workspace_id = ? AND lower(json_extract(i.data, '$.domain')) = ?`,
  MAILBOXES: `SELECT lower(json_extract(i.data, '$.to')) AS address, COUNT(*) AS received, SUM(${flagAt('i', '$.spam')}) AS spam, MIN(i.created_at) AS firstAt, MAX(i.created_at) AS lastAt FROM dashboard_rows i`,
  MAILBOXES_COUNT: 'SELECT COUNT(*) AS total FROM (SELECT 1 FROM dashboard_rows i',
  MAILBOXES_COUNT_END: ')',
  MAILBOXES_ORDER: ' ORDER BY lastAt DESC, address ASC LIMIT ? OFFSET ?',
  MAILBOX_SCOPE:
    "i.collection = 'inbound' AND i.workspace_id = ? AND lower(json_extract(i.data, '$.domain')) = ?",
  MAILBOX_GROUP: " GROUP BY lower(json_extract(i.data, '$.to'))",
  MAILBOX_SEARCH: "instr(lower(json_extract(i.data, '$.to')), ?) > 0",
  MAILBOX_SPAM: ` HAVING SUM(${flagAt('i', '$.spam')}) > 0`,
  MAILBOX_NO_SPAM: ` HAVING SUM(${flagAt('i', '$.spam')}) = 0`,
  MAILBOX_SINCE: 'i.created_at >= ?',
  MAILBOX_UNTIL: 'i.created_at <= ?',
  MAILBOX_ONE: `SELECT COUNT(*) AS received, SUM(${flagAt('i', '$.spam')}) AS spam, MIN(i.created_at) AS firstAt, MAX(i.created_at) AS lastAt FROM dashboard_rows i WHERE i.collection = 'inbound' AND i.workspace_id = ? AND lower(json_extract(i.data, '$.domain')) = ? AND lower(json_extract(i.data, '$.to')) = ?`,
  RECEIVED: `SELECT i.id, i.created_at AS createdAt, ${textAt('i', '$.from')} AS sender, ${textAt('i', '$.fromName')} AS senderName, ${textAt('i', '$.to')} AS recipient, ${textAt('i', '$.subject')} AS subject, ${flagAt('i', '$.spam')} AS spam, CASE WHEN json_type(i.data, '$.size') IN ('integer', 'real') THEN json_extract(i.data, '$.size') END AS size, ${flagAt('i', '$.truncated')} AS truncated, ${filesAt('i')} AS files FROM dashboard_rows i`,
  RECEIVED_COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows i',
  RECEIVED_ORDER: ' ORDER BY i.created_at DESC, i.rowid DESC LIMIT ? OFFSET ?',
  RECEIVED_MAILBOX: "lower(json_extract(i.data, '$.to')) = ?",
  RECEIVED_SEARCH:
    "(i.id = ? OR instr(lower(json_extract(i.data, '$.subject')), ?) > 0 OR instr(json_extract(i.data, '$.subject'), ?) > 0 OR instr(json_extract(i.data, '$.subject'), ?) > 0 OR instr(json_extract(i.data, '$.subject'), ?) > 0 OR instr(lower(json_extract(i.data, '$.from')), ?) > 0 OR instr(lower(json_extract(i.data, '$.fromName')), ?) > 0 OR instr(lower(json_extract(i.data, '$.to')), ?) > 0)",
  RECEIVED_SPAM: "json_type(i.data, '$.spam') = 'true'",
  RECEIVED_NOT_SPAM: "json_type(i.data, '$.spam') IS NOT 'true'",
  RECEIVED_FILES: `${filesAt('i')} > 0`,
  RECEIVED_NO_FILES: `${filesAt('i')} = 0`,
  WHERE: ' WHERE ',
  AND: ' AND ',
  MARK: '?',
  LIST: ', ',
  CLOSE: ')',
}

export const adminFieldGuard = (field: AdminEditField): string =>
  field.flag
    ? `(CASE WHEN json_type(data, '${field.path}') = 'true' THEN 1 ELSE 0 END) = ?`
    : `(CASE WHEN json_type(data, '${field.path}') = 'text' THEN json_extract(data, '${field.path}') ELSE '' END) = ?`

export const adminFieldSet = (field: AdminEditField): string =>
  field.flag ? `, '${field.path}', json(?)` : `, '${field.path}', ?`

export const ADMIN_WORKSPACE_EDIT_FIELDS: AdminWorkspaceEditFields = {
  [ADMIN_WORKSPACE_FIELDS.NAME]: { path: '$.name', flag: false },
  [ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL]: { path: '$.billingEmail', flag: false },
  [ADMIN_WORKSPACE_FIELDS.REPLY_TO]: { path: '$.replyTo', flag: false },
  [ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR]: { path: '$.requireTwoFactor', flag: true },
}

export const ADMIN_WORKSPACE_FIELD_LIST: AdminWorkspaceField[] = valuesOf(ADMIN_WORKSPACE_FIELDS)

export const ADMIN_USER_FIELD_LIST: AdminUserField[] = valuesOf(ADMIN_USER_FIELDS)

export const ADMIN_EDIT_SIDES: AdminEditSides = {
  BEFORE: 'before',
  AFTER: 'after',
  BODY: 'body',
}

export const ADMIN_CHANGE_ID_PREFIX: string = 'chg'

export const ADMIN_EMAIL_RECIPIENTS_SHOWN: number = 3

export const ADMIN_EMAIL_EVENTS_MAX: number = 200

export const ADMIN_SYSTEM_MAIL_EVENTS_MAX: number = 500

export const ADMIN_SYSTEM_MAIL_CLICKS_MAX: number = 25

export const ADMIN_MISSING_TABLE: string = 'no such table'

export const ADMIN_ADDRESS_AT: string = '@'

export const ADMIN_DOMAIN_EVENTS_MAX: number = 100

export const ADMIN_TAKEN_CONSTRAINT: string = 'UNIQUE'

export const ADMIN_VISIT_FIELDS: AdminVisitFields = {
  COUNTRY: '$.countryCode',
  BROWSER: '$.browser',
  SYSTEM: '$.system',
  DEVICE: '$.device',
  SURFACE: '$.surface',
  PATH: '$.path',
  SOURCE: '$.referrerHost',
}

export const ADMIN_METHOD_PROVIDERS: Record<string, string> = {
  [ADMIN_SIGN_IN_METHODS.GOOGLE]: 'google',
  [ADMIN_SIGN_IN_METHODS.GITHUB]: 'github',
  [ADMIN_SIGN_IN_METHODS.PASSWORD]: DASHBOARD_CREDENTIAL_PROVIDER,
}

export const ADMIN_PROVIDER_SEPARATOR: string = ','

export const ADMIN_USAGE_IDS: string[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
  DASHBOARD_LIMIT_IDS.RECEIVED,
  DASHBOARD_LIMIT_IDS.CONTACTS,
  DASHBOARD_LIMIT_IDS.DOMAINS,
  DASHBOARD_LIMIT_IDS.MEMBERS,
  DASHBOARD_LIMIT_IDS.REQUESTS,
]

export const ADMIN_SENT_USAGE_IDS: string[] = [
  DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
  DASHBOARD_LIMIT_IDS.MARKETING,
]

export const ADMIN_USER_SESSIONS_MAX: number = 50

export const ADMIN_USER_MEMBERSHIPS_MAX: number = 100

export const ADMIN_WORKSPACE_MEMBERS_MAX: number = 200

export const ADMIN_WORKSPACE_DOMAINS_MAX: number = 200

export const ADMIN_SHARES_MAX: number = 12

export const ADMIN_SENDERS_MAX: number = 10

export const ADMIN_VISIT_ACCOUNTS_MAX: number = 20

export const ADMIN_ACTIVITY_AROUND_MS: number = 30 * 60_000

export const ADMIN_ACTIVITY_AROUND_MAX: number = 15

export const ADMIN_NETWORK_MAX: number = 64

export const ADMIN_COUNTED: string[] = [
  DASHBOARD_COLLECTIONS.API_KEYS,
  DASHBOARD_COLLECTIONS.WEBHOOKS,
  DASHBOARD_COLLECTIONS.TEMPLATES,
  DASHBOARD_COLLECTIONS.AUDIENCES,
  DASHBOARD_COLLECTIONS.BROADCASTS,
  DASHBOARD_COLLECTIONS.AUTOMATIONS,
]

export const ADMIN_NO_SENDING: AdminSendingCounts = {
  sent: 0,
  delivered: 0,
  opened: 0,
  clicked: 0,
  bounced: 0,
  complained: 0,
}

export const ADMIN_ID_MAX: number = 128

export const ADMIN_WORD: RegExp = /^[a-z][a-z0-9_]{0,39}$/

export const ADMIN_RECIPIENT_MAX: number = 320

export const ADMIN_LETTER_ID: RegExp = /^[a-z][a-z0-9-]{0,59}$/

export const ADMIN_COUNT: RegExp = /^\d{1,7}$/

export const ADMIN_WORD_STARTS: RegExp = /(^|[^\p{L}\p{N}])(\p{L})/gu

export const ADMIN_DAY_START: string = 'T00:00:00.000Z'

export const ADMIN_DATA_LOG_EVENTS: AdminLogEventNames = {
  READ: 'data_read',
  CHANGED: 'data_changed',
  NOTICE_UNSENT: 'change_notice_unsent',
  BILLING_UNREACHABLE: 'billing_unreachable',
}

export const ADMIN_REFUSAL_NAME: string = 'AdminRefusal'

export const ADMIN_TIME_MAX: number = 8_640_000_000_000_000
