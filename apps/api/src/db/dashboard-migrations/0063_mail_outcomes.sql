UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.outcome',
  CASE
    WHEN json_extract(data, '$.dueAt') IS NOT NULL THEN 'waiting'
    WHEN json_extract(data, '$.tries') >= 5 THEN 'given_up'
    ELSE 'sent'
  END
)
WHERE collection = 'notices' AND json_type(data, '$.outcome') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.values.at', json_extract(data, '$.values.renews'))
WHERE collection = 'notices'
  AND json_extract(data, '$.kind') = 'renewal_ahead'
  AND json_extract(data, '$.to') = ''
  AND json_type(data, '$.values.renews') IS NOT NULL
  AND json_type(data, '$.values.at') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.aboutWorkspaceId', NULL)
WHERE collection = 'system_mails' AND json_type(data, '$.aboutWorkspaceId') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_mail_about
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.aboutWorkspaceId'), created_at)
  WHERE collection = 'system_mails'
    AND json_extract(data, '$.aboutWorkspaceId') IS NOT NULL;
