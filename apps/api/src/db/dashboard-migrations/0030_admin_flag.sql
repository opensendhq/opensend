ALTER TABLE auth_users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0;

CREATE TRIGGER auth_users_admin_ends_with_email
AFTER UPDATE OF email ON auth_users
FOR EACH ROW
WHEN NEW.email <> OLD.email AND NEW.admin <> 0
BEGIN
  UPDATE auth_users SET admin = 0 WHERE id = NEW.id;
END;
