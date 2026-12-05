UPDATE dashboard_rows
SET data = json_set(data, '$.providerId', NULL)
WHERE collection = 'emails' AND json_type(data, '$.providerId') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.platformDomainId', NULL, '$.platformRouteId', NULL)
WHERE collection = 'domains' AND json_type(data, '$.platformDomainId') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_provider
  ON dashboard_rows (collection, json_extract(data, '$.providerId'))
  WHERE collection = 'emails';

CREATE INDEX IF NOT EXISTS dashboard_rows_platform_domain
  ON dashboard_rows (collection, json_extract(data, '$.platformDomainId'))
  WHERE collection = 'domains';
