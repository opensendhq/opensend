DROP INDEX IF EXISTS dashboard_rows_due;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices', 'inbound', 'held_emails', 'broadcasts', 'inbox_threads', 'inbox_emails')
    AND json_extract(data, '$.dueAt') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_inbox_address
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.address'), created_at)
  WHERE collection = 'inboxes';

CREATE INDEX IF NOT EXISTS dashboard_rows_inbox_receiving
  ON dashboard_rows (collection, json_extract(data, '$.receivingAddress'))
  WHERE collection = 'inboxes';

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_shelf
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.shelf'), created_at)
  WHERE collection = 'inbox_threads';

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_inbox
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.inboxId'), created_at)
  WHERE collection = 'inbox_threads';

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_waiting
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.waiting'))
  WHERE collection = 'inbox_threads'
    AND json_extract(data, '$.waiting') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_sent
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.sentIn'), created_at)
  WHERE collection = 'inbox_threads'
    AND json_extract(data, '$.sentIn') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_topic
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.topic'), created_at)
  WHERE collection = 'inbox_threads';

CREATE INDEX IF NOT EXISTS dashboard_rows_thread_emails
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.threadId'), created_at)
  WHERE collection = 'inbox_emails';

CREATE INDEX IF NOT EXISTS dashboard_rows_email_message
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.messageId'))
  WHERE collection = 'inbox_emails'
    AND json_extract(data, '$.messageId') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_draft_open
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.openIn'), created_at)
  WHERE collection = 'inbox_drafts'
    AND json_extract(data, '$.openIn') IS NOT NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_draft_thread
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.threadId'), created_at)
  WHERE collection = 'inbox_drafts';

CREATE INDEX IF NOT EXISTS dashboard_rows_draft_inbox
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.inboxId'), created_at)
  WHERE collection = 'inbox_drafts';

CREATE INDEX IF NOT EXISTS dashboard_rows_note_thread
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.threadId'), created_at)
  WHERE collection = 'inbox_notes';

UPDATE dashboard_rows
SET data = json_set(data, '$.receivingAddress', NULL, '$.forwardedAt', NULL, '$.blocked', json('[]'))
WHERE collection = 'inboxes' AND json_type(data, '$.blocked') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.verified', json('false'))
WHERE collection = 'inbox_threads' AND json_type(data, '$.verified') IS NULL;

UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.senderCheck', json_extract(data, '$.senderCheck'),
  '$.newcomer', json(CASE WHEN json_extract(data, '$.newcomer') THEN 'true' ELSE 'false' END),
  '$.automatic', json('false')
)
WHERE collection = 'inbox_emails' AND json_type(data, '$.automatic') IS NULL;
