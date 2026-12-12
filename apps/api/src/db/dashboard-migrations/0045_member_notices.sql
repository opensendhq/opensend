UPDATE dashboard_rows
SET data = json_set(data, '$.notices', json('{"usage":true,"billing":true}'))
WHERE collection = 'members' AND json_extract(data, '$.notices') IS NULL;

DROP INDEX IF EXISTS dashboard_rows_age;

CREATE INDEX IF NOT EXISTS dashboard_rows_age ON dashboard_rows (collection, created_at)
  WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits', 'workspace_orders');
