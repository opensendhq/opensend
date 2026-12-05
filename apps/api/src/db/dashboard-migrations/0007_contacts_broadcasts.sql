UPDATE dashboard_rows
SET data = json_set(data, '$.from', '', '$.html', NULL, '$.text', NULL, '$.cursor', 0, '$.failed', 0)
WHERE collection = 'broadcasts' AND json_type(data, '$.cursor') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_audience
  ON dashboard_rows (collection, json_extract(data, '$.audienceId'))
  WHERE collection = 'contacts';

CREATE INDEX IF NOT EXISTS dashboard_rows_status
  ON dashboard_rows (collection, json_extract(data, '$.status'))
  WHERE collection = 'broadcasts';
