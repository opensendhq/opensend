#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

. "$ROOT/scripts/ports.sh"

say() { printf '\033[1;36m[dev-dashboard]\033[0m %s\n' "$1"; }
die() { printf '\033[1;31m[dev-dashboard]\033[0m %s\n' "$1" >&2; exit 1; }

port_busy() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

for port in "$API_PORT" "$DASHBOARD_PORT"; do
  port_busy "$port" && die "port $port is in use. Stop what holds it (lsof -nP -iTCP:$port -sTCP:LISTEN), or pick others: API_PORT=5555 DASHBOARD_PORT=4444 bun run dev:dashboard"
done

STORE="a local SQLite database under apps/api/.wrangler"
API_ENVIRONMENT=local
if [ "${DASHBOARD_DB:-1}" = remote ]; then
  STORE="the real database on Cloudflare: what you do here is kept there"
  API_ENVIRONMENT=prod
elif [ "${DASHBOARD_DB:-1}" != 1 ]; then
  STORE="memory, which starts over on every restart"
fi

{ "$ROOT/scripts/envless.sh" server local true && "$ROOT/scripts/envless.sh" web local true; } >/dev/null 2>&1 ||
  die "envless could not read opensend/server and opensend/web. Sign in with: envless login. Then unlock the values with: envless passphrase set"

PIDS=()

kill_tree() {
  local pid="$1" child
  for child in $(pgrep -P "$pid" 2>/dev/null); do kill_tree "$child"; done
  kill "$pid" 2>/dev/null || true
}

cleanup() {
  for pid in ${PIDS+"${PIDS[@]}"}; do kill_tree "$pid"; done
}

trap 'cleanup; exit 130' INT
trap 'cleanup; exit 143' TERM
trap cleanup EXIT

say "every value comes from envless (opensend): server/$API_ENVIRONMENT for the API, web/local for the web app"

say "API on http://localhost:$API_PORT, kept in $STORE"
"$ROOT/scripts/envless.sh" server "$API_ENVIRONMENT" "$ROOT/scripts/dev-dashboard-api.sh" &
PIDS+=("$!")

say "dashboard on http://localhost:$DASHBOARD_PORT"
"$ROOT/scripts/envless.sh" web local "$ROOT/scripts/dev-dashboard-web.sh" &
PIDS+=("$!")

wait
