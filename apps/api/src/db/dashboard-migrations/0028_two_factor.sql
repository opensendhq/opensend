ALTER TABLE auth_users ADD COLUMN two_factor_enabled INTEGER NOT NULL DEFAULT 0;

ALTER TABLE auth_sessions ADD COLUMN two_factor_verified_at INTEGER;

UPDATE dashboard_rows
SET data = json_set(data, '$.requireTwoFactor', json('false'))
WHERE collection = 'workspaces' AND json_type(data, '$.requireTwoFactor') IS NULL;

UPDATE dashboard_rows
SET data = json_set(data, '$.twoFactor', json('false'))
WHERE collection = 'members' AND json_type(data, '$.twoFactor') IS NULL;
