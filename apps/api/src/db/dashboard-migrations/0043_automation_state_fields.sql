UPDATE dashboard_rows
SET data = json_set(data, '$.backfill', NULL)
WHERE collection = 'automation_states' AND json_type(data, '$.backfill') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.sweepLast', NULL)
WHERE collection = 'automation_states' AND json_type(data, '$.sweepLast') IS NULL;
