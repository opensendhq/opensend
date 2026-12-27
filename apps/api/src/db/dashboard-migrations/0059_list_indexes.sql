DROP INDEX IF EXISTS dashboard_rows_hash;

CREATE INDEX IF NOT EXISTS dashboard_rows_hash
  ON dashboard_rows (collection, json_extract(data, '$.hash'))
  WHERE json_extract(data, '$.hash') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_user;

CREATE INDEX IF NOT EXISTS dashboard_rows_user
  ON dashboard_rows (collection, json_extract(data, '$.userId'))
  WHERE json_extract(data, '$.userId') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_email;

CREATE INDEX IF NOT EXISTS dashboard_rows_email
  ON dashboard_rows (collection, json_extract(data, '$.email'))
  WHERE json_extract(data, '$.email') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_webhook;

CREATE INDEX IF NOT EXISTS dashboard_rows_webhook
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.webhookId'), created_at)
  WHERE collection = 'webhook_deliveries';

CREATE INDEX IF NOT EXISTS dashboard_rows_runs
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.automationId'), created_at)
  WHERE collection = 'automation_runs';

CREATE INDEX IF NOT EXISTS dashboard_rows_sends_status
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.status'), created_at)
  WHERE collection = 'emails';

CREATE INDEX IF NOT EXISTS dashboard_rows_people_status
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.status'), created_at)
  WHERE collection = 'contacts';

CREATE INDEX IF NOT EXISTS dashboard_rows_heard
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.email'), created_at)
  WHERE collection = 'event_logs';

CREATE INDEX IF NOT EXISTS dashboard_rows_log_outcome
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.outcome'), created_at)
  WHERE collection = 'logs';
