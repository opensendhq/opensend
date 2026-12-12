INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data)
SELECT
  'storage_measures',
  '_',
  'storage',
  CAST(strftime('%s', 'now') AS INTEGER) * 1000,
  CAST(strftime('%s', 'now') AS INTEGER) * 1000,
  '',
  json_object(
    'id', 'storage',
    'workspaceId', '_',
    'createdAt', CAST(strftime('%s', 'now') AS INTEGER) * 1000,
    'updatedAt', CAST(strftime('%s', 'now') AS INTEGER) * 1000,
    'workspaces', json_group_array(id),
    'phase', 'images',
    'after', NULL,
    'afterAt', NULL,
    'found', 0
  )
FROM dashboard_rows
WHERE collection = 'workspaces'
HAVING COUNT(*) > 0
ON CONFLICT (collection, workspace_id, id) DO UPDATE SET
  updated_at = excluded.updated_at,
  data = excluded.data;
