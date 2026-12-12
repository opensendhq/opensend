CREATE TABLE IF NOT EXISTS admin_changes (
  id TEXT PRIMARY KEY NOT NULL,
  created_at INTEGER NOT NULL,
  admin_email TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  target_kind TEXT NOT NULL,
  target_id TEXT NOT NULL,
  fields TEXT NOT NULL CHECK (json_valid(fields))
);

CREATE INDEX IF NOT EXISTS admin_changes_target ON admin_changes (target_kind, target_id, created_at);
