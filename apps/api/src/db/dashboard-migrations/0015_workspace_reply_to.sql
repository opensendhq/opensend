UPDATE dashboard_rows
SET data = json_set(data, '$.replyTo', '')
WHERE collection = 'workspaces' AND json_type(data, '$.replyTo') IS NULL;
