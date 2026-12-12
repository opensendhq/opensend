CREATE INDEX IF NOT EXISTS dashboard_rows_sends_age ON dashboard_rows (collection, created_at)
  WHERE collection = 'emails';

CREATE INDEX IF NOT EXISTS dashboard_rows_sends_id ON dashboard_rows (collection, id)
  WHERE collection = 'emails';
