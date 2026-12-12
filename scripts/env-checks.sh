from_envless() {
  if [ "${ENVLESS_ENVIRONMENT:-}" != "$1" ]; then
    printf '%s\n' "This has to run with the envless environment \"$1\". Start it with its bun run command, which reads the values from envless (${ENVLESS_PRODUCT:-opensend}/${ENVLESS_PROJECT:-server})." >&2
    exit 1
  fi
}

need() {
  if [ -z "${!1:-}" ]; then
    printf '%s\n' "$1 is empty in the envless environment \"${ENVLESS_ENVIRONMENT:-}\". Set it with: envless var set $1 --workspace ${ENVLESS_WORKSPACE:-bfzli} --product ${ENVLESS_PRODUCT:-opensend} --project ${ENVLESS_PROJECT:-server} --env ${ENVLESS_ENVIRONMENT:-local}" >&2
    exit 1
  fi
}

needs_local() {
  case "${!1}" in
    http://localhost:* | http://127.0.0.1:*) ;;
    *)
      printf '%s\n' "$1 is not a local address in the envless environment \"${ENVLESS_ENVIRONMENT:-}\". A dev server only runs on local addresses." >&2
      exit 1
      ;;
  esac
}
