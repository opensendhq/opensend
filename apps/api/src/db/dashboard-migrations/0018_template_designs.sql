UPDATE dashboard_rows
SET data = json_set(data, '$.design', NULL)
WHERE collection = 'templates' AND json_type(data, '$.design') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.published.design', NULL)
WHERE collection = 'templates'
  AND json_type(data, '$.published') = 'object'
  AND json_type(data, '$.published.design') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.design', NULL)
WHERE collection = 'template_versions' AND json_type(data, '$.design') IS NULL;
