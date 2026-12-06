#!/usr/bin/env bash

set -euo pipefail

PATH="$(printf '%s' "$PATH" | tr ':' '\n' | grep -v '/bun-node-[0-9a-f]*/*$' | paste -sd ':' -)"
export PATH

exec "$@"
