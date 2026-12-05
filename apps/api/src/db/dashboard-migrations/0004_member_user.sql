UPDATE dashboard_rows
SET data = json_set(data, '$.userId', json('null'))
WHERE collection = 'members' AND json_type(data, '$.userId') IS NULL;

CREATE INDEX dashboard_rows_user ON dashboard_rows (collection, json_extract(data, '$.userId'));

CREATE INDEX dashboard_rows_email ON dashboard_rows (collection, json_extract(data, '$.email'));
