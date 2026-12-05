UPDATE dashboard_rows
SET data = json_set(data, '$.mode', 'live')
WHERE collection IN ('api_keys', 'emails') AND json_extract(data, '$.mode') IS NULL;
