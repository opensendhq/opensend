UPDATE dashboard_rows
SET data = json_set(data, '$.openTracking', json('false'), '$.clickTracking', json('false'))
WHERE collection = 'domains'
  AND (
    json_extract(data, '$.platformDomainId') = json_extract(data, '$.name')
    OR json_extract(data, '$.platformDomainId') LIKE 'cloudflare:%'
  );

UPDATE dashboard_rows
SET data = json_set(data, '$.openTracking', json('false'), '$.clickTracking', json('false'))
WHERE collection = 'broadcasts'
  AND EXISTS (
    SELECT 1
    FROM dashboard_rows AS domains
    WHERE domains.collection = 'domains'
      AND domains.workspace_id = dashboard_rows.workspace_id
      AND (
        json_extract(domains.data, '$.platformDomainId') = json_extract(domains.data, '$.name')
        OR json_extract(domains.data, '$.platformDomainId') LIKE 'cloudflare:%'
      )
      AND (
        domains.created_at <= dashboard_rows.created_at
        OR json_extract(dashboard_rows.data, '$.status') <> 'sent'
      )
  );
