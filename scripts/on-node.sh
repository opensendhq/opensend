#!/usr/bin/env bash

set -euo pipefail

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[^/]*/*$' | paste -sd ':' -)"
export PATH

exec "$@"
