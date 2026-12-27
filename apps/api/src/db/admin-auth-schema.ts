import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const adminAuthUsers = sqliteTable('admin_auth_users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull(),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const adminAuthSessions = sqliteTable(
  'admin_auth_sessions',
  {
    id: text('id').primaryKey(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => adminAuthUsers.id, { onDelete: 'cascade' }),
  },
  (table) => [index('admin_auth_sessions_user').on(table.userId)],
)

export const adminAuthAccounts = sqliteTable(
  'admin_auth_accounts',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => adminAuthUsers.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp_ms' }),
    refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp_ms' }),
    scope: text('scope'),
    password: text('password'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('admin_auth_accounts_user').on(table.userId),
    index('admin_auth_accounts_provider').on(table.providerId, table.accountId),
  ],
)

export const adminAuthVerifications = sqliteTable(
  'admin_auth_verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }),
  },
  (table) => [index('admin_auth_verifications_identifier').on(table.identifier)],
)

export const adminAuthRateLimits = sqliteTable(
  'admin_auth_rate_limits',
  {
    id: text('id').primaryKey(),
    key: text('key').notNull(),
    count: integer('count').notNull(),
    lastRequest: integer('last_request').notNull(),
  },
  (table) => [uniqueIndex('admin_auth_rate_limits_key').on(table.key)],
)

export const adminAuthCodeCaps = sqliteTable('admin_auth_code_caps', {
  id: text('id').primaryKey(),
  count: integer('count').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const adminAccounts = sqliteTable('auth_users', {
  email: text('email').notNull(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull(),
  admin: integer('admin', { mode: 'boolean' }).notNull(),
})

export const adminAuthSchema = {
  user: adminAuthUsers,
  session: adminAuthSessions,
  account: adminAuthAccounts,
  verification: adminAuthVerifications,
  rateLimit: adminAuthRateLimits,
}

export const adminAuthJoined = {
  ...adminAuthSchema,
  userRelations: relations(adminAuthUsers, ({ many }) => ({ accounts: many(adminAuthAccounts) })),
  sessionRelations: relations(adminAuthSessions, ({ one }) => ({
    user: one(adminAuthUsers, {
      fields: [adminAuthSessions.userId],
      references: [adminAuthUsers.id],
    }),
  })),
  accountRelations: relations(adminAuthAccounts, ({ one }) => ({
    user: one(adminAuthUsers, {
      fields: [adminAuthAccounts.userId],
      references: [adminAuthUsers.id],
    }),
  })),
}
