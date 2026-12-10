DROP INDEX IF EXISTS dashboard_rows_due;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices')
    AND json_extract(data, '$.dueAt') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_age;

CREATE INDEX IF NOT EXISTS dashboard_rows_age ON dashboard_rows (collection, created_at)
  WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices');
