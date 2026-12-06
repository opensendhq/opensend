CREATE TABLE admin_auth_users (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER NOT NULL,
  image TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE admin_auth_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  expires_at INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  user_id TEXT NOT NULL REFERENCES admin_auth_users (id) ON DELETE CASCADE
);

CREATE INDEX admin_auth_sessions_user ON admin_auth_sessions (user_id);

CREATE TABLE admin_auth_accounts (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES admin_auth_users (id) ON DELETE CASCADE,
  access_token TEXT,
  refresh_token TEXT,
  id_token TEXT,
  access_token_expires_at INTEGER,
  refresh_token_expires_at INTEGER,
  scope TEXT,
  password TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX admin_auth_accounts_user ON admin_auth_accounts (user_id);

CREATE INDEX admin_auth_accounts_provider ON admin_auth_accounts (provider_id, account_id);

CREATE TABLE admin_auth_verifications (
  id TEXT PRIMARY KEY NOT NULL,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE INDEX admin_auth_verifications_identifier ON admin_auth_verifications (identifier);

CREATE TABLE admin_auth_rate_limits (
  id TEXT PRIMARY KEY NOT NULL,
  key TEXT NOT NULL,
  count INTEGER NOT NULL,
  last_request INTEGER NOT NULL
);

CREATE INDEX admin_auth_rate_limits_key ON admin_auth_rate_limits (key);

CREATE TABLE admin_auth_code_caps (
  id TEXT PRIMARY KEY NOT NULL,
  count INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
