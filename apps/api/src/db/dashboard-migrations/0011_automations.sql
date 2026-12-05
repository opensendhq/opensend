UPDATE dashboard_rows
SET data = json_set(data, '$.properties', json('{}'))
WHERE collection = 'contacts' AND json_type(data, '$.properties') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.automation', NULL)
WHERE collection = 'emails' AND json_type(data, '$.automation') IS NULL;

UPDATE dashboard_rows
SET
  search = lower(
    coalesce(json_extract(data, '$.name'), '') || ' ' || coalesce(json_extract(data, '$.description'), '')
  ),
  data = json_set(
    json_remove(data, '$.flow', '$.steps', '$.inFlow', '$.runs', '$.completed', '$.lastRunAt'),
    '$.status', 'draft',
    '$.pauseMode', NULL,
    '$.pausedReason', NULL,
    '$.pausedDetail', '',
    '$.cancelBefore', NULL,
    '$.trigger', json_object(
      'kind',
      CASE json_extract(data, '$.trigger') WHEN 'schedule' THEN 'schedule' ELSE 'event' END
    ),
    '$.settings', json(
      '{"timezone":"UTC","reentry":"after_exit","reentryAfterDays":0,"window":null,"exitOn":[],"respectUnsubscribes":true}'
    ),
    '$.stepCount', 0,
    '$.version', 0,
    '$.publishedAt', NULL,
    '$.changed', json('false'),
    '$.live', NULL
  )
WHERE collection = 'automations' AND json_type(data, '$.version') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs')
    AND json_extract(data, '$.dueAt') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_wait
  ON dashboard_rows (collection, json_extract(data, '$.waitKey'))
  WHERE collection = 'automation_runs' AND json_extract(data, '$.waitKey') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_active
  ON dashboard_rows (collection, json_extract(data, '$.activeKey'))
  WHERE collection = 'automation_runs' AND json_extract(data, '$.activeKey') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_parked
  ON dashboard_rows (collection, json_extract(data, '$.parked'))
  WHERE collection = 'automation_runs' AND json_extract(data, '$.parked') IS NOT NULL;

DROP INDEX IF EXISTS dashboard_rows_age;

CREATE INDEX IF NOT EXISTS dashboard_rows_age ON dashboard_rows (collection, created_at)
  WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs');
