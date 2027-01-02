#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

. "$ROOT/scripts/ports.sh"

say() { printf '\033[1;36m[dev-contributor]\033[0m %s\n' "$1"; }
die() { printf '\033[1;31m[dev-contributor]\033[0m %s\n' "$1" >&2; exit 1; }

for port in "$API_PORT" "$DASHBOARD_PORT" "$SITE_PORT"; do
  port_busy "$port" && die "port $port is in use. Stop what holds it (lsof -nP -iTCP:$port -sTCP:LISTEN), or give it another one, 8888 or 9999, as in: API_PORT=8888 DASHBOARD_PORT=9999 bun run dev:contributor"
done

{ "$ROOT/scripts/envless.sh" server local true &&
  "$ROOT/scripts/envless.sh" dashboard local true &&
  "$ROOT/scripts/envless.sh" web local true; } >/dev/null 2>&1 ||
  die "envless could not read your values. Sign in with: bun run envless login, unlock them with: bun run envless passphrase set, and write them with: bun run env:setup"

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

say "values from your envless workspace, data in a local database under apps/api/.wrangler"
say "API on http://localhost:$API_PORT"
"$ROOT/scripts/envless.sh" server local "$ROOT/scripts/dev-contributor-api.sh" &
PIDS+=("$!")

say "dashboard on http://localhost:$DASHBOARD_PORT: sign in with any address, the page shows the code"
"$ROOT/scripts/envless.sh" dashboard local "$ROOT/scripts/dev-dashboard-web.sh" &
PIDS+=("$!")

say "website and docs on http://localhost:$SITE_PORT"
"$ROOT/scripts/envless.sh" web local "$ROOT/scripts/dev-site-web.sh" &
PIDS+=("$!")

wait
