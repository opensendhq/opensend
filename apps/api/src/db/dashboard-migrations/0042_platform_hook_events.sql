UPDATE dashboard_rows
SET data = json_set(data, '$.hookEvents', NULL)
WHERE collection = 'platform_links' AND json_type(data, '$.hookEvents') IS NULL;
