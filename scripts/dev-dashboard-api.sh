#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.dashboard.jsonc
DATABASE=dashboard-local
ENVIRONMENT=local
MEMORY_ENVIRONMENT=memory
REMOTE_ENVIRONMENT=remote

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

if [ "${DASHBOARD_DB:-1}" = remote ]; then
  from_envless prod
  need AUTH_SECRET
  export COOKIE_DOMAIN=localhost
else
  from_envless local
  need AUTH_SECRET
  need AUTH_DEV_CODES
  need COOKIE_DOMAIN
  need API_URL
  need APP_URL
  needs_local API_URL
  needs_local APP_URL
fi

export API_URL="http://localhost:$API_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

ARGS=(dev -c "$CONFIG")

if [ "${DASHBOARD_DB:-1}" = 1 ]; then
  "$WRANGLER" d1 migrations apply "$DATABASE" --local --env "$ENVIRONMENT" -c "$CONFIG" < /dev/null
  ARGS+=(--env "$ENVIRONMENT")
elif [ "${DASHBOARD_DB:-1}" = remote ]; then
  ARGS+=(--env "$REMOTE_ENVIRONMENT")
else
  ARGS+=(--env "$MEMORY_ENVIRONMENT")
fi

exec "$WRANGLER" "${ARGS[@]}" \
  --port "$API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$API_INSPECTOR_PORT"
