#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.admin.jsonc
DATABASE=dashboard-local
ENVIRONMENT=local
MIGRATIONS_DIR="$API_DIR/src/db/dashboard-migrations"
MIGRATIONS_WAIT_SECONDS=60

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

from_envless local
need ADMIN_AUTH_SECRET
need ADMIN_EMAILS
need AUTH_DEV_CODES
need ADMIN_API_URL
need ADMIN_APP_URL
needs_local ADMIN_API_URL
needs_local ADMIN_APP_URL

export ADMIN_API_URL="http://localhost:$ADMIN_API_PORT"
export ADMIN_APP_URL="http://localhost:$ADMIN_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

applied_migrations() {
  "$WRANGLER" d1 execute "$DATABASE" --local --env "$ENVIRONMENT" -c "$CONFIG" --json \
    --command "SELECT COUNT(*) AS applied FROM d1_migrations" < /dev/null 2> /dev/null |
    tr -d ' \n' | sed -n 's/.*"applied":\([0-9][0-9]*\).*/\1/p'
}

EXPECTED="$(find "$MIGRATIONS_DIR" -name '*.sql' | wc -l | tr -d ' ')"
DEADLINE=$((SECONDS + MIGRATIONS_WAIT_SECONDS))
WAITING=

until APPLIED="$(applied_migrations || true)"; [ "${APPLIED:-0}" -ge "$EXPECTED" ]; do
  if [ "$SECONDS" -ge "$DEADLINE" ]; then
    printf '%s\n' "The local database has ${APPLIED:-0} of its $EXPECTED migrations. The API applies them when it starts, and the admin API never does: run bun run dev at the root, or bun run dev:dashboard in apps/api, then start this again." >&2
    exit 1
  fi
  if [ -z "$WAITING" ]; then
    printf '%s\n' "Waiting for the API to apply the migrations of the local database (${APPLIED:-0} of $EXPECTED so far)."
    WAITING=yes
  fi
  sleep 1
done

exec "$WRANGLER" dev -c "$CONFIG" --env "$ENVIRONMENT" \
  --port "$ADMIN_API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$ADMIN_API_INSPECTOR_PORT"
