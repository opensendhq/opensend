#!/bin/sh

set -eu

PROGRAM="${SERVER_PROGRAM:-/opt/opensend/node_modules/@open-send/server/server.js}"
DATA_DIR="${SERVER_DATA_DIR:-/data}"
PROXY_STORE="${PROXY_STORE:-/proxy/caddy/certificates}"
TLS_DIR="${TLS_DIR:-/tls}"
TLS_OWNER="${TLS_OWNER:-bun}"
TLS_EVERY="${TLS_EVERY:-43200}"
TLS_WAIT="${TLS_WAIT:-10}"

copied() {
  crt="$(ls -t "$PROXY_STORE"/*/"$1"/"$1".crt 2>/dev/null | head -n 1)"
  [ -n "$crt" ] || return 1
  install -o "$TLS_OWNER" -g "$TLS_OWNER" -m 0600 "$crt" "$TLS_DIR/cert.pem"
  install -o "$TLS_OWNER" -g "$TLS_OWNER" -m 0600 "${crt%.crt}.key" "$TLS_DIR/key.pem"
}

rested() {
  sleep "$1" &
  wait "$!"
}

if [ "${1:-}" = certificate ]; then
  NAME="${2:?Give the host name whose certificate is copied, such as mail.example.com}"
  trap 'exit 0' TERM INT
  while :; do
    if copied "$NAME"; then
      [ "${TLS_ONCE:-}" = yes ] && exit 0
      rested "$TLS_EVERY"
    else
      [ "${TLS_ONCE:-}" = yes ] && exit 1
      rested "$TLS_WAIT"
    fi
  done
fi

if [ -z "${SERVER_PORT:-}" ] && [ -n "${PORT:-}" ]; then
  SERVER_PORT="$PORT"
  export SERVER_PORT
fi

if [ ! -w "$DATA_DIR" ]; then
  echo "The data folder $DATA_DIR cannot be written by the user this server runs as (uid $(id -u)). Give that folder to the user, for example with chown -R $(id -u):$(id -g) on the folder you mounted, or use a named volume." >&2
  exit 1
fi

if [ -z "${AUTH_SECRET:-}" ]; then
  KEPT="$DATA_DIR/auth-secret"
  if [ ! -s "$KEPT" ]; then
    (umask 077 && od -An -N32 -tx1 /dev/urandom | tr -d ' \n' >"$KEPT")
  fi
  AUTH_SECRET="$(cat "$KEPT")"
  export AUTH_SECRET
fi

exec bun "$PROGRAM" "$@"
