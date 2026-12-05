UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.version',
  CASE WHEN json_type(data, '$.published') = 'object' THEN 1 ELSE 0 END
)
WHERE collection = 'templates' AND json_type(data, '$.version') IS NULL;

INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data)
SELECT
  'template_versions',
  workspace_id,
  id || '.v1',
  json_extract(data, '$.published.at'),
  json_extract(data, '$.published.at'),
  '',
  json_object(
    'id', id || '.v1',
    'workspaceId', workspace_id,
    'createdAt', json_extract(data, '$.published.at'),
    'updatedAt', json_extract(data, '$.published.at'),
    'templateId', id,
    'version', 1,
    'publishedAt', json_extract(data, '$.published.at'),
    'subject', coalesce(json_extract(data, '$.published.subject'), ''),
    'html', coalesce(json_extract(data, '$.published.html'), ''),
    'text', json_extract(data, '$.published.text'),
    'from', coalesce(json_extract(data, '$.published.from'), ''),
    'replyTo', coalesce(json_extract(data, '$.published.replyTo'), ''),
    'defaults', json(coalesce(json_extract(data, '$.published.defaults'), '{}'))
  )
FROM dashboard_rows
WHERE collection = 'templates'
  AND json_type(data, '$.published') = 'object'
  AND json_extract(data, '$.version') = 1
ON CONFLICT (collection, workspace_id, id) DO NOTHING;
