UPDATE dashboard_rows
SET data = json_set(data, '$.mode', 'live')
WHERE collection = 'logs' AND json_type(data, '$.mode') IS NULL;
