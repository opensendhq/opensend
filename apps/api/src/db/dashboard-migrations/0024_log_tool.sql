UPDATE dashboard_rows
SET data = json_set(data, '$.tool', NULL)
WHERE collection = 'logs' AND json_type(data, '$.tool') IS NULL;
