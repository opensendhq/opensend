import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_ORIGIN_HEADER,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_ATTACHMENTS_MAX } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_REFUSAL_DETAILS } from '@repo/api/constants/dashboard-refusals'
import { dashboardSandboxAddress } from '@repo/api/constants/dashboard-sandbox'
import {
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SANDBOX_OUTCOMES,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_PLAIN_HOST,
  DASHBOARD_SMTP_PLAIN_PORT,
  DASHBOARD_SMTP_HOST,
  DASHBOARD_SMTP_PORT,
  DASHBOARD_SMTP_TOPIC_HEADER,
  DASHBOARD_SMTP_USER,
} from '@repo/api/constants/dashboard-smtp'
import { fillPath } from '@repo/api/constants/paths'
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'bun:test'
import { createTransport } from 'nodemailer'
import type { SendMailOptions } from 'nodemailer'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { connect as netConnect } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { connect as tlsConnect } from 'node:tls'
import { SERVER_ENV, SERVER_PROBLEMS } from '#server/constants/server'
import { SERVER_TEST_PATHS } from '#server/constants/server-test-paths'
import {
  SERVER_TEST_EMAIL,
  SERVER_TEST_PASSWORD,
  SERVER_TEST_SETTINGS,
  SERVER_TEST_URL,
} from '#server/constants/server-tests'
import {
  SMTP_BASE64,
  SMTP_REFERENCES_HEADER,
  SMTP_REFERENCES_MAX,
  SMTP_BEARER,
  SMTP_CHECK_PARAM,
  SMTP_ENV,
  SMTP_LIMITS,
  SMTP_PLAIN_SEPARATOR,
  SMTP_PROBLEMS,
  SMTP_USER_AGENT,
} from '#server/constants/smtp'
import {
  SMTP_TEST_ADA,
  SMTP_TEST_ANY_PORT,
  SMTP_TEST_BAD_KEY,
  SMTP_TEST_BOB,
  SMTP_TEST_CERT_FILE,
  SMTP_TEST_DROPPED,
  SMTP_TEST_EMAIL_ID,
  SMTP_TEST_FILE_NAME,
  SMTP_TEST_FILLER_LINES,
  SMTP_TEST_FILLER_WIDTH,
  SMTP_TEST_FILE_TEXT,
  SMTP_TEST_FILE_TYPE,
  SMTP_TEST_LOGO_BASE64,
  SMTP_TEST_LOGO_HTML,
  SMTP_TEST_LOGO_ID,
  SMTP_TEST_LOGO_NAME,
  SMTP_TEST_LOGO_TYPE,
  SMTP_TEST_GOOD_KEY,
  SMTP_TEST_HELLO,
  SMTP_TEST_HIDDEN,
  SMTP_TEST_HOST,
  SMTP_TEST_HTML,
  SMTP_TEST_IDEMPOTENCY_KEY,
  SMTP_TEST_IDS,
  SMTP_TEST_KEY_FILE,
  SMTP_TEST_KEY_NAME,
  SMTP_TEST_LINE_END,
  SMTP_TEST_LONG_LINE,
  SMTP_TEST_MISSING_TOPIC,
  SMTP_TEST_MODE,
  SMTP_TEST_NAME,
  SMTP_TEST_ONE_EMAIL,
  SMTP_TEST_OPENSSL,
  SMTP_TEST_ORDER,
  SMTP_TEST_ORDER_HEADER,
  SMTP_TEST_PIPELINED,
  SMTP_TEST_PROXY_RANGE,
  SMTP_TEST_REFUSAL,
  SMTP_TEST_REFUSALS,
  SMTP_TEST_REMOTE_PEER,
  SMTP_TEST_REPLY_LAST,
  SMTP_TEST_REQUEST_ID,
  SMTP_TEST_SENDER,
  SMTP_TEST_SENDER_ADDRESS,
  SMTP_TEST_SHORT_IDLE,
  SMTP_TEST_SIMPLE,
  SMTP_TEST_SLOW_MS,
  SMTP_TEST_SMALL,
  SMTP_TEST_STATUS,
  SMTP_TEST_STUFFED,
  SMTP_TEST_SUBJECT,
  SMTP_TEST_TEMP_PREFIX,
  SMTP_TEST_TEXT,
  SMTP_TEST_THREAD,
  SMTP_TEST_TOO_BIG,
  SMTP_TEST_UNSTUFFED,
  SMTP_TEST_WAIT_MS,
  smtpTestCertificateArgs,
} from '#server/constants/smtp-tests'
import { makeOwner } from '#server/lib/owner'
import { serverLog } from '#server/lib/log'
import { startServer } from '#server/lib/server'
import { readServerSettings } from '#server/lib/settings'
import { remoteApi } from '#server/lib/smtp-api'
import { startSmtpRelay } from '#server/lib/smtp-relay'
import { readRelaySettings, readSmtpSettings } from '#server/lib/smtp-settings'
import type { RunningServer, ServerLogEntry, ServerSettings } from '#server/types/interfaces/server'
import type { SmtpLimits, SmtpRelay, SmtpSettings } from '#server/types/interfaces/smtp'
import type {
  SmtpTestCall,
  SmtpTestCertificate,
  SmtpTestEmail,
  SmtpTestEmailList,
  SmtpTestFailure,
  SmtpTestInspected,
  SmtpTestKeys,
  SmtpTestRelay,
  SmtpTestStandIn,
  SmtpTestTalk,
  SmtpTestToken,
} from '#server/types/interfaces/smtp-tests'
import type { ServerEnv } from '#server/types/types/server'

const folders: string[] = []
const relays: SmtpRelay[] = []
const standIns: SmtpTestStandIn[] = []
const logged: ServerLogEntry[] = []
const log = serverLog((entry) => logged.push(entry))

const folder = (): string => {
  const made = mkdtempSync(join(tmpdir(), SMTP_TEST_TEMP_PREFIX))
  folders.push(made)
  return made
}

const certificateIn = (
  into: string,
  subject: string = SERVER_TEST_PATHS.CERT_SUBJECT,
): SmtpTestCertificate => {
  const keyFile = join(into, SMTP_TEST_KEY_FILE)
  const certFile = join(into, SMTP_TEST_CERT_FILE)
  execFileSync(SMTP_TEST_OPENSSL, smtpTestCertificateArgs(keyFile, certFile, subject), {
    stdio: 'ignore',
  })
  return { certFile, keyFile, cert: readFileSync(certFile, 'utf8') }
}

const tlsEnv = (tls: SmtpTestCertificate): ServerEnv => ({
  [SMTP_ENV.PORT]: SMTP_TEST_ANY_PORT,
  [SMTP_ENV.HOST]: SMTP_TEST_HOST,
  [SMTP_ENV.CERT]: tls.certFile,
  [SMTP_ENV.KEY]: tls.keyFile,
  [SMTP_ENV.PLAIN_PORT]: SMTP_TEST_ANY_PORT,
})

const settingsWith = (extra: ServerEnv): ServerSettings => {
  const { settings, problems } = readServerSettings({
    ...SERVER_TEST_SETTINGS,
    [SERVER_ENV.DATA_DIR]: join(folder(), 'data'),
    ...extra,
  })
  expect(problems).toEqual([])
  if (!settings) throw new Error(problems.join(' '))
  return settings
}

const relaySettings = (tls: SmtpTestCertificate, trustedProxies: string[] = []): SmtpSettings => ({
  tls: { host: SMTP_TEST_HOST, port: 0 },
  plain: { host: SMTP_TEST_HOST, port: 0 },
  certFile: tls.certFile,
  keyFile: tls.keyFile,
  trustedProxies,
})

const plainOf = (key: string): string =>
  Buffer.from(`${SMTP_PLAIN_SEPARATOR}${DASHBOARD_SMTP_USER}${SMTP_PLAIN_SEPARATOR}${key}`).toString(
    'base64',
  )

const base64Of = (text: string): string => Buffer.from(text).toString('base64')

const idsOf = (response: string): string[] => [...response.matchAll(SMTP_TEST_IDS)].map((match) => match[0])

const dial = (port: number, secure: boolean): SmtpTestTalk => {
  const socket = secure
    ? tlsConnect({ host: SMTP_TEST_HOST, port, rejectUnauthorized: false })
    : netConnect({ host: SMTP_TEST_HOST, port })
  const ready: string[] = []
  const waiting: ((reply: string) => void)[] = []
  let partial = ''
  let lines: string[] = []
  socket.on('data', (chunk: Buffer) => {
    partial += chunk.toString('latin1')
    const parts = partial.split(SMTP_TEST_LINE_END)
    partial = parts.pop() ?? ''
    for (const line of parts) {
      lines.push(line)
      if (!SMTP_TEST_REPLY_LAST.test(line)) continue
      const reply = lines.join('\n')
      lines = []
      const waiter = waiting.shift()
      if (waiter) waiter(reply)
      else ready.push(reply)
    }
  })
  socket.on('error', () => undefined)
  const closed = new Promise<void>((resolve) =>
    socket.on('close', () => {
      for (const waiter of waiting.splice(0)) waiter('')
      resolve()
    }),
  )
  return {
    send: (text) => void socket.write(text),
    reply: () => {
      const next = ready.shift()
      if (next !== undefined) return Promise.resolve(next)
      return new Promise<string>((resolve) => waiting.push(resolve))
    },
    closed,
    end: () => void socket.destroy(),
  }
}

const said = async (talk: SmtpTestTalk, line: string): Promise<string> => {
  talk.send(`${line}${SMTP_TEST_LINE_END}`)
  return talk.reply()
}

const signedIn = async (talk: SmtpTestTalk, key: string): Promise<string> => {
  await talk.reply()
  await said(talk, `EHLO ${SMTP_TEST_NAME}`)
  return said(talk, `AUTH PLAIN ${plainOf(key)}`)
}

const messageOf = (lines: string[]): string =>
  `${lines.join(SMTP_TEST_LINE_END)}${SMTP_TEST_LINE_END}.${SMTP_TEST_LINE_END}`

const delivered = async (talk: SmtpTestTalk, body: string[]): Promise<string> => {
  expect(await said(talk, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('250 2.1.0')
  expect(await said(talk, `RCPT TO:<${SMTP_TEST_ADA}>`)).toStartWith('250 2.1.5')
  expect(await said(talk, 'DATA')).toStartWith('354')
  talk.send(messageOf(body))
  return talk.reply()
}

const mailer = (port: number, secure: boolean, pass: string, method?: string) =>
  createTransport({
    host: SMTP_TEST_HOST,
    port,
    secure,
    ignoreTLS: !secure,
    auth: { user: DASHBOARD_SMTP_USER, pass },
    ...(method ? { authMethod: method } : {}),
    tls: { rejectUnauthorized: false },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })

const refusal = async (send: Promise<unknown>): Promise<SmtpTestFailure> =>
  send.then(
    () => ({}),
    (error: SmtpTestFailure) => error,
  )

const letter = (extra: SendMailOptions = {}): SendMailOptions => ({
  from: SMTP_TEST_SENDER,
  to: SMTP_TEST_ADA,
  subject: SMTP_TEST_SUBJECT,
  text: SMTP_TEST_TEXT,
  ...extra,
})

const standIn = (
  answer: (call: SmtpTestCall) => Response | Promise<Response> = () =>
    Response.json({ id: SMTP_TEST_EMAIL_ID, status: SMTP_TEST_STATUS, mode: SMTP_TEST_MODE }),
): SmtpTestStandIn => {
  const calls: SmtpTestCall[] = []
  const http = Bun.serve({
    hostname: SMTP_TEST_HOST,
    port: 0,
    fetch: async (request) => {
      const url = new URL(request.url)
      const text = await request.text()
      const call: SmtpTestCall = {
        method: request.method,
        path: url.pathname,
        query: url.search,
        authorization: request.headers.get(DASHBOARD_AUTHORIZATION_HEADER),
        userAgent: request.headers.get('user-agent'),
        body: text ? (JSON.parse(text) as SmtpTestCall['body']) : null,
      }
      calls.push(call)
      if (call.path === API_PATHS.DASHBOARD_METHODS) {
        const bad = call.authorization === `${SMTP_BEARER}${SMTP_TEST_BAD_KEY}`
        return Response.json({}, { status: bad ? 401 : 200 })
      }
      return answer(call)
    },
  })
  const made: SmtpTestStandIn = {
    url: `http://${SMTP_TEST_HOST}:${http.port}`,
    calls,
    stop: () => http.stop(true),
  }
  standIns.push(made)
  return made
}

const relayWith = async (
  api: SmtpTestStandIn = standIn(),
  limits: SmtpLimits = SMTP_LIMITS,
  settings: SmtpSettings = relaySettings(certificateIn(folder())),
  peer?: string,
): Promise<SmtpTestRelay> => {
  const relay = await startSmtpRelay(settings, {
    name: SMTP_TEST_NAME,
    api: remoteApi(api.url),
    log,
    limits,
    ...(peer ? { peerOf: () => peer } : {}),
  })
  relays.push(relay)
  return { relay, api }
}

const portOf = (relay: SmtpRelay, secure: boolean): number => {
  const port = secure ? relay.port : relay.plainPort
  if (port === null) throw new Error('no port')
  return port
}

const sends = (api: SmtpTestStandIn): SmtpTestCall[] =>
  api.calls.filter((call) => call.path === API_PATHS.DASHBOARD_EMAILS)

afterEach(async () => {
  await Promise.allSettled(relays.splice(0).map((relay) => relay.stop()))
  await Promise.allSettled(standIns.splice(0).map((api) => api.stop()))
  logged.length = 0
})

afterAll(() => {
  for (const made of folders.splice(0)) rmSync(made, { recursive: true, force: true })
})

describe('the SMTP settings', () => {
  test('are off until a port is given, and a port with TLS needs its certificate and its key', () => {
    expect(readSmtpSettings({})).toEqual({ settings: null, problems: [] })
    const tls = String(DASHBOARD_SMTP_PORT)
    const plain = String(DASHBOARD_SMTP_PLAIN_PORT)
    expect(readSmtpSettings({ [SMTP_ENV.PORT]: tls }).problems).toEqual([
      SMTP_PROBLEMS.needsCertificate(SMTP_ENV.PORT, SMTP_ENV.CERT, SMTP_ENV.KEY),
    ])
    expect(readSmtpSettings({ [SMTP_ENV.PLAIN_PORT]: plain })).toEqual({
      settings: {
        tls: null,
        plain: { host: DASHBOARD_SMTP_PLAIN_HOST, port: DASHBOARD_SMTP_PLAIN_PORT },
        certFile: '',
        keyFile: '',
        trustedProxies: [],
      },
      problems: [],
    })
    const both = readSmtpSettings({
      [SMTP_ENV.PORT]: tls,
      [SMTP_ENV.CERT]: SMTP_TEST_CERT_FILE,
      [SMTP_ENV.KEY]: SMTP_TEST_KEY_FILE,
      [SMTP_ENV.PLAIN_PORT]: plain,
      [SMTP_ENV.PLAIN_HOST]: DASHBOARD_SMTP_HOST,
    })
    expect(both.settings?.tls).toEqual({ host: DASHBOARD_SMTP_HOST, port: DASHBOARD_SMTP_PORT })
    expect(both.settings?.plain).toEqual({ host: DASHBOARD_SMTP_HOST, port: DASHBOARD_SMTP_PLAIN_PORT })
    expect(
      readSmtpSettings({
        [SMTP_ENV.PORT]: plain,
        [SMTP_ENV.CERT]: SMTP_TEST_CERT_FILE,
        [SMTP_ENV.KEY]: SMTP_TEST_KEY_FILE,
        [SMTP_ENV.PLAIN_PORT]: plain,
      }).problems,
    ).toEqual([SMTP_PROBLEMS.samePorts(SMTP_ENV.PORT, SMTP_ENV.PLAIN_PORT)])
    const wrong = readServerSettings({ ...SERVER_TEST_SETTINGS, [SMTP_ENV.PLAIN_PORT]: SMTP_TEST_NAME })
    expect(wrong.settings).toBeNull()
    expect(wrong.problems.some((problem) => problem.includes(SMTP_ENV.PLAIN_PORT))).toBe(true)
  })

  test('the relay alone needs the address of the API and a port', () => {
    expect(readRelaySettings({}).problems).toEqual([
      SMTP_PROBLEMS.noPort(SMTP_ENV.PORT, SMTP_ENV.PLAIN_PORT),
      SERVER_PROBLEMS.missing(SMTP_ENV.API_URL),
    ])
    const plain = String(DASHBOARD_SMTP_PLAIN_PORT)
    expect(
      readRelaySettings({ [SMTP_ENV.PLAIN_PORT]: plain, [SMTP_ENV.API_URL]: SMTP_TEST_NAME }).problems,
    ).toEqual([SMTP_PROBLEMS.notApiUrl(SMTP_ENV.API_URL, SMTP_TEST_NAME)])
    const fine = readRelaySettings({
      [SMTP_ENV.PLAIN_PORT]: plain,
      [SMTP_ENV.API_URL]: `${SERVER_TEST_URL}${API_PATHS.DASHBOARD}`,
    })
    expect(fine.settings?.apiUrl).toBe(SERVER_TEST_URL)
  })

  test('a port with TLS whose certificate cannot be read stops the start, naming both settings', async () => {
    const root = folder()
    const missing = settingsWith({
      ...tlsEnv(certificateIn(root)),
      [SMTP_ENV.CERT]: join(root, SMTP_TEST_FILE_NAME),
    })
    const unread = await refusal(startServer(missing, { log: (entry) => logged.push(entry) }))
    expect(String(unread)).toContain(SMTP_ENV.CERT)
    expect(String(unread)).toContain(SMTP_ENV.KEY)

    const garbage = join(root, SMTP_TEST_FILE_NAME)
    writeFileSync(garbage, SMTP_TEST_FILE_TEXT)
    const broken = settingsWith({ ...tlsEnv(certificateIn(root)), [SMTP_ENV.KEY]: garbage })
    const refused = await refusal(startServer(broken, { log: (entry) => logged.push(entry) }))
    expect(String(refused)).toContain(SMTP_ENV.CERT)
    expect(String(refused)).toContain(SMTP_ENV.KEY)
  })
})

describe('a port of the relay', () => {
  test('that is taken already stops the start, naming its setting and the port', async () => {
    const holder = Bun.listen({ hostname: SMTP_TEST_HOST, port: 0, socket: { data: () => undefined } })
    try {
      const settings: SmtpSettings = {
        tls: null,
        plain: { host: SMTP_TEST_HOST, port: holder.port },
        certFile: '',
        keyFile: '',
        trustedProxies: [],
      }
      const refused = await refusal(
        startSmtpRelay(settings, { name: SMTP_TEST_NAME, api: remoteApi(SERVER_TEST_URL), log }),
      )
      expect(String(refused)).toContain(SMTP_ENV.PLAIN_PORT)
      expect(String(refused)).toContain(String(holder.port))
    } finally {
      holder.stop(true)
    }
  })
})

describe('SMTP on a server of one\'s own', () => {
  let server: RunningServer
  let keys: SmtpTestKeys
  let tlsPort = 0
  let plainPort = 0

  const cookieOf = async (running: RunningServer): Promise<string> => {
    const signIn = await fetch(`${running.localUrl}${API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD}`, {
      method: DASHBOARD_HTTP_METHODS.POST,
      headers: { [DASHBOARD_ORIGIN_HEADER]: SERVER_TEST_URL, [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE },
      body: JSON.stringify({ email: SERVER_TEST_EMAIL, password: SERVER_TEST_PASSWORD }),
    })
    expect(signIn.status).toBe(200)
    return signIn.headers
      .getSetCookie()
      .map((set) => set.split(';')[0])
      .join('; ')
  }

  const keysOf = async (running: RunningServer): Promise<SmtpTestKeys> => {
    const cookie = await cookieOf(running)
    const made = async (body: Record<string, string>): Promise<string> => {
      const answer = await fetch(`${running.localUrl}${API_PATHS.DASHBOARD_API_KEYS}`, {
        method: DASHBOARD_HTTP_METHODS.POST,
        headers: {
          [DASHBOARD_ORIGIN_HEADER]: SERVER_TEST_URL,
          [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE,
          cookie,
        },
        body: JSON.stringify({ name: SMTP_TEST_KEY_NAME, ...body }),
      })
      expect(answer.status).toBe(200)
      return ((await answer.json()) as SmtpTestToken).token
    }
    return {
      test: await made({ mode: DASHBOARD_MODES.TEST }),
      live: await made({ access: DASHBOARD_KEY_ACCESS.SENDING }),
    }
  }

  const started = async (extra: ServerEnv = {}): Promise<RunningServer> => {
    const settings = settingsWith({ ...tlsEnv(certificateIn(folder())), ...extra })
    await makeOwner(settings, SERVER_TEST_EMAIL, SERVER_TEST_PASSWORD)
    return startServer(settings, { log: (entry) => logged.push(entry) })
  }

  const emailOf = async (key: string, id: string): Promise<SmtpTestEmail> => {
    const answer = await fetch(`${server.localUrl}${fillPath(API_PATHS.DASHBOARD_EMAIL, { id })}`, {
      headers: { [DASHBOARD_AUTHORIZATION_HEADER]: `${SMTP_BEARER}${key}` },
    })
    expect(answer.status).toBe(200)
    return (await answer.json()) as SmtpTestEmail
  }

  const emailCount = async (key: string): Promise<number> => {
    const answer = await fetch(`${server.localUrl}${API_PATHS.DASHBOARD_EMAILS}`, {
      headers: { [DASHBOARD_AUTHORIZATION_HEADER]: `${SMTP_BEARER}${key}` },
    })
    return ((await answer.json()) as SmtpTestEmailList).data.length
  }

  beforeAll(async () => {
    server = await started()
    keys = await keysOf(server)
    tlsPort = server.smtp?.port ?? 0
    plainPort = server.smtp?.plainPort ?? 0
  })

  afterAll(async () => {
    await server.stop()
  })

  test('takes a message with text, HTML and a file over TLS, signed in with a key, as one email', async () => {
    expect(tlsPort).toBeGreaterThan(0)
    const info = await mailer(tlsPort, true, keys.test).sendMail(
      letter({
        html: SMTP_TEST_HTML,
        attachments: [
          { filename: SMTP_TEST_FILE_NAME, content: SMTP_TEST_FILE_TEXT, contentType: SMTP_TEST_FILE_TYPE },
        ],
        headers: { [SMTP_TEST_ORDER_HEADER]: SMTP_TEST_ORDER },
      }),
    )
    expect(info.response).toStartWith('250 2.0.0 Accepted as em_')
    const [id = ''] = idsOf(info.response)
    const email = await emailOf(keys.test, id)
    expect(email).toMatchObject({
      from: SMTP_TEST_SENDER,
      to: [SMTP_TEST_ADA],
      cc: [],
      bcc: [],
      subject: SMTP_TEST_SUBJECT,
      mode: DASHBOARD_MODES.TEST,
      headers: { [SMTP_TEST_ORDER_HEADER]: SMTP_TEST_ORDER },
      attachments: [
        {
          filename: SMTP_TEST_FILE_NAME,
          contentType: SMTP_TEST_FILE_TYPE,
          size: Buffer.byteLength(SMTP_TEST_FILE_TEXT),
        },
      ],
    })
    expect(email.html?.trim()).toBe(SMTP_TEST_HTML)
    expect(email.text?.replaceAll('\r\n', '\n')).toBe(SMTP_TEST_TEXT)
    expect(info.response).toContain(`(${SMTP_TEST_STATUS}, ${DASHBOARD_MODES.TEST})`)
  })

  test('keeps a picture the HTML shows by its Content-ID in place, and a file it does not show attached', async () => {
    const logo = Buffer.from(SMTP_TEST_LOGO_BASE64, SMTP_BASE64)
    const info = await mailer(tlsPort, true, keys.test).sendMail(
      letter({
        html: SMTP_TEST_LOGO_HTML,
        attachments: [
          { filename: SMTP_TEST_LOGO_NAME, content: logo, contentType: SMTP_TEST_LOGO_TYPE, cid: SMTP_TEST_LOGO_ID },
          { filename: SMTP_TEST_FILE_NAME, content: SMTP_TEST_FILE_TEXT, contentType: SMTP_TEST_FILE_TYPE },
        ],
      }),
    )
    const [id = ''] = idsOf(info.response)
    const email = await emailOf(keys.test, id)
    expect(email.attachments).toEqual([
      { filename: SMTP_TEST_LOGO_NAME, contentType: SMTP_TEST_LOGO_TYPE, size: logo.length, contentId: SMTP_TEST_LOGO_ID },
      {
        filename: SMTP_TEST_FILE_NAME,
        contentType: SMTP_TEST_FILE_TYPE,
        size: Buffer.byteLength(SMTP_TEST_FILE_TEXT),
        contentId: null,
      },
    ])
    expect(email.html).toContain(`cid:${SMTP_TEST_LOGO_ID}`)
  })

  test('refuses a mail with more files than an email holds, in place or not', async () => {
    const files = Array.from({ length: DASHBOARD_ATTACHMENTS_MAX + 1 }, (_, index) => ({
      filename: SMTP_TEST_LOGO_NAME,
      content: SMTP_TEST_FILE_TEXT,
      cid: `${SMTP_TEST_LOGO_ID}${index}`,
    }))
    const html = files.map((file) => `<img src="cid:${file.cid}">`).join('')
    const most = files.slice(1)
    const kept = await mailer(tlsPort, true, keys.test).sendMail(letter({ html, attachments: most }))
    const [id = ''] = idsOf(kept.response)
    const shown = (await emailOf(keys.test, id)).attachments.map((file) => file.contentId)
    expect(shown).toEqual(most.map((file) => file.cid))
    const refused = await refusal(
      mailer(tlsPort, true, keys.test).sendMail(letter({ html, attachments: files })),
    )
    expect(refused.responseCode).toBe(554)
  })

  test('tells the owner in the settings where it takes SMTP', async () => {
    const answer = await fetch(`${server.localUrl}${API_PATHS.DASHBOARD_SERVER_SENDING}`, {
      headers: { cookie: await cookieOf(server) },
    })
    expect(((await answer.json()) as SmtpTestInspected).smtp).toEqual({
      host: new URL(SERVER_TEST_URL).hostname,
      port: tlsPort,
      plainHost: SMTP_TEST_HOST,
      plainPort,
    })
  })

  test('sends on the plain port of this machine too, signed in with AUTH LOGIN', async () => {
    expect(plainPort).toBeGreaterThan(0)
    const info = await mailer(plainPort, false, keys.test, 'LOGIN').sendMail(letter())
    expect(info.response).toStartWith('250 2.0.0 Accepted as em_')
  })

  test('lets the envelope decide: an address outside it is dropped, and one in no header is a bcc', async () => {
    const info = await mailer(tlsPort, true, keys.test).sendMail(
      letter({
        to: [SMTP_TEST_ADA, SMTP_TEST_DROPPED],
        cc: SMTP_TEST_BOB,
        envelope: { from: SMTP_TEST_SENDER_ADDRESS, to: [SMTP_TEST_ADA, SMTP_TEST_BOB, SMTP_TEST_HIDDEN] },
      }),
    )
    const [id = ''] = idsOf(info.response)
    expect(await emailOf(keys.test, id)).toMatchObject({
      to: [SMTP_TEST_ADA],
      cc: [SMTP_TEST_BOB],
      bcc: [SMTP_TEST_HIDDEN],
    })
  })

  test('with nobody in To, Cc takes its place, and with nobody in Cc either each recipient gets an email of its own', async () => {
    const copied = await mailer(tlsPort, true, keys.test).sendMail(
      letter({ to: undefined, cc: SMTP_TEST_BOB, bcc: SMTP_TEST_HIDDEN }),
    )
    const [shared = ''] = idsOf(copied.response)
    expect(await emailOf(keys.test, shared)).toMatchObject({
      to: [SMTP_TEST_BOB],
      cc: [],
      bcc: [SMTP_TEST_HIDDEN],
    })

    const hidden = await mailer(tlsPort, true, keys.test).sendMail(
      letter({ to: undefined, bcc: [SMTP_TEST_ADA, SMTP_TEST_HIDDEN] }),
    )
    const ids = idsOf(hidden.response)
    expect(ids).toHaveLength(2)
    const emails = await Promise.all(ids.map((id) => emailOf(keys.test, id)))
    expect(emails.map((email) => [email.to, email.cc, email.bcc])).toEqual([
      [[SMTP_TEST_ADA], [], []],
      [[SMTP_TEST_HIDDEN], [], []],
    ])
  })

  test('a repeat with the same idempotency header answers with the first email, and the header is not passed on', async () => {
    const once = letter({
      headers: {
        [DASHBOARD_SMTP_IDEMPOTENCY_HEADER]: SMTP_TEST_IDEMPOTENCY_KEY,
        [SMTP_TEST_ORDER_HEADER]: SMTP_TEST_ORDER,
      },
    })
    const before = await emailCount(keys.test)
    const first = await mailer(tlsPort, true, keys.test).sendMail(once)
    const again = await mailer(tlsPort, true, keys.test).sendMail(once)
    expect(idsOf(again.response)).toEqual(idsOf(first.response))
    expect(await emailCount(keys.test)).toBe(before + 1)
    const [id = ''] = idsOf(first.response)
    const headers = Object.keys((await emailOf(keys.test, id)).headers).map((name) => name.toLowerCase())
    expect(headers).toEqual([SMTP_TEST_ORDER_HEADER.toLowerCase()])
  })

  test('keeps the first and the newest mails of a long thread, where the whole list is too long for a header', async () => {
    const [first = ''] = SMTP_TEST_THREAD
    const newest = SMTP_TEST_THREAD.at(-1) ?? ''
    const info = await mailer(tlsPort, true, keys.test).sendMail(
      letter({ inReplyTo: newest, references: SMTP_TEST_THREAD }),
    )
    const [id = ''] = idsOf(info.response)
    const { headers } = await emailOf(keys.test, id)
    const named = Object.fromEntries(
      Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]),
    )
    expect(named['in-reply-to']).toBe(newest)
    const kept = named[SMTP_REFERENCES_HEADER] ?? ''
    expect(kept.length).toBeLessThanOrEqual(SMTP_REFERENCES_MAX)
    expect(kept).toStartWith(`${first} <`)
    expect(kept).toEndWith(newest)
  })

  test('answers a key that is not one with 535, and a refusal of the API with a 5xx that carries its sentence', async () => {
    const bad = await refusal(mailer(tlsPort, true, SMTP_TEST_BAD_KEY).sendMail(letter()))
    expect(bad.responseCode).toBe(535)

    const unverified = await refusal(mailer(tlsPort, true, keys.live).sendMail(letter()))
    expect(unverified.responseCode).toBe(554)
    expect(unverified.response).toContain(
      DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING].message,
    )

    const sandboxed = await refusal(
      mailer(tlsPort, true, keys.live).sendMail(
        letter({ to: dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.DELIVERED) }),
      ),
    )
    expect(sandboxed.response).toContain(
      DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING].message,
    )

    const topic = await refusal(
      mailer(tlsPort, true, keys.test).sendMail(
        letter({ headers: { [DASHBOARD_SMTP_TOPIC_HEADER]: SMTP_TEST_MISSING_TOPIC } }),
      ),
    )
    expect(topic.responseCode).toBe(554)
    expect(topic.response).toContain(DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.TOPIC_MISSING].message)
  })

  test('sends nothing for a client that leaves in the middle of DATA, and keeps serving', async () => {
    const before = await emailCount(keys.test)
    const talk = dial(plainPort, false)
    expect(await signedIn(talk, keys.test)).toStartWith('235 2.7.0')
    expect(await said(talk, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('250')
    expect(await said(talk, `RCPT TO:<${SMTP_TEST_ADA}>`)).toStartWith('250')
    expect(await said(talk, 'DATA')).toStartWith('354')
    talk.send(SMTP_TEST_SIMPLE.join(SMTP_TEST_LINE_END))
    await Bun.sleep(SMTP_TEST_WAIT_MS)
    talk.end()
    await talk.closed
    await Bun.sleep(SMTP_TEST_WAIT_MS)
    expect(await emailCount(keys.test)).toBe(before)
    const info = await mailer(tlsPort, true, keys.test).sendMail(letter())
    expect(info.response).toStartWith('250')
  })

  test('holds the limits of the plan: a test key past its allowance gets the API\'s refusal', async () => {
    const limited = await started({ [SERVER_ENV.PLAN_LIMITS]: SMTP_TEST_ONE_EMAIL })
    try {
      const key = (await keysOf(limited)).test
      const port = limited.smtp?.port ?? 0
      expect((await mailer(port, true, key).sendMail(letter())).response).toStartWith('250')
      const spent = await refusal(mailer(port, true, key).sendMail(letter()))
      expect(spent.responseCode).toBe(554)
      expect(spent.response).toContain('5.7.1')
      expect(spent.response).toContain(DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SANDBOX_LIMIT].message)
    } finally {
      await limited.stop()
    }
  })
})

describe('the SMTP conversation', () => {
  test('offers what it implements and nothing else, and answers the small commands', async () => {
    const { relay } = await relayWith()
    const talk = dial(portOf(relay, true), true)
    expect(await talk.reply()).toBe(`220 ${SMTP_TEST_NAME} ESMTP ready`)
    const hello = await said(talk, `EHLO ${SMTP_TEST_NAME}`)
    expect(hello.split('\n')).toEqual(SMTP_TEST_HELLO)
    expect(await said(talk, 'STARTTLS')).toStartWith('502 5.5.1')
    expect(await said(talk, `HELO ${SMTP_TEST_NAME}`)).toBe(`250 ${SMTP_TEST_NAME}`)
    expect(await said(talk, 'NOOP')).toBe('250 2.0.0 OK')
    expect(await said(talk, `VRFY ${SMTP_TEST_ADA}`)).toStartWith('252 2.1.5')
    expect(await said(talk, 'HELP')).toStartWith('502 5.5.1')
    expect(await said(talk, 'RSET')).toBe('250 2.0.0 Reset')
    expect(await said(talk, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('530 5.7.0')
    expect(await said(talk, 'QUIT')).toBe('221 2.0.0 Bye')
    await talk.closed
  })

  test('signs in with AUTH PLAIN or AUTH LOGIN, in one line or in two, and asks the API whether the key is good', async () => {
    const { relay, api } = await relayWith()
    const port = portOf(relay, true)

    const inline = dial(port, true)
    expect(await signedIn(inline, SMTP_TEST_GOOD_KEY)).toBe('235 2.7.0 Signed in')
    expect(await said(inline, `AUTH PLAIN ${plainOf(SMTP_TEST_GOOD_KEY)}`)).toStartWith('503 5.5.1')
    inline.end()

    const twice = dial(port, true)
    await twice.reply()
    await said(twice, `EHLO ${SMTP_TEST_NAME}`)
    expect(await said(twice, 'AUTH PLAIN')).toBe('334 ')
    expect(await said(twice, plainOf(SMTP_TEST_GOOD_KEY))).toStartWith('235')
    twice.end()

    const login = dial(port, true)
    await login.reply()
    await said(login, `EHLO ${SMTP_TEST_NAME}`)
    expect(await said(login, 'AUTH LOGIN')).toBe('334 VXNlcm5hbWU6')
    expect(await said(login, base64Of(DASHBOARD_SMTP_USER))).toBe('334 UGFzc3dvcmQ6')
    expect(await said(login, base64Of(SMTP_TEST_GOOD_KEY))).toStartWith('235')
    login.end()

    const odd = dial(port, true)
    await odd.reply()
    await said(odd, `EHLO ${SMTP_TEST_NAME}`)
    expect(await said(odd, 'AUTH LOGIN')).toStartWith('334')
    expect(await said(odd, '*')).toStartWith('501 5.7.0')
    expect(await said(odd, 'AUTH PLAIN !!!')).toStartWith('501 5.5.2')
    expect(await said(odd, 'AUTH CRAM-MD5')).toStartWith('504 5.5.4')
    expect(await said(odd, 'AUTH')).toStartWith('501 5.5.4')
    odd.end()

    const checks = api.calls.filter((call) => call.path === API_PATHS.DASHBOARD_METHODS)
    expect(checks).toHaveLength(3)
    for (const check of checks) {
      expect(check.authorization).toBe(`${SMTP_BEARER}${SMTP_TEST_GOOD_KEY}`)
      expect(check.userAgent).toBe(SMTP_USER_AGENT)
      expect(new URLSearchParams(check.query).get(SMTP_CHECK_PARAM)).toBe(DASHBOARD_NAMESPACES.EMAILS)
    }
    expect(JSON.stringify(logged)).not.toContain(SMTP_TEST_GOOD_KEY)
  })

  test('answers commands sent ahead in order, and the commands sent after the final dot too', async () => {
    const { relay, api } = await relayWith()
    const talk = dial(portOf(relay, false), false)
    expect(await signedIn(talk, SMTP_TEST_GOOD_KEY)).toStartWith('235')
    talk.send(SMTP_TEST_PIPELINED.join(SMTP_TEST_LINE_END))
    expect(await talk.reply()).toStartWith('250 2.1.0')
    expect(await talk.reply()).toStartWith('250 2.1.5')
    expect(await talk.reply()).toStartWith('250 2.1.5')
    expect(await talk.reply()).toStartWith('354')
    talk.send(`${messageOf(SMTP_TEST_STUFFED)}NOOP${SMTP_TEST_LINE_END}QUIT${SMTP_TEST_LINE_END}`)
    expect(await talk.reply()).toBe(
      `250 2.0.0 Accepted as ${SMTP_TEST_EMAIL_ID} (${SMTP_TEST_STATUS}, ${SMTP_TEST_MODE})`,
    )
    expect(await talk.reply()).toBe('250 2.0.0 OK')
    expect(await talk.reply()).toBe('221 2.0.0 Bye')
    await talk.closed
    const [send] = sends(api)
    expect(send?.body?.to).toEqual([SMTP_TEST_ADA])
    expect(send?.body?.bcc).toEqual([SMTP_TEST_BOB])
    expect(send?.body?.text?.trim()).toBe(SMTP_TEST_UNSTUFFED)
  })

  test('sends the message to the API alone, with the key, and its fields mapped', async () => {
    const { relay, api } = await relayWith()
    const info = await mailer(portOf(relay, true), true, SMTP_TEST_GOOD_KEY).sendMail(
      letter({
        html: SMTP_TEST_HTML,
        replyTo: SMTP_TEST_BOB,
        attachments: [{ filename: SMTP_TEST_FILE_NAME, content: SMTP_TEST_FILE_TEXT }],
        headers: {
          [SMTP_TEST_ORDER_HEADER]: SMTP_TEST_ORDER,
          [DASHBOARD_SMTP_TOPIC_HEADER]: SMTP_TEST_MISSING_TOPIC,
          [DASHBOARD_SMTP_IDEMPOTENCY_HEADER]: SMTP_TEST_IDEMPOTENCY_KEY,
        },
      }),
    )
    expect(info.response).toContain(SMTP_TEST_EMAIL_ID)
    const [send] = sends(api)
    expect(send?.method).toBe(DASHBOARD_HTTP_METHODS.POST)
    expect(send?.authorization).toBe(`${SMTP_BEARER}${SMTP_TEST_GOOD_KEY}`)
    expect(send?.userAgent).toBe(SMTP_USER_AGENT)
    expect(send?.body).toMatchObject({
      from: SMTP_TEST_SENDER,
      to: [SMTP_TEST_ADA],
      replyTo: SMTP_TEST_BOB,
      subject: SMTP_TEST_SUBJECT,
      topicId: SMTP_TEST_MISSING_TOPIC,
      idempotencyKey: SMTP_TEST_IDEMPOTENCY_KEY,
      headers: { [SMTP_TEST_ORDER_HEADER]: SMTP_TEST_ORDER },
    })
    expect(send?.body?.html?.trim()).toBe(SMTP_TEST_HTML)
    const [file] = send?.body?.attachments ?? []
    expect(file?.filename).toBe(SMTP_TEST_FILE_NAME)
    expect(Buffer.from(file?.content ?? '', 'base64').toString()).toBe(SMTP_TEST_FILE_TEXT)
  })

  test('turns each answer of the API into the right reply', async () => {
    for (const { status, code, reply } of SMTP_TEST_REFUSALS) {
      const api = standIn(() =>
        Response.json(
          { error: { code, message: SMTP_TEST_REFUSAL, requestId: SMTP_TEST_REQUEST_ID } },
          { status },
        ),
      )
      const { relay } = await relayWith(api)
      const talk = dial(portOf(relay, false), false)
      await signedIn(talk, SMTP_TEST_GOOD_KEY)
      expect(await delivered(talk, SMTP_TEST_SIMPLE)).toBe(
        `${reply} ${SMTP_TEST_REFUSAL} (request ${SMTP_TEST_REQUEST_ID})`,
      )
      talk.end()
    }

    const gone = standIn()
    const { relay } = await relayWith(gone)
    const talk = dial(portOf(relay, false), false)
    await signedIn(talk, SMTP_TEST_GOOD_KEY)
    await gone.stop()
    expect(await delivered(talk, SMTP_TEST_SIMPLE)).toStartWith('451 4.4.1')
    const late = dial(portOf(relay, false), false)
    expect(await signedIn(late, SMTP_TEST_GOOD_KEY)).toStartWith('454 4.7.0')
    expect(await signedIn(dial(portOf(relay, true), true), SMTP_TEST_BAD_KEY)).toStartWith('454')
  })

  test('refuses a key the API does not know with 535, and closes after too many tries', async () => {
    const { relay } = await relayWith(standIn(), SMTP_TEST_SMALL)
    const talk = dial(portOf(relay, true), true)
    expect(await signedIn(talk, SMTP_TEST_BAD_KEY)).toBe('535 5.7.8 The password is not a valid API key')
    expect(await said(talk, `AUTH PLAIN ${plainOf(SMTP_TEST_BAD_KEY)}`)).toStartWith('421 4.7.0')
    await talk.closed
  })

  test('holds every limit: line, size, recipients, commands, idle time and connections', async () => {
    const { relay, api } = await relayWith(standIn(), SMTP_TEST_SMALL)
    const port = portOf(relay, false)

    const long = dial(port, false)
    await long.reply()
    expect(await said(long, `NOOP ${'x'.repeat(SMTP_TEST_LONG_LINE)}`)).toStartWith('500 5.5.2')
    await long.closed

    const endless = dial(port, false)
    await endless.reply()
    endless.send('x'.repeat(SMTP_TEST_LONG_LINE))
    expect(await endless.reply()).toStartWith('500 5.5.2')
    await endless.closed

    const big = dial(port, false)
    await signedIn(big, SMTP_TEST_GOOD_KEY)
    expect(await said(big, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}> SIZE=${SMTP_TEST_TOO_BIG}`)).toBe(
      `552 5.3.4 The message is larger than ${SMTP_TEST_SMALL.messageBytes} bytes`,
    )
    const filler = Array.from({ length: SMTP_TEST_FILLER_LINES }, () => 'y'.repeat(SMTP_TEST_FILLER_WIDTH))
    expect(await delivered(big, [...SMTP_TEST_SIMPLE, ...filler])).toStartWith('552 5.3.4')
    expect(await delivered(big, [...SMTP_TEST_SIMPLE, 'z'.repeat(SMTP_TEST_LONG_LINE)])).toStartWith(
      '500 5.5.2',
    )
    expect(await said(big, 'NOOP')).toBe('250 2.0.0 OK')
    expect(sends(api)).toHaveLength(0)
    big.end()

    const crowd = dial(port, false)
    await signedIn(crowd, SMTP_TEST_GOOD_KEY)
    expect(await said(crowd, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('250')
    expect(await said(crowd, `RCPT TO:<${SMTP_TEST_ADA}>`)).toStartWith('250')
    expect(await said(crowd, `RCPT TO:<${SMTP_TEST_BOB}>`)).toStartWith('250')
    expect(await said(crowd, `RCPT TO:<${SMTP_TEST_HIDDEN}>`)).toBe(
      `452 4.5.3 Too many recipients: at most ${SMTP_TEST_SMALL.recipients} for one message`,
    )
    crowd.end()

    const chatty = dial(port, false)
    await chatty.reply()
    for (let sent = 0; sent < SMTP_TEST_SMALL.commands; sent += 1) {
      expect(await said(chatty, 'NOOP')).toStartWith('250')
    }
    expect(await said(chatty, 'NOOP')).toStartWith('421 4.7.0')
    await chatty.closed

    const first = dial(port, false)
    const second = dial(port, false)
    expect(await first.reply()).toStartWith('220')
    expect(await second.reply()).toStartWith('220')
    const third = dial(port, false)
    expect(await third.reply()).toBe('421 4.7.0 Too many connections. Try again later')
    await third.closed
    first.end()
    await first.closed
    await Bun.sleep(SMTP_TEST_WAIT_MS)
    const fourth = dial(port, false)
    expect(await fourth.reply()).toStartWith('220')
    second.end()
    fourth.end()
  })

  test('tells a connected client that it stops, and closes the connection', async () => {
    const { relay } = await relayWith()
    const talk = dial(portOf(relay, true), true)
    await signedIn(talk, SMTP_TEST_GOOD_KEY)
    const stopped = relay.stop()
    expect(await talk.reply()).toBe('421 4.3.2 The server is stopping. Try again later')
    await talk.closed
    await stopped
  })

  test('closes a connection that stays idle', async () => {
    const { relay } = await relayWith(standIn(), SMTP_TEST_SHORT_IDLE)
    const talk = dial(portOf(relay, true), true)
    expect(await talk.reply()).toStartWith('220')
    expect(await talk.reply()).toBe('421 4.4.2 Idle for too long. Closing the connection')
    await talk.closed
  })

  test('sends nothing for a client that leaves in the middle of DATA', async () => {
    const { relay, api } = await relayWith()
    const port = portOf(relay, false)
    const talk = dial(port, false)
    await signedIn(talk, SMTP_TEST_GOOD_KEY)
    expect(await said(talk, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('250')
    expect(await said(talk, `RCPT TO:<${SMTP_TEST_ADA}>`)).toStartWith('250')
    expect(await said(talk, 'DATA')).toStartWith('354')
    talk.send(SMTP_TEST_SIMPLE.join(SMTP_TEST_LINE_END))
    await Bun.sleep(SMTP_TEST_WAIT_MS)
    talk.end()
    await talk.closed
    await Bun.sleep(SMTP_TEST_WAIT_MS)
    expect(sends(api)).toHaveLength(0)
    const next = dial(port, false)
    expect(await signedIn(next, SMTP_TEST_GOOD_KEY)).toStartWith('235')
    expect(await delivered(next, SMTP_TEST_SIMPLE)).toStartWith('250')
  })

  test('offers no AUTH on the plain port to a peer beyond this machine, unless it is a trusted proxy', async () => {
    const tls = certificateIn(folder())
    const { relay } = await relayWith(standIn(), SMTP_LIMITS, relaySettings(tls), SMTP_TEST_REMOTE_PEER)
    const plain = dial(portOf(relay, false), false)
    await plain.reply()
    expect(await said(plain, `EHLO ${SMTP_TEST_NAME}`)).not.toContain('AUTH')
    expect(await said(plain, `AUTH PLAIN ${plainOf(SMTP_TEST_GOOD_KEY)}`)).toStartWith('538 5.7.11')
    expect(await said(plain, `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}>`)).toStartWith('530')
    plain.end()
    const secure = dial(portOf(relay, true), true)
    expect(await signedIn(secure, SMTP_TEST_GOOD_KEY)).toStartWith('235')
    secure.end()

    const trusted = await relayWith(
      standIn(),
      SMTP_LIMITS,
      relaySettings(tls, [SMTP_TEST_PROXY_RANGE]),
      SMTP_TEST_REMOTE_PEER,
    )
    const proxied = dial(portOf(trusted.relay, false), false)
    expect(await signedIn(proxied, SMTP_TEST_GOOD_KEY)).toStartWith('235')
    proxied.end()
  })

  test('parses and sends at most a few messages at once, and the others wait their turn', async () => {
    let running = 0
    let most = 0
    const api = standIn(async () => {
      running += 1
      most = Math.max(most, running)
      await Bun.sleep(SMTP_TEST_SLOW_MS)
      running -= 1
      return Response.json({ id: SMTP_TEST_EMAIL_ID, status: SMTP_TEST_STATUS, mode: SMTP_TEST_MODE })
    })
    const { relay } = await relayWith(api, SMTP_TEST_SMALL)
    const port = portOf(relay, true)
    const crowd = Array.from({ length: SMTP_TEST_SMALL.connections }, () =>
      mailer(port, true, SMTP_TEST_GOOD_KEY).sendMail(letter()),
    )
    const answers = await Promise.all(crowd)
    expect(answers.every((info) => info.response.startsWith('250'))).toBe(true)
    expect(most).toBeGreaterThan(0)
    expect(most).toBeLessThanOrEqual(SMTP_TEST_SMALL.deliveries)
  })

  test('takes a renewed certificate without a restart', async () => {
    const root = folder()
    const first = certificateIn(root)
    const { relay } = await relayWith(standIn(), SMTP_LIMITS, relaySettings(first))
    const port = portOf(relay, true)
    const subject = (): Promise<string> =>
      new Promise((resolve) => {
        const socket = tlsConnect({ host: SMTP_TEST_HOST, port, rejectUnauthorized: false }, () => {
          resolve(String(socket.getPeerCertificate().subject.CN))
          socket.destroy()
        })
      })
    expect(await subject()).toBe(SERVER_TEST_PATHS.CERT_SUBJECT.split('=')[1] ?? '')
    expect(relay.recheck()).toBe(false)

    const renewed = certificateIn(folder(), SERVER_TEST_PATHS.RENEWED_SUBJECT)
    writeFileSync(first.certFile, renewed.cert)
    expect(relay.recheck()).toBe(false)
    writeFileSync(first.keyFile, readFileSync(renewed.keyFile))
    expect(relay.recheck()).toBe(true)
    expect(relay.port).toBe(port)
    expect(await subject()).toBe(SERVER_TEST_PATHS.RENEWED_SUBJECT.split('=')[1] ?? '')
    expect(relay.recheck()).toBe(false)
    expect(logged.some((entry) => entry.event === 'smtp_certificate_refused')).toBe(true)
  })
})
