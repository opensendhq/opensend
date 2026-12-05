UPDATE dashboard_rows
SET data = json_set(data, '$.domainId', NULL, '$.domain', NULL)
WHERE collection = 'api_keys' AND json_type(data, '$.domainId') IS NULL;
