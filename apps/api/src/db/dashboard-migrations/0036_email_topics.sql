UPDATE dashboard_rows
SET data = json_set(data, '$.topicId', json('null'))
WHERE collection = 'emails' AND json_type(data, '$.topicId') IS NULL;
