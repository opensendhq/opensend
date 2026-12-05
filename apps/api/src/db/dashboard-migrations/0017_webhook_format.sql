UPDATE dashboard_rows
SET data = json_set(data, '$.format', 'native')
WHERE collection = 'webhooks' AND json_type(data, '$.format') IS NULL;
