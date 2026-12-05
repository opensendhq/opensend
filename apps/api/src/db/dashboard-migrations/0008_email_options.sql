UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.cc', json('[]'),
  '$.bcc', json('[]'),
  '$.replyTo', NULL,
  '$.headers', json('{}'),
  '$.tags', json('{}'),
  '$.attachments', json('[]'),
  '$.scheduledAt', NULL,
  '$.templateId', NULL
)
WHERE collection = 'emails' AND json_type(data, '$.cc') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_age ON dashboard_rows (collection, created_at)
  WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries');
