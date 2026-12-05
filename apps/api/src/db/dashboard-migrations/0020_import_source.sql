UPDATE dashboard_rows
SET data = json_remove(json_set(data, '$.source', json_extract(data, '$.provider')), '$.provider')
WHERE collection IN ('imports', 'import_refs') AND json_type(data, '$.provider') IS NOT NULL;
