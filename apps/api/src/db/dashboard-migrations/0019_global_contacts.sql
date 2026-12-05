UPDATE dashboard_rows
SET data = json_set(data, '$.email', lower(json_extract(data, '$.email')))
WHERE collection = 'contacts'
  AND json_extract(data, '$.email') <> lower(json_extract(data, '$.email'));

CREATE INDEX IF NOT EXISTS dashboard_rows_moving
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.email'))
  WHERE collection IN ('memberships', 'contacts');

UPDATE dashboard_rows SET collection = 'memberships' WHERE collection = 'contacts';

INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data)
SELECT
  'contacts',
  workspace_id,
  id,
  created_at,
  MAX(updated_at),
  search,
  json_set(
    json_remove(data, '$.audienceId'),
    '$.properties', json(coalesce(json_extract(data, '$.properties'), '{}')),
    '$.audienceIds', json('[]'),
    '$.topics', json('{}')
  )
FROM dashboard_rows
WHERE collection = 'memberships'
GROUP BY workspace_id, json_extract(data, '$.email');

UPDATE dashboard_rows AS person
SET
  created_at = (
    SELECT MIN(held.created_at)
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = person.workspace_id
      AND json_extract(held.data, '$.email') = json_extract(person.data, '$.email')
  ),
  data = json_set(
    person.data,
    '$.createdAt', (
      SELECT MIN(held.created_at)
      FROM dashboard_rows AS held
      WHERE held.collection = 'memberships'
        AND held.workspace_id = person.workspace_id
        AND json_extract(held.data, '$.email') = json_extract(person.data, '$.email')
    )
  )
WHERE person.collection = 'contacts';

UPDATE dashboard_rows AS person
SET data = json_set(
  person.data,
  '$.status', 'unsubscribed',
  '$.unsubscribedAt', coalesce(
    (
      SELECT MIN(json_extract(held.data, '$.unsubscribedAt'))
      FROM dashboard_rows AS held
      WHERE held.collection = 'memberships'
        AND held.workspace_id = person.workspace_id
        AND json_extract(held.data, '$.email') = json_extract(person.data, '$.email')
        AND json_extract(held.data, '$.status') = 'unsubscribed'
    ),
    person.updated_at
  )
)
WHERE person.collection = 'contacts'
  AND EXISTS (
    SELECT 1
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = person.workspace_id
      AND json_extract(held.data, '$.email') = json_extract(person.data, '$.email')
      AND json_extract(held.data, '$.status') = 'unsubscribed'
  );

UPDATE dashboard_rows AS held
SET data = json_set(
  json_remove(held.data, '$.properties', '$.unsubscribedAt'),
  '$.contactId', (
    SELECT person.id
    FROM dashboard_rows AS person
    WHERE person.collection = 'contacts'
      AND person.workspace_id = held.workspace_id
      AND json_extract(person.data, '$.email') = json_extract(held.data, '$.email')
  ),
  '$.status', (
    SELECT json_extract(person.data, '$.status')
    FROM dashboard_rows AS person
    WHERE person.collection = 'contacts'
      AND person.workspace_id = held.workspace_id
      AND json_extract(person.data, '$.email') = json_extract(held.data, '$.email')
  )
)
WHERE held.collection = 'memberships';

INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data)
SELECT
  'contact_aliases',
  workspace_id,
  id,
  created_at,
  updated_at,
  '',
  json_object(
    'id', id,
    'workspaceId', workspace_id,
    'createdAt', created_at,
    'updatedAt', updated_at,
    'contactId', json_extract(data, '$.contactId')
  )
FROM dashboard_rows
WHERE collection = 'memberships' AND id <> json_extract(data, '$.contactId');

DELETE FROM dashboard_rows
WHERE collection = 'memberships'
  AND rowid NOT IN (
    SELECT MIN(rowid)
    FROM dashboard_rows
    WHERE collection = 'memberships'
    GROUP BY workspace_id, json_extract(data, '$.audienceId'), json_extract(data, '$.contactId')
  );

UPDATE dashboard_rows
SET
  id = json_extract(data, '$.audienceId') || '.' || json_extract(data, '$.contactId'),
  data = json_set(
    data,
    '$.id', json_extract(data, '$.audienceId') || '.' || json_extract(data, '$.contactId')
  )
WHERE collection = 'memberships';

UPDATE dashboard_rows AS person
SET data = json_set(
  person.data,
  '$.audienceIds', json((
    SELECT json_group_array(joined.audience)
    FROM (
      SELECT json_extract(held.data, '$.audienceId') AS audience
      FROM dashboard_rows AS held
      WHERE held.collection = 'memberships'
        AND held.workspace_id = person.workspace_id
        AND json_extract(held.data, '$.email') = json_extract(person.data, '$.email')
      ORDER BY held.created_at, held.rowid
    ) AS joined
  ))
)
WHERE person.collection = 'contacts';

DROP INDEX IF EXISTS dashboard_rows_moving;

DROP INDEX IF EXISTS dashboard_rows_audience;

CREATE INDEX IF NOT EXISTS dashboard_rows_members
  ON dashboard_rows (collection, workspace_id, json_extract(data, '$.audienceId'), created_at)
  WHERE collection = 'memberships';

UPDATE dashboard_rows AS audience
SET data = json_set(
  audience.data,
  '$.contacts', (
    SELECT COUNT(*)
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = audience.workspace_id
      AND json_extract(held.data, '$.audienceId') = audience.id
  ),
  '$.subscribed', (
    SELECT COUNT(*)
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = audience.workspace_id
      AND json_extract(held.data, '$.audienceId') = audience.id
      AND json_extract(held.data, '$.status') = 'subscribed'
  ),
  '$.unsubscribed', (
    SELECT COUNT(*)
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = audience.workspace_id
      AND json_extract(held.data, '$.audienceId') = audience.id
      AND json_extract(held.data, '$.status') = 'unsubscribed'
  )
)
WHERE audience.collection = 'audiences'
  AND EXISTS (
    SELECT 1
    FROM dashboard_rows AS held
    WHERE held.collection = 'memberships'
      AND held.workspace_id = audience.workspace_id
      AND json_extract(held.data, '$.audienceId') = audience.id
  );

UPDATE dashboard_rows AS workspace
SET data = json_set(
  workspace.data,
  '$.usage.contacts', (
    SELECT COUNT(*)
    FROM dashboard_rows AS person
    WHERE person.collection = 'contacts' AND person.workspace_id = workspace.id
  )
)
WHERE workspace.collection = 'workspaces'
  AND EXISTS (
    SELECT 1
    FROM dashboard_rows AS person
    WHERE person.collection = 'contacts' AND person.workspace_id = workspace.id
  );

UPDATE dashboard_rows
SET data = json_set(data, '$.trigger.event', 'contact.joined')
WHERE collection = 'automations'
  AND json_extract(data, '$.trigger.event') = 'contact.created'
  AND json_extract(data, '$.trigger.audienceId') IS NOT NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.live.trigger.event', 'contact.joined')
WHERE collection = 'automations'
  AND json_extract(data, '$.live.trigger.event') = 'contact.created'
  AND json_extract(data, '$.live.trigger.audienceId') IS NOT NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.topicId', NULL)
WHERE collection = 'broadcasts' AND json_type(data, '$.topicId') IS NULL;
