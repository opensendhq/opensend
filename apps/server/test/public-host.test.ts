import { DASHBOARD_PRIVATE_ADDRESS } from '@repo/api/constants/dashboard-host'
import { afterAll, describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:https'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SERVER_TEST_HOOK_HOST,
  SERVER_TEST_HOOK_MISNAMED,
  SERVER_TEST_HOOK_PINNED,
  SERVER_TEST_HOOK_REFUSED,
  SERVER_TEST_HOOK_RESET,
  SERVER_TEST_HOOK_URL,
  SERVER_TEST_INSIDE_HOST,
  SERVER_TEST_LOOKUPS,
  SERVER_TEST_LOOPBACK,
  SERVER_TEST_PRIVATE_ADDRESSES,
  SERVER_TEST_PUBLIC_ADDRESSES,
  SERVER_TEST_TEMP_PREFIX,
} from '#server/constants/server-tests'
import {
  SMTP_TEST_CERT_FILE,
  SMTP_TEST_KEY_FILE,
  SMTP_TEST_OPENSSL,
  smtpTestCertificateArgs,
} from '#server/constants/smtp-tests'
import { fetchedAt, isPublicAddress, publicFetch } from '#server/lib/public-host'
import type { ServerTestAsk } from '#server/types/interfaces/server-tests'
import type { ServerFetch, ServerLookup } from '#server/types/types/server'

const folder = mkdtempSync(join(tmpdir(), SERVER_TEST_TEMP_PREFIX))

afterAll(() => rmSync(folder, { recursive: true, force: true }))

const lookup: ServerLookup = async (host) => SERVER_TEST_LOOKUPS[host] ?? []

const failing = (code: string): Error => Object.assign(new TypeError(code), { code })

const asking = (codes: string[] = []) => {
  const asked: ServerTestAsk[] = []
  const send: ServerFetch = async (url, init) => {
    asked.push({
      url,
      host: new Headers(init.headers).get('host'),
      name: init.tls?.serverName,
    })
    const code = codes[asked.length - 1]
    if (code) throw failing(code)
    return new Response(url)
  }
  return { asked, send }
}

describe('what a server asks for at an address somebody typed', () => {
  test('a private address is told from a public one, in every way an address is written', () => {
    expect(SERVER_TEST_PUBLIC_ADDRESSES.filter((address) => !isPublicAddress(address))).toEqual([])
    expect(SERVER_TEST_PRIVATE_ADDRESSES.filter(isPublicAddress)).toEqual([])
  })

  test('a name is asked only when every address behind it is public', async () => {
    const { asked, send } = asking()
    const reach = publicFetch(lookup, send)
    for (const host of Object.keys(SERVER_TEST_LOOKUPS)) {
      const answer = reach(`https://${host}/`, {})
      if (host === SERVER_TEST_HOOK_HOST) expect((await answer).ok).toBe(true)
      else await expect(answer).rejects.toThrow(DASHBOARD_PRIVATE_ADDRESS)
    }
    expect(asked).toHaveLength(1)
  })

  test('the address that was checked is the one that is asked, even when the name moves meanwhile', async () => {
    const { asked, send } = asking()
    const turns = [SERVER_TEST_HOOK_HOST, SERVER_TEST_INSIDE_HOST]
    const reach = publicFetch(async () => lookup(turns.shift() ?? ''), send)
    await reach(SERVER_TEST_HOOK_URL, {})
    expect(asked).toEqual([
      {
        url: String(SERVER_TEST_HOOK_PINNED[0]),
        host: new URL(SERVER_TEST_HOOK_URL).host,
        name: SERVER_TEST_HOOK_HOST,
      },
    ])
    await expect(reach(SERVER_TEST_HOOK_URL, {})).rejects.toThrow(DASHBOARD_PRIVATE_ADDRESS)
    expect(asked).toHaveLength(1)
  })

  test('the next address is asked only when nobody could be reached at the one before', async () => {
    const down = asking([SERVER_TEST_HOOK_REFUSED])
    expect((await publicFetch(lookup, down.send)(SERVER_TEST_HOOK_URL, {})).ok).toBe(true)
    expect(down.asked.map(({ url }) => url)).toEqual(SERVER_TEST_HOOK_PINNED)

    const gone = asking([SERVER_TEST_HOOK_REFUSED, SERVER_TEST_HOOK_REFUSED])
    await expect(publicFetch(lookup, gone.send)(SERVER_TEST_HOOK_URL, {})).rejects.toThrow(
      SERVER_TEST_HOOK_REFUSED,
    )
    expect(gone.asked).toHaveLength(2)

    const cut = asking([SERVER_TEST_HOOK_RESET])
    await expect(publicFetch(lookup, cut.send)(SERVER_TEST_HOOK_URL, {})).rejects.toThrow(
      SERVER_TEST_HOOK_RESET,
    )
    expect(cut.asked).toHaveLength(1)
  })

  test('a certificate still has to be the one of the name', async () => {
    const keyFile = join(folder, SMTP_TEST_KEY_FILE)
    const certFile = join(folder, SMTP_TEST_CERT_FILE)
    execFileSync(
      SMTP_TEST_OPENSSL,
      smtpTestCertificateArgs(keyFile, certFile, SERVER_TEST_PATHS.HOOK_CERT_SUBJECT),
      { stdio: 'ignore' },
    )
    const cert = readFileSync(certFile, 'utf8')
    const hosts: (string | undefined)[] = []
    const server = createServer({ cert, key: readFileSync(keyFile) }, (request, response) => {
      hosts.push(request.headers.host)
      response.end()
    })
    await new Promise<void>((resolve) => server.listen(0, SERVER_TEST_LOOPBACK, resolve))
    const { port } = server.address() as AddressInfo
    const asked = (host: string): Promise<Response> =>
      fetchedAt(SERVER_TEST_LOOPBACK, `https://${host}:${port}/`, { tls: { ca: cert } })
    expect((await asked(SERVER_TEST_HOOK_HOST)).ok).toBe(true)
    await expect(asked(SERVER_TEST_INSIDE_HOST)).rejects.toThrow(SERVER_TEST_HOOK_MISNAMED)
    expect(hosts).toEqual([`${SERVER_TEST_HOOK_HOST}:${port}`])
    server.close()
  })
})
