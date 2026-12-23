#!/usr/bin/env bash

SERVER_URL=https://mail.example.com
SETUP_CODE=

set -euo pipefail

NAME=opensend
SERVER_NAME=@open-send/server
SERVER_PACKAGE="${SERVER_PACKAGE:-$SERVER_NAME}"
ENGINE_NAME=@nextmail/engine
ENGINE_PACKAGE="${ENGINE_PACKAGE-$ENGINE_NAME}"
URL="${1:-${SERVER_URL:-}}"
EMAIL="${2:-${OWNER_EMAIL:-}}"
CODE="${SETUP_CODE:-}"
ROOT="${INSTALL_ROOT:-}"

APP_DIR="$ROOT/opt/$NAME"
DATA_DIR="$ROOT/var/lib/$NAME"
SETTINGS_DIR="$ROOT/etc/$NAME"
BUN="$ROOT/usr/local/bin/bun"
COMMAND="$ROOT/usr/local/bin/$NAME-server"
CADDYFILE="$ROOT/etc/caddy/Caddyfile"

export HOME="${HOME:-/root}"
export DEBIAN_FRONTEND=noninteractive
export NEEDRESTART_SUSPEND=1

say() { printf '\033[1;36m[%s]\033[0m %s\n' "$NAME" "$1"; }
die() { printf '\033[1;31m[%s]\033[0m %s\n' "$NAME" "$1" >&2; exit 1; }

packages() {
  for _ in $(seq 1 10); do
    apt-get -o DPkg::Lock::Timeout=120 "$@" && return 0
    sleep 6
  done
  die "The package manager is busy or failed. Read the lines above, then run this again."
}

terminal() { (exec </dev/tty) 2>/dev/null; }

[ "$(id -u)" = 0 ] || die "Run this as root."
command -v apt-get >/dev/null 2>&1 || die "This installer is for Debian and Ubuntu."
command -v systemctl >/dev/null 2>&1 || die "This installer needs systemd."
case "$URL" in
  https://example.com | https://*.example.com | https://*.example.com/)
    die "Put your own address in place of the example, such as https://mail.your-domain.com" ;;
  https://*.*) ;;
  *) die "Say where people will open it: install.sh https://mail.example.com" ;;
esac
case "$CODE" in
  *[!A-Za-z0-9._-]*) die "The setup code may hold letters, digits, dashes, dots and underscores, and nothing else." ;;
esac
PLAIN="${CODE//-/}"
[ -z "$CODE" ] || [ "${#PLAIN}" -ge 12 ] || die "The setup code needs at least 12 letters or digits."

say "installing what it needs"
packages update -qq
packages install -y -qq curl unzip ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https

if ! command -v caddy >/dev/null 2>&1; then
  say "installing the proxy that serves https"
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key |
    gpg --dearmor --yes -o "$ROOT/usr/share/keyrings/caddy-stable-archive-keyring.gpg"
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt >"$ROOT/etc/apt/sources.list.d/caddy-stable.list"
  packages update -qq
  packages install -y -qq caddy
fi

if [ ! -x "$BUN" ]; then
  say "installing the runtime"
  curl -fsSL https://bun.sh/install | BUN_INSTALL="$ROOT/usr/local" bash >/dev/null
fi

id -u "$NAME" >/dev/null 2>&1 ||
  useradd --system --home-dir "$DATA_DIR" --shell /usr/sbin/nologin "$NAME"
install -d -o "$NAME" -g "$NAME" -m 0700 "$DATA_DIR"
runuser -u "$NAME" -- mkdir -p -m 0700 "$DATA_DIR/tls"
install -d -m 0755 "$APP_DIR"

say "installing the server"
cd "$APP_DIR"
[ -f package.json ] || printf '{"private":true}\n' >package.json
"$BUN" add "$SERVER_PACKAGE"
if [ "$ENGINE_PACKAGE" = "$ENGINE_NAME" ]; then
  ENGINE_RANGE="$("$BUN" -e "process.stdout.write(require('./node_modules/$SERVER_NAME/package.json').peerDependencies?.['$ENGINE_NAME'] ?? '')" 2>/dev/null || true)"
  [ -z "$ENGINE_RANGE" ] || ENGINE_PACKAGE="$ENGINE_NAME@$ENGINE_RANGE"
fi
if [ -n "$ENGINE_PACKAGE" ]; then
  if "$BUN" add "$ENGINE_PACKAGE" >/dev/null 2>&1; then
    say "installed the engine, which sends from this server"
  else
    say "the engine could not be installed, so this server sends through Nextmail or OpenEmail with a key you give on the setup page. Run this again to try it once more."
  fi
fi

say "writing the settings, the service and the proxy entry"
"$BUN" "$APP_DIR/node_modules/.bin/$NAME-server" setup --url "$URL" ${CODE:+--setup-code "$CODE"} ${ROOT:+--root "$ROOT"}

grep -qF "import $SETTINGS_DIR/Caddyfile" "$CADDYFILE" 2>/dev/null ||
  printf '\nimport %s/Caddyfile\n' "$SETTINGS_DIR" >>"$CADDYFILE"
systemctl daemon-reload
systemctl reload caddy || systemctl restart caddy
systemctl enable --now "$NAME-certificate.timer"

say "waiting for the certificate"
CERTIFIED=no
for _ in $(seq 1 24); do
  if systemctl start "$NAME-certificate.service" 2>/dev/null; then
    CERTIFIED=yes
    break
  fi
  sleep 5
done
[ "$CERTIFIED" = yes ] ||
  say "no certificate yet: check that the name points here and that ports 80 and 443 are open. Mail will use it once it arrives."

OWNED=no
"$COMMAND" owner >/dev/null 2>&1 && OWNED=yes
if [ "$OWNED" = no ] && [ -n "$EMAIL" ] && terminal; then
  printf 'Password for %s: ' "$EMAIL" >/dev/tty
  IFS= read -rs FIRST </dev/tty
  printf '\nPassword again: ' >/dev/tty
  IFS= read -rs SECOND </dev/tty
  printf '\n' >/dev/tty
  if [ "$FIRST" != "$SECOND" ]; then
    say "the two passwords are not the same"
  elif printf '%s\n' "$FIRST" | "$COMMAND" owner "$EMAIL" --password-stdin; then
    OWNED=yes
  fi
fi

systemctl enable "$NAME"
systemctl restart "$NAME"

say "it is running at $URL"
if [ "$OWNED" = no ]; then
  say "nobody owns it yet"
  { "$COMMAND" owner 2>/dev/null || true; } | tail -n +2 | while IFS= read -r LINE; do say "$LINE"; done
fi
if [ -d "$APP_DIR/node_modules/$ENGINE_NAME" ]; then
  say "next: open port 25 both ways, give this address a PTR record, and add your domain in the dashboard"
else
  say "to send: choose Nextmail or OpenEmail on the setup page and give it an API key, then add your domain in the dashboard"
fi
say "for SMTP: once $DATA_DIR/tls/cert.pem exists, add SERVER_SMTP_PORT=465 to $SETTINGS_DIR/server.env, open port 465 (ufw allow 465/tcp if a firewall runs) and run $NAME-server restart"
say "commands: $NAME-server status | logs | restart | upgrade | owner <email> | password <email>"
