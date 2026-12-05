UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.text', NULL,
  '$.from', '',
  '$.replyTo', '',
  '$.defaults', json('{}')
)
WHERE collection = 'templates' AND json_type(data, '$.defaults') IS NULL;

UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.published.text', NULL,
  '$.published.from', '',
  '$.published.replyTo', '',
  '$.published.defaults', json('{}')
)
WHERE collection = 'templates'
  AND json_type(data, '$.published') = 'object'
  AND json_type(data, '$.published.defaults') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.replyTo', '')
WHERE collection = 'broadcasts' AND json_type(data, '$.replyTo') IS NULL;
