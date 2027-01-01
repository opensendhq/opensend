#!/usr/bin/env bash

SERVER_URL=https://mail.example.com
SETUP_CODE=

set -euo pipefail

main() {
NAME=opensend
IMAGE="${OPENSEND_IMAGE:-ghcr.io/opensendhq/opensend}"
VERSION="${OPENSEND_VERSION:-}"
GIVEN="${1:-${SERVER_NAME:-${SERVER_URL:-}}}"
CODE="${SETUP_CODE:-}"
ROOT="${INSTALL_ROOT:-}"
DOCKER_INSTALLER="${DOCKER_INSTALLER:-https://get.docker.com}"

DIR="$ROOT/opt/$NAME"
SHIPPED="/opt/$NAME/node_modules/@open-send/server/compose.yaml"
SETTINGS="$DIR/.env"
COMMAND="$ROOT/usr/local/bin/$NAME-server"

export HOME="${HOME:-/root}"
export DEBIAN_FRONTEND=noninteractive

say() { printf '\033[1;36m[%s]\033[0m %s\n' "$NAME" "$1"; }
die() { printf '\033[1;31m[%s]\033[0m %s\n' "$NAME" "$1" >&2; exit 1; }

terminal() { (exec </dev/tty) 2>/dev/null; }

setting() {
  [ -f "$SETTINGS" ] || return 0
  sed -n "s/^$1=//p" "$SETTINGS" | tail -n 1
}

keep() {
  if grep -q "^$1=" "$SETTINGS" 2>/dev/null; then
    sed -i.old "s|^$1=.*|$1=$2|" "$SETTINGS" && rm -f "$SETTINGS.old"
  else
    printf '%s=%s\n' "$1" "$2" >>"$SETTINGS"
  fi
}

[ "$(id -u)" = 0 ] || die "Run this as root, with sudo in front of bash."
[ "$(uname -s)" = Linux ] || die "This installer is for a Linux server."
[ ! -d "$DIR/node_modules" ] || [ -f "$DIR/compose.yaml" ] ||
  die "This server already runs $NAME without Docker. Upgrade that one with $NAME-server upgrade."

[ -n "$GIVEN" ] || GIVEN="$(setting SERVER_NAME)"
if [ -z "$GIVEN" ] && terminal; then
  printf 'The name people will open, such as mail.your-domain.com: ' >/dev/tty
  IFS= read -r GIVEN </dev/tty
fi
HOST="${GIVEN#https://}"
HOST="${HOST#http://}"
HOST="${HOST%%/*}"
HOST="$(printf '%s' "$HOST" | tr '[:upper:]' '[:lower:]')"
case "$HOST" in
  "") die "Say which name people will open, as the first word after the script or in SERVER_NAME, such as mail.your-domain.com" ;;
  example.com | *.example.com) die "Put your own name in place of the example, such as mail.your-domain.com" ;;
  *[!a-z0-9.-]* | .* | *. | *..*) die "$HOST is not a host name. Give one such as mail.your-domain.com" ;;
  *.*) ;;
  *) die "$HOST is not a host name. Give one such as mail.your-domain.com" ;;
esac
case "$CODE" in
  *[!A-Za-z0-9._-]*) die "The setup code may hold letters, digits, dashes, dots and underscores, and nothing else." ;;
esac
PLAIN="${CODE//-/}"
[ -z "$CODE" ] || [ "${#PLAIN}" -ge 12 ] || die "The setup code needs at least 12 letters or digits."

if ! command -v docker >/dev/null 2>&1; then
  say "installing Docker"
  FETCHED_SCRIPT="$(mktemp)"
  for _ in $(seq 1 10); do
    if curl -fsSL "$DOCKER_INSTALLER" -o "$FETCHED_SCRIPT" && sh "$FETCHED_SCRIPT" >/dev/null; then
      break
    fi
    say "Docker's script did not finish, often because the package manager is busy at a first boot: trying again"
    sleep 6
  done
  rm -f "$FETCHED_SCRIPT"
  command -v docker >/dev/null 2>&1 ||
    die "Docker could not be installed. Read what its script said above, then run this again."
fi
if command -v systemctl >/dev/null 2>&1; then
  systemctl enable --now docker >/dev/null 2>&1 || true
fi
docker compose version >/dev/null 2>&1 ||
  die "Docker Compose is missing. Install the docker-compose-plugin package, then run this again."

if [ ! -f "$DIR/compose.yaml" ] && command -v ss >/dev/null 2>&1; then
  for PORT in 80 443; do
    [ -z "$(ss -Htln "sport = :$PORT" 2>/dev/null)" ] ||
      die "Port $PORT is taken by another program. $NAME brings its own proxy for https, so free ports 80 and 443 first, or run it on a platform such as Coolify instead."
  done
fi

say "writing the settings to $DIR"
install -d -m 0755 "$DIR" "$(dirname "$COMMAND")"
cat >"$DIR/compose.yaml.new" <<'COMPOSE'
name: opensend

services:
  opensend:
    image: ${OPENSEND_IMAGE:-ghcr.io/opensendhq/opensend}:${OPENSEND_VERSION:-latest}
    restart: unless-stopped
    environment:
      SERVER_URL: https://${SERVER_NAME:?Set SERVER_NAME to the name people open, such as mail.example.com}
      SERVER_SETUP_CODE: ${SETUP_CODE:-}
      SERVER_TRUSTED_PROXIES: 10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,fc00::/7
      NEXTMAIL_API_KEY: ${NEXTMAIL_API_KEY:-}
      OPENEMAIL_API_KEY: ${OPENEMAIL_API_KEY:-}
      CLOUDFLARE_EMAIL_TOKEN: ${CLOUDFLARE_EMAIL_TOKEN:-}
      AWS_SES_REGION: ${AWS_SES_REGION:-}
      AWS_SES_ACCESS_KEY_ID: ${AWS_SES_ACCESS_KEY_ID:-}
      AWS_SES_SECRET_ACCESS_KEY: ${AWS_SES_SECRET_ACCESS_KEY:-}
      SERVER_ENGINE: ${SERVER_ENGINE:-}
      PLATFORM_TENANCY: ${PLATFORM_TENANCY:-}
      NEXTMAIL_API_URL: ${NEXTMAIL_API_URL:-}
      OPENEMAIL_API_URL: ${OPENEMAIL_API_URL:-}
      CLOUDFLARE_EMAIL_API_URL: ${CLOUDFLARE_EMAIL_API_URL:-}
      AWS_SES_API_URL: ${AWS_SES_API_URL:-}
      MAIL_FROM: ${MAIL_FROM:-}
      SUPPORT_EMAIL: ${SUPPORT_EMAIL:-}
      FORWARDING_DOMAIN: ${FORWARDING_DOMAIN:-}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID:-}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET:-}
      GITHUB_CLIENT_ID: ${GITHUB_CLIENT_ID:-}
      GITHUB_CLIENT_SECRET: ${GITHUB_CLIENT_SECRET:-}
      OPEN_ROUTER_API_KEY: ${OPEN_ROUTER_API_KEY:-}
      AI_CHAT_MODEL: ${AI_CHAT_MODEL:-}
      TURNSTILE_SITE_KEY: ${TURNSTILE_SITE_KEY:-}
      TURNSTILE_SECRET_KEY: ${TURNSTILE_SECRET_KEY:-}
      SERVER_SIGN_UPS: ${SERVER_SIGN_UPS:-}
      SERVER_PLAN_LIMITS: ${SERVER_PLAN_LIMITS:-}
      SERVER_PRIVATE_HOSTS: ${SERVER_PRIVATE_HOSTS:-}
      ENGINE_TLS_CERT: /tls/cert.pem
      ENGINE_TLS_KEY: /tls/key.pem
      SERVER_SMTP_PORT: ${SMTP_PORT:-}
      SERVER_SMTP_CERT: /tls/cert.pem
      SERVER_SMTP_KEY: /tls/key.pem
    volumes:
      - data:/data
      - tls:/tls:ro
    ports:
      - '25:25'
      - '465:465'

  proxy:
    image: caddy:2
    restart: unless-stopped
    command: caddy reverse-proxy --from ${SERVER_NAME} --to opensend:3000
    ports:
      - '80:80'
      - '443:443'
      - '443:443/udp'
    volumes:
      - proxy:/data

  certificate:
    image: ${OPENSEND_IMAGE:-ghcr.io/opensendhq/opensend}:${OPENSEND_VERSION:-latest}
    restart: unless-stopped
    user: root
    command: certificate ${SERVER_NAME}
    healthcheck:
      disable: true
    depends_on:
      - opensend
    volumes:
      - proxy:/proxy:ro
      - tls:/tls

volumes:
  data:
  proxy:
  tls:
COMPOSE
if [ -f "$DIR/compose.yaml" ] && [ "$(cat "$DIR/compose.yaml")" != "$(cat "$DIR/compose.yaml.new")" ]; then
  cp -p "$DIR/compose.yaml" "$DIR/compose.yaml.old"
  say "compose.yaml is written anew, and the one before it is kept as compose.yaml.old. What you had changed in it belongs in compose.override.yaml, which nothing here writes over"
fi
mv "$DIR/compose.yaml.new" "$DIR/compose.yaml"

(umask 077 && touch "$SETTINGS")
keep SERVER_NAME "$HOST"
[ -z "$CODE" ] || keep SETUP_CODE "$CODE"
[ -z "${OPENSEND_IMAGE:-}" ] || keep OPENSEND_IMAGE "$IMAGE"
[ -z "$VERSION" ] || keep OPENSEND_VERSION "$VERSION"

cat >"$COMMAND.new" <<WRAPPER
#!/bin/sh
set -eu
cd '$DIR'
case "\${1:-help}" in
  status) exec docker compose ps ;;
  logs) exec docker compose logs --tail 200 -f $NAME ;;
  start) exec docker compose up -d --remove-orphans ;;
  stop) exec docker compose stop ;;
  restart) exec docker compose restart ;;
  upgrade)
    docker compose pull
    docker compose up -d --remove-orphans
    docker image prune -f >/dev/null
    LACKS="\$(docker compose exec -T $NAME cat $SHIPPED </dev/null 2>/dev/null | grep -vxFf compose.yaml || true)"
    if [ -n "\$LACKS" ]; then
      printf '%s\n' "$DIR/compose.yaml is not the one of this version. It lacks:" "\$LACKS"
      echo "A setting named there does nothing in .env until compose.yaml has its line. Run the install line again: it writes compose.yaml anew, keeps the one before as compose.yaml.old, and keeps .env. Or add the lines yourself."
    fi
    exit 0 ;;
  *)
    if [ -t 0 ] && [ -t 1 ]; then
      exec docker compose exec $NAME $NAME-server "\$@"
    fi
    exec docker compose exec -T $NAME $NAME-server "\$@" ;;
esac
WRAPPER
chmod 755 "$COMMAND.new"
mv "$COMMAND.new" "$COMMAND"

SHOWN_IMAGE="$(setting OPENSEND_IMAGE)"
SHOWN_VERSION="$(setting OPENSEND_VERSION)"
FETCHED="${SHOWN_IMAGE:-$IMAGE}:${SHOWN_VERSION:-latest}"
say "fetching $FETCHED"
(cd "$DIR" && docker compose pull) ||
  die "$FETCHED could not be fetched. Check that this server reaches the internet and that this version exists, then run this again."
say "starting"
(cd "$DIR" && docker compose up -d --remove-orphans) ||
  die "The containers did not start. Read the lines above, then run this again."

HEALTHY=no
for _ in $(seq 1 120); do
  RUNNING="$(cd "$DIR" && docker compose ps -q "$NAME" 2>/dev/null || true)"
  if [ -n "$RUNNING" ] && [ "$(docker inspect -f '{{.State.Health.Status}}' "$RUNNING" 2>/dev/null)" = healthy ]; then
    HEALTHY=yes
    break
  fi
  sleep 1
done
[ "$HEALTHY" = yes ] || die "The server does not answer. Read why with: $NAME-server logs. Then run this again."

if command -v getent >/dev/null 2>&1 && [ -z "$(getent hosts "$HOST" 2>/dev/null)" ]; then
  say "$HOST does not point anywhere yet. Give it an A record with this server's address: the certificate follows by itself once it does."
fi

say "it is running at https://$HOST"
if ! OWNER="$("$COMMAND" owner 2>/dev/null)"; then
  say "nobody owns it yet"
  printf '%s\n' "$OWNER" | tail -n +2 | while IFS= read -r LINE; do say "$LINE"; done
fi
case "$("$COMMAND" version 2>/dev/null | tail -n 1 || true)" in
  0.1.*) say "to send: choose Nextmail on the setup page and give it an API key, then add your domain in the dashboard" ;;
  '' | 0.[2-5].*) say "to send: on the setup page, choose the engine, which needs port 25 open both ways and a PTR record for this address, or Nextmail or OpenEmail with an API key. Then add your domain in the dashboard" ;;
  *) say "to send: on the setup page, choose the engine, which needs port 25 open both ways and a PTR record for this address, or Nextmail, OpenEmail, Cloudflare Email or Amazon SES with a key of your account there. Then add your domain in the dashboard" ;;
esac
say "for SMTP: once 'cd $DIR && docker compose exec $NAME ls /tls' lists cert.pem, add SMTP_PORT=465 to $SETTINGS, open port 465 and run $NAME-server start"
say "commands: $NAME-server status | logs | restart | upgrade | owner | password <email>"
}

main "$@"
