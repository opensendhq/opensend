#!/usr/bin/env bash

set -euo pipefail

PROJECT="${1:?name the envless project first: server, web, dashboard or sdk}"
ENVIRONMENT="${2:?name the envless environment second: local or prod}"
shift 2

case "$PROJECT" in
  server | web | dashboard | sdk) ;;
  *)
    printf '%s\n' "The envless project is \"server\" (the API), \"web\" (the site), \"dashboard\" (the app) or \"sdk\" (the npm token that releases the SDK and the CLI), not \"$PROJECT\"." >&2
    exit 1
    ;;
esac

if ! command -v envless >/dev/null 2>&1; then
  printf '%s\n' "envless is not installed. Every value this project reads comes from it: run bun install, then bun run envless login, bun run envless passphrase set and bun run env:setup (CONTRIBUTING.md)." >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKSPACE="${OPENSEND_ENVLESS_WORKSPACE:-}"
if [ -z "$WORKSPACE" ] && [ -f "$ROOT/.envless-workspace" ]; then
  WORKSPACE="$(tr -d '[:space:]' <"$ROOT/.envless-workspace")"
fi
WORKSPACE="${WORKSPACE:-bfzli}"
PRODUCT="${OPENSEND_ENVLESS_PRODUCT:-opensend}"

exec envless run \
  --workspace "$WORKSPACE" \
  --product "$PRODUCT" \
  --project "$PROJECT" \
  --env "$ENVIRONMENT" \
  -- env ENVLESS_WORKSPACE="$WORKSPACE" ENVLESS_PRODUCT="$PRODUCT" ENVLESS_PROJECT="$PROJECT" ENVLESS_ENVIRONMENT="$ENVIRONMENT" "$@"
