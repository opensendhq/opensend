DELETE FROM auth_rate_limits;

DROP INDEX IF EXISTS auth_rate_limits_key;

CREATE UNIQUE INDEX auth_rate_limits_key ON auth_rate_limits (key);

DELETE FROM admin_auth_rate_limits;

DROP INDEX IF EXISTS admin_auth_rate_limits_key;

CREATE UNIQUE INDEX admin_auth_rate_limits_key ON admin_auth_rate_limits (key);
