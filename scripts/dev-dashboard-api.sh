#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.dashboard.jsonc
ENVIRONMENT=local

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

from_envless local
need AUTH_SECRET
need COOKIE_DOMAIN
need API_URL
need APP_URL
need CLOUDFLARE_ACCOUNT_ID
need CLOUDFLARE_ADMIN_TOKEN
needs_local API_URL
needs_local APP_URL

export API_URL="http://localhost:$API_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"
export SITE_URL="http://localhost:$SITE_PORT"
export AUTH_DEV_CODES=
export CLOUDFLARE_ACCOUNT_ID
export CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-$CLOUDFLARE_ADMIN_TOKEN}"

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

exec "$WRANGLER" dev -c "$CONFIG" --env "$ENVIRONMENT" \
  --port "$API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$API_INSPECTOR_PORT"
