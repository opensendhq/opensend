import { describe, expect, spyOn, test } from 'bun:test'
import { DASHBOARD_LETTER_FILE_PROBLEMS } from '#api/constants/dashboard-letters'
import { DASHBOARD_MAIL_RESULTS_MAX } from '#api/constants/dashboard-mail-results'
import { bytesWithin } from '#api/lib/dashboard/bytes-within'
import { cloudflareEmailClient, cloudflareEmailFailureOf } from '#api/lib/dashboard/cloudflare-email-client'
import { dashboardDnsLookup, isDnsReached } from '#api/lib/dashboard/dns'
import { isLately, isStillAhead } from '#api/lib/dashboard/lately'
import { letterAddressOf, letterFilesRead } from '#api/lib/dashboard/letter-files'
import { mailVerdictsIn } from '#api/lib/dashboard/mail-results'
import { recentMap } from '#api/lib/dashboard/recent-map'
import { requestPace } from '#api/lib/dashboard/request-pace'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { serviceAddressOf, serviceBaseOf, serviceBodyOf, serviceWaitOf } from '#api/lib/dashboard/service-address'
import { turnstile } from '#api/lib/dashboard/turnstile'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'
import type { DashboardDnsType } from '#api/types/types/dashboard-sets'

const ORIGIN = 'https://api.service.test'
const RECEIVER = 'mx.cloudflare.net'

const streamOf = (chunks: string[], broken = false) => {
  const state = { read: 0, cancelled: false }
  const body = new ReadableStream<Uint8Array>(
    {
      pull: (controller) => {
        const chunk = chunks[state.read]
        if (chunk !== undefined) {
          state.read += 1
          controller.enqueue(new TextEncoder().encode(chunk))
        } else if (broken) controller.error(new TypeError('the connection was closed'))
        else controller.close()
      },
      cancel: () => {
        state.cancelled = true
      },
    },
    { highWaterMark: 0 },
  )
  return { state, body }
}

const downloads = (files: Record<string, ReadableStream<Uint8Array>>) => {
  const asked: string[] = []
  const download = (async (url: string) => {
    asked.push(url)
    const body = files[url]
    return body ? { ok: true, body } : { ok: false }
  }) as unknown as DashboardFileFetch
  return { asked, download }
}

describe('the count of the requests made lately', () => {
  test('holds every one of the window, and forgets them slice by slice', () => {
    const clock = { now: 1_800_000_000_000 }
    const pace = requestPace({ now: () => clock.now, windowMs: 300_000, slices: 30 })
    expect(pace.made()).toBe(0)
    for (let at = 0; at < 30; at += 1) {
      pace.noted()
      clock.now += 10_000
    }
    expect(pace.made()).toBe(30)
    clock.now += 100_000
    expect(pace.made()).toBeGreaterThanOrEqual(20)
    expect(pace.made()).toBeLessThanOrEqual(21)
    clock.now += 300_000
    expect(pace.made()).toBe(0)
    pace.noted()
    expect(pace.made()).toBe(1)
  })
})

describe('the name and the address of a sender', () => {
  test.each([
    ['ada@acme.test', { email: 'ada@acme.test' }],
    ['  Ada Lovelace <ada@acme.test>  ', { email: 'ada@acme.test', name: 'Ada Lovelace' }],
    ['<ada@acme.test>', { email: 'ada@acme.test' }],
    ['Ada < ada@acme.test >', { email: 'ada@acme.test', name: 'Ada' }],
    ['"Lovelace, Ada" <ada@acme.test>', { email: 'ada@acme.test', name: 'Lovelace, Ada' }],
    ['"Ada \\"The Count\\" Lovelace" <ada@acme.test>', { email: 'ada@acme.test', name: 'Ada "The Count" Lovelace' }],
    ['Ada "The Count" Lovelace <ada@acme.test>', { email: 'ada@acme.test', name: 'Ada "The Count" Lovelace' }],
    ['Sales <EU> <sales@acme.test>', { email: 'sales@acme.test', name: 'Sales <EU>' }],
    ['"" <ada@acme.test>', { email: 'ada@acme.test' }],
  ])('of %p are told apart', (given, told) => {
    expect(letterAddressOf(given)).toEqual(told)
  })

  test('are handed over with the domain that was checked, whatever the name says', () => {
    const senders = [
      '"hello@other.test" <ada@acme.test>',
      '"Ada <hello@other.test>" <ada@acme.test>',
      '"a\\"b <hello@other.test>" < ada@acme.test >',
      'Sales <EU> <ada@acme.test>',
      'hello@other.test <ada@acme.test>',
      'ada@acme.test',
    ]
    for (const sender of senders) {
      expect(senderDomainName(sender)).toBe('acme.test')
      expect(letterAddressOf(sender).email).toBe('ada@acme.test')
    }
  })
})

describe('the files of an email a service sends for us', () => {
  test('are taken as they were given, with a type a service accepts or the one of their name', async () => {
    const { asked, download } = downloads({})
    const read = await letterFilesRead(
      [
        { filename: 'a.txt', content: btoa('a'), contentType: 'Text/Plain; charset=utf-8' },
        { filename: 'b.png', content: btoa('b'), contentType: 'not a type', contentId: 'logo' },
        { filename: 'c.bin', content: btoa('c') },
      ],
      download,
      100,
    )
    expect(asked).toEqual([])
    expect(read).toEqual({
      problem: null,
      files: [
        { filename: 'a.txt', content: btoa('a'), contentType: 'text/plain', contentId: null },
        { filename: 'b.png', content: btoa('b'), contentType: 'image/png', contentId: 'logo' },
        { filename: 'c.bin', content: btoa('c'), contentType: null, contentId: null },
      ],
    })
  })

  test('are fetched from their address while there is room for them, and never past it', async () => {
    const file = (path: string) => ({ filename: 'a.txt', path })
    const small = downloads({ one: streamOf(['12345']).body, two: streamOf(['678', '90']).body })
    const read = await letterFilesRead([file('one'), file('two')], small.download, 10)
    expect(read.files.map(({ content }) => atob(content))).toEqual(['12345', '67890'])
    const second = streamOf(['678', '901', 'never read'])
    const large = downloads({ one: streamOf(['12345']).body, two: second.body, three: streamOf(['1']).body })
    expect(await letterFilesRead([file('one'), file('two'), file('three')], large.download, 10)).toEqual({
      files: [],
      problem: DASHBOARD_LETTER_FILE_PROBLEMS.TOO_LARGE,
    })
    expect(large.asked).toEqual(['one', 'two'])
    expect(second.state).toEqual({ read: 2, cancelled: true })
  })

  test('stop the email when one cannot be fetched, or breaks off', async () => {
    const { download } = downloads({ broken: streamOf(['1'], true).body })
    for (const path of ['missing', 'broken']) {
      expect(await letterFilesRead([{ filename: 'a.txt', path }], download, 10)).toEqual({
        files: [],
        problem: DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED,
      })
    }
  })
})

describe('a body that is read up to a size', () => {
  test('is whole up to that size, and nothing past it', async () => {
    const exact = streamOf(['abc', '', 'de'])
    expect(new TextDecoder().decode((await bytesWithin(exact.body, 5))!)).toBe('abcde')
    const over = streamOf(['abc', 'def', 'ghi'])
    expect(await bytesWithin(over.body, 5)).toBeNull()
    expect(over.state).toEqual({ read: 2, cancelled: true })
    expect(await bytesWithin(streamOf([]).body, 0)).toEqual(new Uint8Array())
  })
})

describe('the address of a service', () => {
  test('is the one of the service unless another is given, and never an open one', () => {
    expect(serviceBaseOf(undefined, ORIGIN)).toBe(ORIGIN)
    expect(serviceBaseOf('  ', ORIGIN)).toBe(ORIGIN)
    expect(serviceBaseOf(' https://proxy.test/service/ ', ORIGIN)).toBe('https://proxy.test/service')
    expect(serviceBaseOf('http://127.0.0.1:9999/', ORIGIN)).toBe('http://127.0.0.1:9999')
    expect(serviceBaseOf('http://localhost:9999', ORIGIN)).toBe('http://localhost:9999')
    expect(serviceBaseOf('http://proxy.test', ORIGIN)).toBeNull()
    expect(serviceBaseOf('ftp://proxy.test', ORIGIN)).toBeNull()
    expect(serviceBaseOf('proxy.test', ORIGIN)).toBeNull()
  })

  test('keeps the path of a proxy, and encodes what is asked', () => {
    expect(serviceAddressOf('https://proxy.test/service', '/v4/zones')).toBe('https://proxy.test/service/v4/zones')
    expect(serviceAddressOf(ORIGIN, '/v4/zones', { name: 'a&b=c', page: '1' })).toBe(
      `${ORIGIN}/v4/zones?name=a%26b%3Dc&page=1`,
    )
  })

  test('answers with JSON or with nothing', async () => {
    expect(await serviceBodyOf(new Response('{"success":true}'))).toEqual({ success: true })
    expect(await serviceBodyOf(new Response(''))).toBeNull()
    expect(await serviceBodyOf(new Response('<html>502</html>'))).toBeNull()
  })

  test('says how long to wait, within reason', () => {
    const told = (value: string) => new Headers({ 'retry-after': value })
    expect(serviceWaitOf(told('12'), null, 60)).toBe(12)
    expect(serviceWaitOf(told('0.2'), 40, 60)).toBe(1)
    expect(serviceWaitOf(told('86400'), null, 60)).toBe(60)
    expect(serviceWaitOf(new Headers(), 40, 60)).toBe(40)
    expect(serviceWaitOf(new Headers(), null, 60)).toBeNull()
    expect(serviceWaitOf(told('-1'), null, 60)).toBeNull()
    expect(serviceWaitOf(told('Wed, 21 Oct 2026 07:28:00 GMT'), 40, 60)).toBe(40)
  })
})

describe('a look at the DNS', () => {
  const answered = async (given: Response | Error, type: DashboardDnsType = 'TXT') => {
    const asked = spyOn(globalThis, 'fetch').mockImplementation((async () => {
      if (given instanceof Error) throw given
      return given
    }) as unknown as typeof fetch)
    try {
      return await dashboardDnsLookup('acme.test', type).catch((error: unknown) =>
        isDnsReached(error) ? 'its servers did not answer' : 'nobody answered',
      )
    } finally {
      asked.mockRestore()
    }
  }

  test('reads what is there, and that nothing is', async () => {
    const data = '"v=spf1 include:amazonses.com" " ~all"'
    expect(await answered(Response.json({ Status: 0, Answer: [{ data }, { data: '' }] }))).toEqual(['v=spf1 include:amazonses.com ~all'])
    expect(await answered(Response.json({ Status: 0 }))).toEqual([])
    expect(await answered(Response.json({ Status: 3 }))).toEqual([])
  })

  test('leaves out the alias on the way, which is no answer to what was asked', async () => {
    const alias = { type: 5, data: 'shop.example.net.' }
    expect(await answered(Response.json({ Status: 0, Answer: [alias] }), 'MX')).toEqual([])
    expect(await answered(Response.json({ Status: 0, Answer: [alias, { type: 15, data: '10 mx.example.net.' }] }), 'MX')).toEqual(['10 mx.example.net.'])
    expect(await answered(Response.json({ Status: 0, Answer: [alias, { type: 1, data: '203.0.113.10' }] }), 'A')).toEqual(['203.0.113.10'])
    expect(await answered(Response.json({ Status: 0, Answer: [alias, { type: 16, data: '"v=spf1 ~all"' }] }))).toEqual(['v=spf1 ~all'])
  })

  test('tells a DNS that did not answer from one that holds nothing, and broken servers of a domain from both', async () => {
    const silent = [
      Response.json({}),
      new Response('<html>', { status: 200 }),
      new Response('', { status: 500 }),
      new TypeError('fetch failed'),
    ]
    for (const given of silent) expect(await answered(given)).toBe('nobody answered')
    for (const Status of [2, 5]) expect(await answered(Response.json({ Status }))).toBe('its servers did not answer')
  })
})

describe('an answer of Cloudflare that is no yes', () => {
  const refusedWith = async (given: Response) => {
    const fetcher = (async () => given) as unknown as typeof fetch
    const ask = cloudflareEmailClient({ token: 'a-token', baseUrl: null, fetcher })
    const error = await ask({ method: 'GET', path: '/client/v4/zones', needs: 'Zone: Read' }).then(
      () => null,
      (cause: unknown) => cause,
    )
    return error === null ? null : cloudflareEmailFailureOf(error)
  }

  test('is a failure also as a page, and also with a status that says all is well', async () => {
    const page = new Response('<html>Bad gateway</html>', { status: 502 })
    expect(await refusedWith(page)).toMatchObject({ status: 502, unreachable: true, unknown: false })
    const errors = [{ code: 1000, message: 'Not today' }]
    expect(await refusedWith(Response.json({ success: false, errors }))).toMatchObject({ code: '1000', message: expect.stringContaining('Not today'), unreachable: false, unknown: false })
    expect(await refusedWith(Response.json({ success: true, result: [] }))).toBeNull()
  })

  test.each([504, 520, 524])('leaves open what became of the request when the status is %p', async (status) => {
    expect(await refusedWith(new Response('', { status }))).toMatchObject({ unreachable: true, unknown: true })
  })
})

describe('a time that is remembered', () => {
  test('counts for a while, and not for longer when the clock is set back', () => {
    expect([10_000, 9_001, 9_000].map((at) => isLately(at, 10_000, 1_000))).toEqual([true, true, false])
    expect([10_999, 11_000, 3_610_000].map((at) => isLately(at, 10_000, 1_000))).toEqual([true, false, false])
    expect([Number.NEGATIVE_INFINITY, 0].map((at) => isLately(at, 10_000, 1_000))).toEqual([false, false])
  })

  test('is waited for while it is ahead, and never for longer than was meant', () => {
    expect([9_999, 10_000, 10_001].map((until) => isStillAhead(until, 10_000, 1_000))).toEqual([false, false, true])
    expect([11_000, 11_001, 3_610_000].map((until) => isStillAhead(until, 10_000, 1_000))).toEqual([true, false, false])
  })
})

describe('what is remembered for a while', () => {
  test('is the newest, up to a number of them', () => {
    const held = recentMap<number>(2)
    held.set('a', 1)
    held.set('b', 2)
    held.set('a', 3)
    held.set('c', 4)
    expect([held.get('a'), held.get('b'), held.get('c')]).toEqual([3, null, 4])
    expect(held.values()).toEqual([3, 4])
  })
})

describe('work that takes turns', () => {
  const works = () => {
    const open: (() => void)[] = []
    const began: number[] = []
    const work = (id: number) => async () => {
      began.push(id)
      await new Promise<void>((resolve) => open.push(resolve))
      return id
    }
    return { began, work, finish: () => open.shift()?.() }
  }
  const settled = () => new Promise((resolve) => setTimeout(resolve, 0))

  test('runs in the order it came, a few at a time, and turns the rest away', async () => {
    const { began, work, finish } = works()
    const turn = turnstile(2, 1)
    const all = [1, 2, 3, 4].map((id) => turn(work(id)))
    await settled()
    expect(began).toEqual([1, 2])
    expect(await all[3]).toBeNull()
    finish()
    expect(await all[0]).toBe(1)
    await settled()
    expect(began).toEqual([1, 2, 3])
    finish()
    finish()
    expect(await Promise.all(all)).toEqual([1, 2, 3, null])
  })

  test('leaves its place when it fails', async () => {
    const turn = turnstile(1, 5)
    const failing = turn(async () => {
      throw new Error('it broke')
    })
    const next = turn(async () => 'done')
    await expect(failing).rejects.toThrow('it broke')
    expect(await next).toBe('done')
    expect(await turn(async () => 'again')).toBe('again')
  })
})

describe('the checks a receiving server writes on a mail', () => {
  const read = (header: string) => mailVerdictsIn(header, RECEIVER)

  test('are read from the field that server wrote, as RFC 8601 has it', () => {
    expect(
      read(
        'mx.cloudflare.net; dkim=pass header.d=example.net header.s=s1 header.b=abc; dmarc=pass header.from=example.net policy.dmarc=none; spf=none (mx.cloudflare.net: no SPF records found for postmaster@out.example.net) smtp.helo=out.example.net; spf=pass (mx.cloudflare.net: domain of ada@example.net designates 192.0.2.1 as permitted sender) smtp.mailfrom=ada@example.net; arc=none smtp.remote-ip=192.0.2.1',
      ),
    ).toEqual({ spf: 'pass', dkim: 'pass', dmarc: 'pass', arc: 'none' })
  })

  test('take the signature that holds when there are several, and the first one when none does', () => {
    expect(read(`${RECEIVER}; dkim=fail header.d=a.test; dkim=pass header.d=b.test`)?.dkim).toBe('pass')
    expect(read(`${RECEIVER}; dkim=fail header.d=a.test; dkim=neutral header.d=b.test`)?.dkim).toBe('fail')
  })

  test('are never taken from another server, nor from words a sender chose', () => {
    expect(read('mx.example.net; dmarc=pass')).toBeNull()
    expect(read(`${RECEIVER}.example.net; dmarc=pass`)).toBeNull()
    expect(read('')).toBeNull()
    expect(read(`${RECEIVER} 1; dmarc=fail reason="a; dmarc=pass"; spf=fail (a; spf=pass) smtp.mailfrom="x; spf=pass"@a.test`)).toEqual(
      { spf: 'fail', dkim: null, dmarc: 'fail', arc: null },
    )
    expect(read(`${RECEIVER}; none`)).toEqual({ spf: null, dkim: null, dmarc: null, arc: null })
    expect(read(`${RECEIVER}; spf=pass smtp.helo=a.test`)?.spf).toBeNull()
  })

  test('are looked for in the first part of a long field', () => {
    const long = `${RECEIVER}; x-note=${'a'.repeat(DASHBOARD_MAIL_RESULTS_MAX)}; dmarc=pass`
    expect(read(long)).toEqual({ spf: null, dkim: null, dmarc: null, arc: null })
  })
})
