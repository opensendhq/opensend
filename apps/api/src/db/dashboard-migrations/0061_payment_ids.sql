UPDATE dashboard_rows
SET data = json_remove(data, '$.customerId', '$.plan.subscriptionId')
WHERE collection = 'workspaces'
  AND json_extract(data, '$.customerId') IS NOT NULL
  AND json_extract(data, '$.customerId') NOT GLOB 'cus_*';

UPDATE dashboard_rows
SET data = json_remove(data, '$.customerId')
WHERE collection = 'workspace_orders'
  AND json_extract(data, '$.customerId') IS NOT NULL
  AND json_extract(data, '$.customerId') NOT GLOB 'cus_*';

DELETE FROM dashboard_rows
WHERE collection = 'usage_reports'
  AND json_extract(data, '$.customerId') NOT GLOB 'cus_*';
