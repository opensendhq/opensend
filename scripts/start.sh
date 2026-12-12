#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

bun install --frozen-lockfile
(cd "$ROOT/apps/server" && bun run server:site)
cd "$ROOT/apps/server"
exec bun run start
