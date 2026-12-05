UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.requestId', '',
  '$.error', NULL,
  '$.resourceObject', NULL,
  '$.resourceId', NULL
)
WHERE collection = 'logs' AND json_type(data, '$.requestId') IS NULL;
