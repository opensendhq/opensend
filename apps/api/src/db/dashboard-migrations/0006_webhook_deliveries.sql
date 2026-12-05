UPDATE dashboard_rows
SET data = json_set(data, '$.lastDeliveryAt', NULL, '$.lastStatus', NULL)
WHERE collection = 'webhooks' AND json_type(data, '$.lastDeliveryAt') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_state
  ON dashboard_rows (collection, json_extract(data, '$.state'))
  WHERE collection = 'webhook_deliveries';

CREATE INDEX IF NOT EXISTS dashboard_rows_webhook
  ON dashboard_rows (collection, json_extract(data, '$.webhookId'))
  WHERE collection = 'webhook_deliveries';
