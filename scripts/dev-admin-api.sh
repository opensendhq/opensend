#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.admin.jsonc
DATABASE=dashboard-local
ENVIRONMENT=local
MIGRATIONS_DIR="$API_DIR/src/db/dashboard-migrations"
API_RUN='ENVLESS_ENVIRONMENT=local .*scripts/dev-dashboard-api\.sh'
API_WAIT_SECONDS=60
MIGRATION_READS=3

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

from_envless local
need ADMIN_AUTH_SECRET
need AUTH_DEV_CODES
need ADMIN_API_URL
need ADMIN_APP_URL
needs_local ADMIN_API_URL
needs_local ADMIN_APP_URL

export ADMIN_API_URL="http://localhost:$ADMIN_API_PORT"
export ADMIN_APP_URL="http://localhost:$ADMIN_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

api_starting() { pgrep -f "$API_RUN" >/dev/null 2>&1; }

applied_migrations() {
  "$WRANGLER" d1 execute "$DATABASE" --local --env "$ENVIRONMENT" -c "$CONFIG" --json \
    --command "SELECT COUNT(*) AS applied FROM d1_migrations" < /dev/null 2> /dev/null |
    tr -d ' \n' | sed -n 's/.*"applied":\([0-9][0-9]*\).*/\1/p'
}

trap 'exit 130' INT
trap 'exit 143' TERM

if port_busy "$API_PORT" || api_starting; then
  DEADLINE=$((SECONDS + API_WAIT_SECONDS))
  WAITING=

  until port_busy "$API_PORT"; do
    if [ "$SECONDS" -ge "$DEADLINE" ]; then
      printf '%s\n' "The API has not answered on port $API_PORT after $API_WAIT_SECONDS seconds. The admin API starts after it, because the API applies the migrations of the local database and the two must not open that file at the same moment: look at what stopped the API, then start this again." >&2
      exit 1
    fi
    if [ -z "$WAITING" ]; then
      printf '%s\n' "Waiting for the API on port $API_PORT. It applies the migrations of the local database before it answers, and the admin API starts after it."
      WAITING=yes
    fi
    sleep 1
  done
else
  EXPECTED="$(find "$MIGRATIONS_DIR" -name '*.sql' | wc -l | tr -d ' ')"
  APPLIED=
  READS=0

  until [ -n "$APPLIED" ] || [ "$READS" -ge "$MIGRATION_READS" ]; do
    [ "$READS" -eq 0 ] || sleep 1
    READS=$((READS + 1))
    APPLIED="$(applied_migrations || true)"
  done

  if [ "${APPLIED:-0}" -lt "$EXPECTED" ]; then
    printf '%s\n' "The local database has ${APPLIED:-0} of its $EXPECTED migrations, and the API is not running. The API applies them when it starts, and the admin API never does: run bun run dev at the root, or bun run dev:dashboard in apps/api, and this starts after it." >&2
    exit 1
  fi
fi

exec "$WRANGLER" dev -c "$CONFIG" --env "$ENVIRONMENT" \
  --port "$ADMIN_API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$ADMIN_API_INSPECTOR_PORT"
