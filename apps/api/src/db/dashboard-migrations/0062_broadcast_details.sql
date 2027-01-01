UPDATE dashboard_rows
SET data = json_set(data, '$.pausedDetail', '', '$.failedDetail', '')
WHERE collection = 'broadcasts' AND json_type(data, '$.pausedDetail') IS NULL;
