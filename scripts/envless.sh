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
  printf '%s\n' "envless is not installed. Every value this project reads comes from it: install @goenvless/cli, then run envless login and envless passphrase set." >&2
  exit 1
fi

exec envless run \
  --workspace bfzli \
  --product opensend \
  --project "$PROJECT" \
  --env "$ENVIRONMENT" \
  -- env ENVLESS_PROJECT="$PROJECT" ENVLESS_ENVIRONMENT="$ENVIRONMENT" "$@"
