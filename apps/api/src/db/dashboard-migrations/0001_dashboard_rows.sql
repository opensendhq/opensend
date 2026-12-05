CREATE TABLE dashboard_rows (
  collection TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  search TEXT NOT NULL,
  data TEXT NOT NULL
);

CREATE UNIQUE INDEX dashboard_rows_key ON dashboard_rows (collection, workspace_id, id);

CREATE INDEX dashboard_rows_recent ON dashboard_rows (collection, workspace_id, created_at);

CREATE INDEX dashboard_rows_hash ON dashboard_rows (collection, json_extract(data, '$.hash'));
