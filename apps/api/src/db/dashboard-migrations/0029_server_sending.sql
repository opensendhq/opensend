UPDATE dashboard_rows
SET data = json_set(data, '$.sending', json('null'), '$.platformKey', json('null'))
WHERE collection = 'server' AND json_type(data, '$.sending') IS NULL;
