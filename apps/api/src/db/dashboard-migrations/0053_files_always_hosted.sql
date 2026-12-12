UPDATE dashboard_rows
SET data = json_set(data, '$.hostImages', json('true'), '$.imageSweep', 'due')
WHERE collection = 'workspaces' AND json_type(data, '$.hostImages') = 'false';

UPDATE dashboard_rows
SET data = json_set(data, '$.kind', 'image')
WHERE collection = 'images' AND json_type(data, '$.kind') IS NULL;
