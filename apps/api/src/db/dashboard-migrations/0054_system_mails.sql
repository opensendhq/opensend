DROP INDEX IF EXISTS dashboard_rows_age;

CREATE INDEX IF NOT EXISTS dashboard_rows_age ON dashboard_rows (collection, created_at)
  WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits', 'workspace_orders', 'system_mails', 'system_mail_events');
