UPDATE dashboard_rows
SET data = json_set(data, '$.image', json('null'))
WHERE collection = 'workspaces' AND json_type(data, '$.image') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.named', json('true'))
WHERE collection = 'workspaces' AND json_type(data, '$.named') IS NULL;
