UPDATE dashboard_rows
SET data = json_set(data, '$.settings.frequencyCap', NULL)
WHERE collection = 'automations' AND json_type(data, '$.settings.frequencyCap') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.settings.timezoneProperty', NULL)
WHERE collection = 'automations' AND json_type(data, '$.settings.timezoneProperty') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.live.settings.frequencyCap', NULL)
WHERE collection = 'automations'
  AND json_type(data, '$.live') = 'object'
  AND json_type(data, '$.live.settings.frequencyCap') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.live.settings.timezoneProperty', NULL)
WHERE collection = 'automations'
  AND json_type(data, '$.live') = 'object'
  AND json_type(data, '$.live.settings.timezoneProperty') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.trigger', NULL, '$.settings', NULL, '$.publishedAt', NULL)
WHERE collection = 'automation_flows' AND json_type(data, '$.publishedAt') IS NULL;

UPDATE dashboard_rows
SET data = json_set(
  dashboard_rows.data,
  '$.trigger', json(json_extract(owner.data, '$.live.trigger')),
  '$.settings', json(json_extract(owner.data, '$.live.settings')),
  '$.publishedAt', json_extract(owner.data, '$.publishedAt')
)
FROM dashboard_rows AS owner
WHERE dashboard_rows.collection = 'automation_flows'
  AND owner.collection = 'automations'
  AND owner.workspace_id = dashboard_rows.workspace_id
  AND json_type(owner.data, '$.live') = 'object'
  AND dashboard_rows.id = owner.id || '.v' || json_extract(owner.data, '$.version');

UPDATE dashboard_rows
SET data = json_set(data, '$.loops', json('{}'), '$.visits', json('{}'))
WHERE collection = 'automation_runs' AND json_type(data, '$.visits') IS NULL;
