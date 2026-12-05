UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.published',
  CASE
    WHEN json_extract(data, '$.status') = 'published' THEN json_object(
      'subject', json_extract(data, '$.subject'),
      'html', json_extract(data, '$.html'),
      'at', updated_at
    )
    ELSE NULL
  END
)
WHERE collection = 'templates' AND json_type(data, '$.published') IS NULL;
