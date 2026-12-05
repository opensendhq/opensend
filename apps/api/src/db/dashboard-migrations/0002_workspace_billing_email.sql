UPDATE dashboard_rows
SET data = json_set(data, '$.billingEmail', '')
WHERE collection = 'workspaces' AND json_type(data, '$.billingEmail') IS NULL;
