#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/apps/api"
CONFIG=wrangler.admin.jsonc
ENVIRONMENT=local

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

cd "$API_DIR"

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH
export WRANGLER_SEND_METRICS="${WRANGLER_SEND_METRICS:-false}"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

from_envless local
need ADMIN_AUTH_SECRET
need ADMIN_API_URL
need ADMIN_APP_URL
need CLOUDFLARE_ACCOUNT_ID
need CLOUDFLARE_ADMIN_TOKEN
needs_local ADMIN_API_URL
needs_local ADMIN_APP_URL

export ADMIN_API_URL="http://localhost:$ADMIN_API_PORT"
export ADMIN_APP_URL="http://localhost:$ADMIN_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"
export AUTH_DEV_CODES=
export CLOUDFLARE_ACCOUNT_ID
export CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-$CLOUDFLARE_ADMIN_TOKEN}"

WRANGLER="$API_DIR/node_modules/.bin/wrangler"

exec "$WRANGLER" dev -c "$CONFIG" --env "$ENVIRONMENT" \
  --port "$ADMIN_API_PORT" \
  --ip 127.0.0.1 \
  --inspector-port "$ADMIN_API_INSPECTOR_PORT"
