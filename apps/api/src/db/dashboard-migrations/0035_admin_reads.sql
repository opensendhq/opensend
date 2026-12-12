CREATE INDEX IF NOT EXISTS dashboard_rows_span ON dashboard_rows (collection, created_at)
  WHERE collection IN ('workspaces', 'metric_days');

CREATE INDEX IF NOT EXISTS auth_users_created ON auth_users (created_at);
