import { DASHBOARD_PRIVATE_ADDRESS } from '@repo/api/constants/dashboard-host'
import type { DashboardImageFetch } from '@repo/api/types/types/dashboard-images'
import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'
import {
  SERVER_CLOSED_RANGES,
  SERVER_HOST_HEADER,
  SERVER_IP_FAMILIES,
  SERVER_OPEN_RANGES,
  SERVER_TRANSLATED_BITS,
  SERVER_TRANSLATED_PREFIX,
  SERVER_UNREACHED_CODES,
} from '#server/constants/server'
import type { ServerRange } from '#server/types/interfaces/server'
import type { ServerFetch, ServerFetchInit, ServerLookup } from '#server/types/types/server'

const listOf = (ranges: ServerRange[]): BlockList => {
  const list = new BlockList()
  for (const { address, bits } of ranges) {
    const family = SERVER_IP_FAMILIES[isIP(address)]
    if (family) list.addSubnet(address, bits, family)
  }
  return list
}

const translated = (ranges: ServerRange[]): ServerRange[] =>
  ranges
    .filter(({ address }) => isIP(address) === 4)
    .map(({ address, bits }) => ({
      address: `${SERVER_TRANSLATED_PREFIX}${address}`,
      bits: SERVER_TRANSLATED_BITS + bits,
    }))

const open = listOf(SERVER_OPEN_RANGES)

const closed = listOf([...SERVER_CLOSED_RANGES, ...translated(SERVER_CLOSED_RANGES)])

export const isPublicAddress = (address: string): boolean => {
  const family = SERVER_IP_FAMILIES[isIP(address)]
  return Boolean(family) && open.check(address, family) && !closed.check(address, family)
}

const lookedUp: ServerLookup = async (host) =>
  (await lookup(host, { all: true, verbatim: true })).map(({ address }) => address)

const hostAt = (address: string): string => (isIP(address) === 6 ? `[${address}]` : address)

const unreached = (error: unknown): boolean =>
  error instanceof Error &&
  'code' in error &&
  SERVER_UNREACHED_CODES.includes(String(error.code))

export const fetchedAt = (
  address: string,
  url: string,
  init: ServerFetchInit,
  send: ServerFetch = fetch,
): Promise<Response> => {
  const { host, hostname } = new URL(url)
  const at = new URL(url)
  at.hostname = hostAt(address)
  const headers = new Headers(init.headers)
  headers.set(SERVER_HOST_HEADER, host)
  return send(at.href, {
    ...init,
    headers,
    keepalive: false,
    tls: { ...init.tls, serverName: hostname },
  })
}

export const publicFetch =
  (resolve: ServerLookup = lookedUp, send: ServerFetch = fetch): DashboardImageFetch =>
  async (url, init) => {
    const addresses = await resolve(new URL(url).hostname)
    if (addresses.length === 0 || !addresses.every(isPublicAddress)) {
      throw new Error(DASHBOARD_PRIVATE_ADDRESS)
    }
    const inTurn = addresses.toSorted((one, other) => isIP(one) - isIP(other))
    let failure: unknown = null
    for (const address of inTurn) {
      try {
        return await fetchedAt(address, url, init, send)
      } catch (error) {
        if (!unreached(error)) throw error
        failure = error
      }
    }
    throw failure
  }
