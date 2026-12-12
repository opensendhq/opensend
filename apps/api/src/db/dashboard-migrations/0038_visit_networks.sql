CREATE INDEX IF NOT EXISTS dashboard_rows_visit_network ON dashboard_rows (json_extract(data, '$.ip'), created_at)
  WHERE collection = 'visits';
