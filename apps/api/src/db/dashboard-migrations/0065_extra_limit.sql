UPDATE dashboard_rows
SET data = json_set(data, '$.extraLimit', json('null'))
WHERE collection = 'workspaces' AND json_type(data, '$.extraLimit') IS NULL;
