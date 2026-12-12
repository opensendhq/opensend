UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.topicId',
  (
    SELECT json_extract(email.data, '$.topicId')
    FROM dashboard_rows AS email
    WHERE email.collection = 'emails'
      AND email.workspace_id = dashboard_rows.workspace_id
      AND email.id = dashboard_rows.id
  )
)
WHERE collection = 'held_emails' AND json_type(data, '$.topicId') IS NULL;
