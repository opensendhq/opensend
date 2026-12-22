DROP INDEX IF EXISTS dashboard_rows_due;

CREATE INDEX IF NOT EXISTS dashboard_rows_due
  ON dashboard_rows (collection, json_extract(data, '$.dueAt'))
  WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices', 'inbound', 'held_emails', 'broadcasts')
    AND json_extract(data, '$.dueAt') IS NOT NULL;

UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.dueAt', CASE
    WHEN json_extract(data, '$.status') IN ('scheduled', 'sending')
    THEN coalesce(json_extract(data, '$.scheduledAt'), created_at)
  END,
  '$.after', NULL,
  '$.going', json('[]'),
  '$.aside', json('{}'),
  '$.pausedReason', NULL
)
WHERE collection = 'broadcasts' AND json_type(data, '$.going') IS NULL;

UPDATE dashboard_rows AS broadcast
SET data = json_set(
  broadcast.data,
  '$.after', json_extract(broadcast.data, '$.audienceId') || '.~',
  '$.going', json((
    SELECT json_group_array(json(waiting.people))
    FROM (
      SELECT json_group_array(reader.contact) AS people
      FROM (
        SELECT
          json_extract(member.data, '$.contactId') AS contact,
          ROW_NUMBER() OVER (ORDER BY member.created_at, member.rowid) - 1 AS place
        FROM dashboard_rows AS member
        WHERE member.collection = 'memberships'
          AND member.workspace_id = broadcast.workspace_id
          AND json_extract(member.data, '$.audienceId') = json_extract(broadcast.data, '$.audienceId')
          AND json_extract(member.data, '$.status') = 'subscribed'
      ) AS reader
      WHERE reader.place >= json_extract(broadcast.data, '$.cursor')
      GROUP BY reader.place / 25
    ) AS waiting
  ))
)
WHERE broadcast.collection = 'broadcasts'
  AND json_extract(broadcast.data, '$.status') = 'sending'
  AND json_extract(broadcast.data, '$.cursor') > 0
  AND json_extract(broadcast.data, '$.after') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.limitId', NULL)
WHERE collection = 'automation_states' AND json_type(data, '$.limitId') IS NULL;

UPDATE dashboard_rows AS state
SET data = json_set(state.data, '$.dueAt', state.updated_at)
WHERE state.collection = 'automation_states'
  AND EXISTS (
    SELECT 1
    FROM dashboard_rows AS automation
    WHERE automation.collection = 'automations'
      AND automation.workspace_id = state.workspace_id
      AND automation.id = state.id
      AND json_extract(automation.data, '$.status') = 'paused'
      AND json_extract(automation.data, '$.pausedReason') = 'limit'
  );
