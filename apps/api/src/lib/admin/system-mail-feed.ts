import { ADMIN_SQL, ADMIN_SYSTEM_MAIL_HAPPENED_EVENTS } from '#api/constants/admin-data'
import {
  adminMarks,
  adminRows,
  adminSpellings,
  adminText,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminSystemMailEventOf } from '#api/lib/admin/system-mails'
import type { AdminListBody, AdminSystemMailFeedRow } from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminSystemMailFeedInput,
  AdminSystemMailFeedRecord,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const typesClause = (types: string[]): AdminClause => ({
  sql: `${ADMIN_SQL.SYSTEM_MAIL_FEED_TYPES}${adminMarks(types.length)}${ADMIN_SQL.CLOSE}`,
  values: types,
})

export const adminSystemMailEventClauses = ({
  happened,
  window,
}: Pick<AdminSystemMailFeedInput, 'happened' | 'window'>): AdminClause[] => [
  { sql: ADMIN_SQL.SYSTEM_MAIL_FEED_SCOPE, values: [] },
  ...(happened ? [typesClause(ADMIN_SYSTEM_MAIL_HAPPENED_EVENTS[happened])] : []),
  ...(window
    ? [
        { sql: ADMIN_SQL.SYSTEM_MAIL_FEED_SINCE, values: [window.from] },
        { sql: ADMIN_SQL.SYSTEM_MAIL_FEED_UNTIL, values: [window.to] },
      ]
    : []),
]

const searchClauses = (search: string): AdminClause[] => {
  if (!search) return []
  const [lowered, typed, raised, titled] = adminSpellings(search)
  return [
    {
      sql: ADMIN_SQL.SYSTEM_MAIL_FEED_SEARCH,
      values: [typed, lowered, lowered, lowered, typed, raised, titled],
    },
  ]
}

const feedRowOf = (record: AdminSystemMailFeedRecord): AdminSystemMailFeedRow => ({
  ...adminSystemMailEventOf(record),
  mail: {
    id: record.mailId,
    to: adminText(record.recipient),
    letter: adminText(record.letter),
    subject: adminText(record.subject),
  },
})

export const adminSystemMailFeed = async (
  db: DashboardSqlDatabase,
  input: AdminSystemMailFeedInput,
): Promise<AdminListBody<AdminSystemMailFeedRow>> => {
  const where = adminWhere([...adminSystemMailEventClauses(input), ...searchClauses(input.search)])
  const [records, total] = await Promise.all([
    adminRows<AdminSystemMailFeedRecord>(
      db,
      `${ADMIN_SQL.SYSTEM_MAIL_FEED}${where.sql}${ADMIN_SQL.SYSTEM_MAIL_FEED_ORDER}`,
      [...where.values, input.limit, input.offset],
    ),
    adminTotal(db, `${ADMIN_SQL.SYSTEM_MAIL_FEED_COUNT}${where.sql}`, where.values),
  ])
  return { data: records.map(feedRowOf), total, limit: input.limit, offset: input.offset }
}
