UPDATE dashboard_rows
SET data = json_set(data, '$.openTracking', json('true'), '$.clickTracking', json('true'))
WHERE collection = 'broadcasts' AND json_type(data, '$.openTracking') IS NULL;
