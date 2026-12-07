UPDATE dashboard_rows
SET data = json_set(data, '$.expiresAt', json('null'))
WHERE collection = 'api_keys' AND json_type(data, '$.expiresAt') IS NULL;
