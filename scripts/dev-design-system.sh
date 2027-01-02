#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

. "$ROOT/scripts/ports.sh"

export SITE_URL="http://localhost:$SITE_PORT"
export APP_URL="http://localhost:$DASHBOARD_PORT"

cd "$ROOT/apps/design-system"

[ -f ../../packages/messages/paraglide/messages.js ] || bun ../../packages/messages/scripts/compile.ts

exec node_modules/.bin/react-router dev --port "$DESIGN_SYSTEM_PORT" --strictPort
