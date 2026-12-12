UPDATE dashboard_rows
SET data = json_set(data, '$.unsubscribeReason', json('null'))
WHERE collection = 'contacts' AND json_type(data, '$.unsubscribeReason') IS NULL;
