const direct = globalThis.fetch
const standIn = process.env.MOVE_STAND_IN

globalThis.fetch = Object.assign(
  (input: string | URL | Request, init?: RequestInit) => {
    const { hostname, href, origin } = new URL(input instanceof Request ? input.url : input)
    if (hostname === '127.0.0.1') return direct(input, init)
    return direct(`${standIn}/${hostname}${href.slice(origin.length)}`, init)
  },
  { preconnect: direct.preconnect },
)
