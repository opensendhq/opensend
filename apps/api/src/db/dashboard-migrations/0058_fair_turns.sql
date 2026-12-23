DROP INDEX IF EXISTS dashboard_rows_due;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices', 'inbound', 'held_emails', 'broadcasts')
    AND json_extract(data, '$.dueAt') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_state;

CREATE INDEX IF NOT EXISTS dashboard_rows_retry
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.nextAttemptAt'))
  WHERE collection = 'webhook_deliveries'
    AND json_extract(data, '$.nextAttemptAt') IS NOT NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.unverifiedSince', NULL)
WHERE collection = 'broadcasts' AND json_type(data, '$.unverifiedSince') IS NULL;
