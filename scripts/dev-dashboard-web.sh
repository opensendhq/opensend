#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

. "$ROOT/scripts/ports.sh"
. "$ROOT/scripts/env-checks.sh"

from_envless local
need VITE_PUBLIC_BACKEND_URL
needs_local VITE_PUBLIC_BACKEND_URL

export VITE_PUBLIC_BACKEND_URL="http://localhost:$API_PORT"
export SITE_URL="http://localhost:$SITE_PORT"

cd "$ROOT/apps/dashboard"

[ -f ../../packages/messages/paraglide/messages.js ] || bun ../../packages/messages/scripts/compile.ts

bun ../../packages/app/scripts/shared-public.ts

exec node_modules/.bin/react-router dev --port "$DASHBOARD_PORT" --strictPort
