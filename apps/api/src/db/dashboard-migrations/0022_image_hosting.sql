UPDATE dashboard_rows
SET data = json_set(data, '$.hostImages', json('true'))
WHERE collection = 'workspaces' AND json_type(data, '$.hostImages') IS NULL;

DROP INDEX IF EXISTS dashboard_rows_due;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images')
    AND json_extract(data, '$.dueAt') IS NOT NULL;
