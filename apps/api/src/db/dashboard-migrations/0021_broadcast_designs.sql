UPDATE dashboard_rows
SET data = json_set(data, '$.design', NULL)
WHERE collection = 'broadcasts' AND json_type(data, '$.design') IS NULL;
