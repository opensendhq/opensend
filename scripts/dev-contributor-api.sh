#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.dashboard.jsonc
ENVIRONMENT=contributor
DATABASE=opensend

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

from_envless local
need AUTH_SECRET

export API_URL="http://localhost:$API_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"
export SITE_URL="http://localhost:$SITE_PORT"
export COOKIE_DOMAIN=localhost
export AUTH_DEV_CODES=on

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

"$WRANGLER" d1 migrations apply "$DATABASE" --local --env "$ENVIRONMENT" -c "$CONFIG" </dev/null

exec "$WRANGLER" dev -c "$CONFIG" --env "$ENVIRONMENT" \
  --port "$API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$API_INSPECTOR_PORT"
